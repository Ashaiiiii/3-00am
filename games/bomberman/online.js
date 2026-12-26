/* ==========================================================================
   《街頭爆破：炸彈人》 — Firebase Realtime Database 線上多人連線模組
   純靜態 GitHub Pages 相容（Google 官方 CDN ESM 匯入）
   資料路徑：/games/bomberman/rooms/{roomCode}
   window.BombermanOnline
   ========================================================================== */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  remove,
  onValue,
  onDisconnect
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyByWs2EWRgKWd1LuwkgglwFo82qI_cTtxQ",
  authDomain: "github-games-9adf9.firebaseapp.com",
  databaseURL: "https://github-games-9adf9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "github-games-9adf9",
  storageBucket: "github-games-9adf9.firebasedatabase.app",
  messagingSenderId: "458180181300",
  appId: "1:458180181300:web:9f4d6edfaa6cb533423961"
};

const ROOMS_BASE = "games/bomberman/rooms";
const CLIENT_ID_KEY = "bomberman_clientId";
const NICKNAME_KEY = "bomberman_nickname";
const SLOT_IDS = ["P1", "P2", "P3", "P4"];
const AI_DIFF_KEYS = ["easy", "medium", "hard"];
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const STALE_ROOM_MS = 6 * 60 * 60 * 1000;

function normalizeRoomMeta(room) {
  const m = room && room.meta;
  const diff = m && AI_DIFF_KEYS.includes(m.aiDifficulty) ? m.aiDifficulty : "medium";
  return {
    fillAI: !!(m && m.fillAI),
    aiDifficulty: diff
  };
}

let app = null;
let db = null;
let initError = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getDatabase(app);
} catch (err) {
  initError = err;
  console.warn("[BombermanOnline] Firebase init failed:", err);
}

function getOrCreateClientId() {
  try {
    let cid = sessionStorage.getItem(CLIENT_ID_KEY);
    if (cid && /^u_[a-z0-9]+$/i.test(cid)) return cid;
    cid = "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    sessionStorage.setItem(CLIENT_ID_KEY, cid);
    return cid;
  } catch (_) {
    return "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
}

const clientId = getOrCreateClientId();

let currentRoomCode = null;
let currentRoomState = null;
let unsubRoom = null;
let unsubInputs = null;
let unsubSnap = null;
let myDisconnectRef = null;
let lastInputSentMs = 0;
let lastInputSig = "";
let lastSnapSentMs = 0;

const roomListeners = new Set();
const inputsListeners = new Set();
const snapListeners = new Set();
const errorListeners = new Set();

function emit(setObj, payload) {
  setObj.forEach((cb) => {
    try {
      cb(payload);
    } catch (e) {
      console.error("[BombermanOnline] listener error:", e);
    }
  });
}

function formatFirebaseError(prefix, err) {
  const code = err && err.code ? String(err.code) : "";
  const msg = err && err.message ? String(err.message) : String(err || "未知錯誤");
  const detail = code && !msg.includes(code) ? `[${code}] ${msg}` : msg;
  return `${prefix}：${detail}`;
}

function userError(msg) {
  const err = new Error(msg);
  err.isUserMessage = true;
  return err;
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "object") return Object.values(val);
  return [];
}

function sanitizeRoomCode(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

function sanitizeNickname(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 10);
  return cleaned || "炸彈客";
}

function getSavedNickname() {
  try {
    return localStorage.getItem(NICKNAME_KEY) || "";
  } catch (_) {
    return "";
  }
}

function saveNickname(name) {
  try {
    localStorage.setItem(NICKNAME_KEY, sanitizeNickname(name));
  } catch (_) {}
}

function generateRoomCode() {
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

function roomPath(code) {
  return `${ROOMS_BASE}/${code}`;
}

function getMyPlayer(room) {
  const r = room || currentRoomState;
  if (!r || !r.players) return null;
  return r.players[clientId] || null;
}

function getMySlotId(room) {
  const me = getMyPlayer(room);
  return me ? me.slotId : null;
}

function isHost(room) {
  const r = room || currentRoomState;
  return !!(r && r.hostId === clientId);
}

function getConnectedPlayers(room) {
  if (!room || !room.players) return [];
  return Object.values(room.players)
    .filter((p) => p && p.connected !== false)
    .sort((a, b) => (a.slot ?? 99) - (b.slot ?? 99));
}

function detachRoomListeners() {
  if (unsubRoom) {
    unsubRoom();
    unsubRoom = null;
  }
  if (unsubInputs) {
    unsubInputs();
    unsubInputs = null;
  }
  if (unsubSnap) {
    unsubSnap();
    unsubSnap = null;
  }
  if (myDisconnectRef) {
    try {
      myDisconnectRef.cancel();
    } catch (_) {}
    myDisconnectRef = null;
  }
}

function attachRoomListeners(code) {
  detachRoomListeners();
  currentRoomCode = code;

  const rRef = ref(db, roomPath(code));
  unsubRoom = onValue(
    rRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        currentRoomState = null;
        emit(roomListeners, null);
        return;
      }
      const data = snapshot.val();
      currentRoomState = data;
      emit(roomListeners, data);
    },
    (err) => {
      emit(errorListeners, { message: "連線讀取失敗：" + (err?.message || "未知錯誤"), err });
    }
  );

  // Inputs channel (for Host to consume remote inputs efficiently)
  const inputsRef = ref(db, `${roomPath(code)}/inputs`);
  unsubInputs = onValue(inputsRef, (snapshot) => {
    emit(inputsListeners, snapshot.exists() ? snapshot.val() : {});
  });

  // Snapshot channel (for Clients to render authoritative state)
  const snapRef = ref(db, `${roomPath(code)}/snap`);
  unsubSnap = onValue(snapRef, (snapshot) => {
    if (snapshot.exists()) {
      emit(snapListeners, snapshot.val());
    }
  });

  // Mark disconnected if tab drops unexpectedly
  const connectedRef = ref(db, `${roomPath(code)}/players/${clientId}/connected`);
  myDisconnectRef = onDisconnect(connectedRef);
  myDisconnectRef.set(false).catch(() => {});
}

function isAvailable() {
  return !!(db && !initError);
}

function ensureDb() {
  if (!isAvailable()) {
    throw new Error("無法連線至 Firebase，請確認網絡狀態後再試。");
  }
}

async function createRoom({ nickname, roomType, mapId }) {
  ensureDb();
  const safeName = sanitizeNickname(nickname);
  saveNickname(safeName);
  const type = roomType === "ffa" ? "ffa" : "1v1";
  const maxPlayers = type === "ffa" ? 4 : 2;
  const chosenMap = ["classic", "crossfire", "worksite"].includes(mapId) ? mapId : "classic";

  if (currentRoomCode) {
    await leaveRoom();
  }

  let pickedCode = null;
  const now = Date.now();
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = generateRoomCode();
    let snap;
    try {
      snap = await get(ref(db, roomPath(candidate)));
    } catch (err) {
      throw new Error(formatFirebaseError("建立房間失敗", err));
    }
    if (!snap.exists()) {
      pickedCode = candidate;
      break;
    }
    const existing = snap.val();
    const activeCount = getConnectedPlayers(existing).length;
    const isStale = now - (existing?.createdAt || 0) > STALE_ROOM_MS;
    if (activeCount === 0 && isStale) {
      pickedCode = candidate;
      break;
    }
  }

  if (!pickedCode) {
    throw new Error("目前建立房間繁忙，請稍後再試。");
  }

  const mapSeed = Math.floor(Math.random() * 2147483647) || 1;
  const initialRoom = {
    code: pickedCode,
    status: "lobby",
    roomType: type,
    maxPlayers,
    mapId: chosenMap,
    mapSeed,
    hostId: clientId,
    roundNum: 0,
    meta: {
      fillAI: false,
      aiDifficulty: "medium"
    },
    createdAt: now,
    updatedAt: now,
    players: {
      [clientId]: {
        clientId,
        slot: 0,
        slotId: "P1",
        name: safeName,
        ready: true,
        connected: true,
        joinedAt: now
      }
    }
  };

  try {
    await set(ref(db, roomPath(pickedCode)), initialRoom);
  } catch (err) {
    throw new Error(formatFirebaseError("建立房間失敗", err));
  }
  currentRoomState = initialRoom;
  lastInputSig = "";
  lastInputSentMs = 0;
  lastSnapSentMs = 0;
  attachRoomListeners(pickedCode);
  return initialRoom;
}

async function joinRoom({ roomCode, nickname }) {
  ensureDb();
  const cleanRoomCode = sanitizeRoomCode(roomCode);
  if (cleanRoomCode.length < 4) {
    throw userError("請輸入正確房號（4–6 位英數）");
  }
  const safeName = sanitizeNickname(nickname);
  saveNickname(safeName);

  if (currentRoomCode && currentRoomCode !== cleanRoomCode) {
    await leaveRoom();
  }

  const rRef = ref(db, roomPath(cleanRoomCode));
  let snap;
  try {
    snap = await get(rRef);
  } catch (err) {
    console.error("[joinRoom error]", err);
    throw err;
  }

  if (!snap.exists()) {
    throw userError(`搵唔到房號 ${cleanRoomCode}`);
  }

  const room = snap.val() || {};
  const status = room.status || "lobby";
  const players = Object.assign({}, room.players || {});
  const existingMe = players[clientId];
  const now = Date.now();
  const updates = { updatedAt: now };

  if (existingMe) {
    const rejoined = Object.assign({}, existingMe, {
      name: safeName,
      connected: true,
      ready: room.hostId === clientId ? true : !!existingMe.ready
    });
    updates[`players/${clientId}`] = rejoined;
  } else {
    if (status !== "lobby") {
      throw userError("房間已開戰或已結束");
    }

    const maxPlayers = Math.min(4, Math.max(2, Number(room.maxPlayers) || 2));
    const usedSlots = new Set();
    const activeHumanIds = new Set();
    const stalePids = [];

    Object.keys(players).forEach((pid) => {
      const p = players[pid];
      if (!p || p.connected === false) {
        stalePids.push(pid);
      } else if (!p.isAI) {
        activeHumanIds.add(pid);
        if (typeof p.slot === "number") {
          usedSlots.add(p.slot);
        }
      }
    });

    // Human-priority: pick lowest slot not held by a connected human (replaces AI preview slots)
    let freeSlot = -1;
    for (let s = 0; s < maxPlayers; s++) {
      if (!usedSlots.has(s)) {
        freeSlot = s;
        break;
      }
    }

    if (freeSlot === -1) {
      throw userError("房間人數已滿");
    }

    stalePids.forEach((pid) => {
      updates[`players/${pid}`] = null;
    });

    const myPlayer = {
      clientId,
      slot: freeSlot,
      slotId: SLOT_IDS[freeSlot],
      name: safeName,
      ready: false,
      connected: true,
      joinedAt: now
    };
    if (!room.hostId || !activeHumanIds.has(room.hostId)) {
      updates.hostId = clientId;
      myPlayer.ready = true;
    }
    updates[`players/${clientId}`] = myPlayer;
  }

  try {
    await update(rRef, updates);
  } catch (err) {
    console.error("[joinRoom error]", err);
    throw err;
  }

  let joinedRoom = null;
  try {
    const freshSnap = await get(rRef);
    if (freshSnap.exists()) {
      joinedRoom = freshSnap.val();
    }
  } catch (_) {}

  if (!joinedRoom) {
    const mergedPlayers = Object.assign({}, players);
    Object.keys(updates).forEach((k) => {
      if (k.startsWith("players/")) {
        const pid = k.slice("players/".length);
        if (updates[k] === null) delete mergedPlayers[pid];
        else mergedPlayers[pid] = updates[k];
      }
    });
    joinedRoom = Object.assign({}, room, {
      code: room.code || cleanRoomCode,
      players: mergedPlayers,
      hostId: updates.hostId || room.hostId,
      updatedAt: now
    });
  }

  currentRoomState = joinedRoom;
  lastInputSig = "";
  lastInputSentMs = 0;
  lastSnapSentMs = 0;
  attachRoomListeners(cleanRoomCode);
  return joinedRoom;
}

async function leaveRoom() {
  const code = currentRoomCode;
  const room = currentRoomState;
  detachRoomListeners();
  currentRoomCode = null;
  currentRoomState = null;
  lastInputSig = "";

  if (!db || !code) return;

  try {
    const rRef = ref(db, roomPath(code));
    const snap = await get(rRef);
    if (!snap.exists()) return;
    const latest = snap.val();
    const players = Object.assign({}, latest.players || {});
    const isMidMatch = latest.status === "countdown" || latest.status === "playing";

    if (isMidMatch) {
      if (players[clientId]) {
        await update(ref(db, `${roomPath(code)}/players/${clientId}`), {
          connected: false,
          ready: false
        });
      }
      // If nobody left connected, clean up room node
      const remainingActive = Object.values(players).filter(
        (p) => p && p.clientId !== clientId && p.connected !== false
      );
      if (remainingActive.length === 0) {
        await remove(rRef);
      }
      return;
    }

    // Lobby / result: remove leaving player completely
    delete players[clientId];
    const remaining = Object.values(players)
      .filter((p) => p && p.connected !== false)
      .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));

    if (remaining.length === 0) {
      await remove(rRef);
      return;
    }

    const updates = {
      [`players/${clientId}`]: null,
      updatedAt: Date.now()
    };
    if (latest.hostId === clientId) {
      const nextHost = remaining[0];
      updates.hostId = nextHost.clientId;
      updates[`players/${nextHost.clientId}/ready`] = true;
    }
    await update(rRef, updates);
  } catch (err) {
    console.warn("[BombermanOnline] leaveRoom error:", err);
  }

  emit(roomListeners, null);
  return room;
}

async function setReady(ready) {
  if (!db || !currentRoomCode) return;
  try {
    await update(ref(db, `${roomPath(currentRoomCode)}/players/${clientId}`), {
      ready: !!ready
    });
  } catch (err) {
    emit(errorListeners, { message: "更新準備狀態失敗", err });
  }
}

async function setMap(mapId) {
  if (!db || !currentRoomCode || !isHost()) return;
  if (!["classic", "crossfire", "worksite"].includes(mapId)) return;
  try {
    await update(ref(db, roomPath(currentRoomCode)), {
      mapId,
      updatedAt: Date.now()
    });
  } catch (err) {
    emit(errorListeners, { message: "更新地圖失敗", err });
  }
}

async function setFillAI(enabled) {
  if (!db || !currentRoomCode || !isHost()) return;
  try {
    await update(ref(db, `${roomPath(currentRoomCode)}/meta`), {
      fillAI: !!enabled
    });
    update(ref(db, roomPath(currentRoomCode)), {
      updatedAt: Date.now()
    }).catch(() => {});
  } catch (err) {
    emit(errorListeners, { message: "更新補位 AI 設定失敗", err });
  }
}

async function setAIDifficulty(diff) {
  if (!db || !currentRoomCode || !isHost()) return;
  if (!AI_DIFF_KEYS.includes(diff)) return;
  try {
    await update(ref(db, `${roomPath(currentRoomCode)}/meta`), {
      aiDifficulty: diff
    });
    update(ref(db, roomPath(currentRoomCode)), {
      updatedAt: Date.now()
    }).catch(() => {});
  } catch (err) {
    emit(errorListeners, { message: "更新 AI 難度失敗", err });
  }
}

async function startMatch({ mapId, mapSeed, initialSnap }) {
  if (!db || !currentRoomCode || !isHost()) return;
  const nextRound = ((currentRoomState && currentRoomState.roundNum) || 0) + 1;
  const updates = {
    status: "countdown",
    mapId,
    mapSeed,
    roundNum: nextRound,
    inputs: null,
    snap: initialSnap || null,
    updatedAt: Date.now()
  };
  await update(ref(db, roomPath(currentRoomCode)), updates);
}

async function setRoomStatus(status) {
  if (!db || !currentRoomCode || !isHost()) return;
  try {
    await update(ref(db, roomPath(currentRoomCode)), {
      status,
      updatedAt: Date.now()
    });
  } catch (_) {}
}

async function returnToLobby() {
  if (!db || !currentRoomCode || !isHost() || !currentRoomState) return;
  const updates = {
    status: "lobby",
    inputs: null,
    snap: null,
    updatedAt: Date.now()
  };
  const players = currentRoomState.players || {};
  Object.keys(players).forEach((pid) => {
    updates[`players/${pid}/ready`] = pid === currentRoomState.hostId;
  });
  await update(ref(db, roomPath(currentRoomCode)), updates);
}

function sendInput({ dx, dy, bombSeq, force }) {
  if (!db || !currentRoomCode) return;
  const slotId = getMySlotId();
  if (!slotId) return;

  const qdx = Math.round((Number(dx) || 0) * 100) / 100;
  const qdy = Math.round((Number(dy) || 0) * 100) / 100;
  const bSeq = Number(bombSeq) || 0;
  const sig = `${qdx}|${qdy}|${bSeq}`;
  const now = performance.now();

  if (!force && sig === lastInputSig && now - lastInputSentMs < 180) return;
  if (!force && sig !== lastInputSig && bSeq === Number((lastInputSig.split("|")[2] || 0)) && now - lastInputSentMs < 32) {
    return;
  }

  lastInputSig = sig;
  lastInputSentMs = now;
  set(ref(db, `${roomPath(currentRoomCode)}/inputs/${slotId}`), {
    dx: qdx,
    dy: qdy,
    bombSeq: bSeq,
    t: Date.now()
  }).catch(() => {});
}

function publishSnapshot(snap, force) {
  if (!db || !currentRoomCode || !isHost()) return;
  const now = performance.now();
  if (!force && now - lastSnapSentMs < 50) return;
  lastSnapSentMs = now;
  set(ref(db, `${roomPath(currentRoomCode)}/snap`), snap).catch(() => {});
}

window.addEventListener("pagehide", () => {
  if (db && currentRoomCode && clientId) {
    try {
      const pRef = ref(db, `${roomPath(currentRoomCode)}/players/${clientId}/connected`);
      set(pRef, false);
    } catch (_) {}
  }
});

window.BombermanOnline = {
  ROOMS_BASE,
  SLOT_IDS,
  AI_DIFF_KEYS,
  isAvailable,
  getInitError: () => initError,
  getClientId: () => clientId,
  getSavedNickname,
  saveNickname,
  sanitizeRoomCode,
  sanitizeNickname,
  normalizeRoomMeta,
  generateRoomCode,
  toArray,
  getRoomCode: () => currentRoomCode,
  getRoomState: () => currentRoomState,
  getMyPlayer,
  getMySlotId,
  isHost,
  getConnectedPlayers,
  createRoom,
  joinRoom,
  leaveRoom,
  setReady,
  setMap,
  setFillAI,
  setAIDifficulty,
  startMatch,
  setRoomStatus,
  returnToLobby,
  sendInput,
  publishSnapshot,
  onRoomChange: (cb) => {
    roomListeners.add(cb);
    return () => roomListeners.delete(cb);
  },
  onInputsChange: (cb) => {
    inputsListeners.add(cb);
    return () => inputsListeners.delete(cb);
  },
  onSnapChange: (cb) => {
    snapListeners.add(cb);
    return () => snapListeners.delete(cb);
  },
  onError: (cb) => {
    errorListeners.add(cb);
    return () => errorListeners.delete(cb);
  }
};

window.dispatchEvent(new CustomEvent("bomberman-online-ready"));
