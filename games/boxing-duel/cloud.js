/* ==========================================================================
   《拳擊手大對決》 — Firebase RTDB 雲端房間與全球實時龍虎榜層
   統一使用 games/boxing-duel/rooms 與 games/boxing-duel/leaderboard
   ========================================================================== */
import { createGameDb, decodePlayerKey, encodePlayerKey } from "../../shared/firebase-client.js";

export const GAME_ID = "boxing-duel";
export const DISCONNECT_GRACE_MS = 60000;
export const ROOM_STALE_MS = 2 * 60 * 60 * 1000;

function toStringList(raw) {
  if (!raw) return [];
  const vals = Array.isArray(raw) ? raw : Object.values(raw);
  const out = [];
  vals.forEach((item) => {
    const s = String(item || "").trim();
    if (s && !out.includes(s)) out.push(s);
  });
  return out;
}

export function normalizeCloudBucket(raw, fallbackName = "") {
  const b = raw && typeof raw === "object" ? raw : {};
  const titles = toStringList(b.titles);
  const legacy = String(b.latestTitle || "").trim();
  if (legacy && !titles.includes(legacy)) titles.push(legacy);
  return {
    name: String(b.name || fallbackName || "").trim(),
    wins: Number(b.wins) || 0,
    losses: Number(b.losses) || 0,
    draws: Number(b.draws) || 0,
    currentStreak: Number(b.currentStreak) || 0,
    bestStreak: Number(b.bestStreak) || 0,
    defeatedOpponents: toStringList(b.defeatedOpponents),
    titles,
    latestTitle: legacy || titles[titles.length - 1] || "",
    updatedAt: Number(b.updatedAt) || 0
  };
}

function normalizeModeMap(rawMode) {
  const out = {};
  if (!rawMode || typeof rawMode !== "object") return out;
  Object.entries(rawMode).forEach(([key, val]) => {
    if (!val || typeof val !== "object") return;
    const decoded = decodePlayerKey(key);
    const bucket = normalizeCloudBucket(val, decoded);
    const displayName = bucket.name || decoded;
    if (!displayName) return;
    out[displayName] = { ...bucket, name: displayName };
  });
  return out;
}

export function createBoxingCloud(customGameDb) {
  const gameDb = customGameDb || createGameDb(GAME_ID);
  const paths = gameDb.paths;
  let status = "idle";
  let client = null;
  let activeRoomDisconnectRef = null;
  let activeSeatDisconnectRef = null;

  async function ensureConnected() {
    if (client && client.ok) {
      status = "online";
      return client;
    }
    status = "connecting";
    const res = await gameDb.connect();
    if (res && res.ok) {
      client = res;
      status = "online";
      return res;
    }
    status = "offline";
    return res || { ok: false, error: new Error("FIREBASE_OFFLINE"), getServerNow: () => Date.now() };
  }

  function getServerNow() {
    return client && typeof client.getServerNow === "function" ? client.getServerNow() : gameDb.getServerNow();
  }

  function getStatus() {
    return status;
  }

  async function cancelActiveDisconnects() {
    const tasks = [];
    if (activeRoomDisconnectRef) {
      const r = activeRoomDisconnectRef;
      activeRoomDisconnectRef = null;
      try {
        tasks.push(Promise.resolve(client.sdk.onDisconnect(r).cancel()).catch(() => {}));
      } catch (_) {}
    }
    if (activeSeatDisconnectRef) {
      const s = activeSeatDisconnectRef;
      activeSeatDisconnectRef = null;
      try {
        tasks.push(Promise.resolve(client.sdk.onDisconnect(s).cancel()).catch(() => {}));
      } catch (_) {}
    }
    await Promise.all(tasks);
  }

  // ---------- 全球實時龍虎榜 ----------
  async function fetchLeaderboardSnapshot() {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, error: c.error, pvp: {}, ai: {} };
    try {
      const snap = await c.sdk.get(c.sdk.ref(c.db, paths.leaderboard));
      const val = snap && snap.exists() ? snap.val() : {};
      return {
        ok: true,
        pvp: normalizeModeMap(val && val.pvp),
        ai: normalizeModeMap(val && val.ai)
      };
    } catch (error) {
      status = "offline";
      return { ok: false, error, pvp: {}, ai: {} };
    }
  }

  function subscribeLeaderboard(onData, onError) {
    let cancelled = false;
    let unsubscribe = null;
    ensureConnected().then((c) => {
      if (cancelled) return;
      if (!c.ok) {
        if (onError) onError(c.error);
        return;
      }
      try {
        const lbRef = c.sdk.ref(c.db, paths.leaderboard);
        unsubscribe = c.sdk.onValue(
          lbRef,
          (snap) => {
            if (cancelled) return;
            status = "online";
            const val = snap && snap.exists() ? snap.val() : {};
            if (onData) {
              onData({
                pvp: normalizeModeMap(val && val.pvp),
                ai: normalizeModeMap(val && val.ai)
              });
            }
          },
          (err) => {
            if (cancelled) return;
            if (onError) onError(err);
          }
        );
      } catch (err) {
        if (onError) onError(err);
      }
    });
    return () => {
      cancelled = true;
      if (typeof unsubscribe === "function") {
        try { unsubscribe(); } catch (_) {}
      }
    };
  }

  async function recordPlayerMatchTx({ mode, playerName, result, opponentName, title }) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, error: c.error, record: null };
    const cleanMode = mode === "ai" ? "ai" : "pvp";
    const cleanName = String(playerName || "").trim();
    if (!cleanName) return { ok: false, error: new Error("EMPTY_NAME"), record: null };
    const path = paths.leaderboardPlayer(cleanMode, cleanName);
    const now = getServerNow();

    try {
      const txRes = await c.sdk.runTransaction(c.sdk.ref(c.db, path), (current) => {
        const next = normalizeCloudBucket(current, cleanName);
        next.name = cleanName;
        next.updatedAt = now;
        if (result === "win") {
          next.wins += 1;
          next.currentStreak += 1;
          if (next.currentStreak > next.bestStreak) next.bestStreak = next.currentStreak;
          const opp = String(opponentName || "").trim();
          if (opp && !next.defeatedOpponents.includes(opp)) {
            next.defeatedOpponents.push(opp);
          }
        } else if (result === "lose") {
          next.losses += 1;
          next.currentStreak = 0;
        } else {
          next.draws += 1;
        }
        const cleanTitle = String(title || "").trim();
        if (cleanTitle) {
          next.latestTitle = cleanTitle;
          if (!next.titles.includes(cleanTitle)) next.titles.push(cleanTitle);
        }
        return next;
      });
      const rec = txRes && txRes.snapshot ? normalizeCloudBucket(txRes.snapshot.val(), cleanName) : null;
      return { ok: true, record: rec };
    } catch (error) {
      return { ok: false, error, record: null };
    }
  }

  async function deletePlayerTx(mode, playerName) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, error: c.error };
    const cleanMode = mode === "ai" ? "ai" : "pvp";
    try {
      await c.sdk.remove(c.sdk.ref(c.db, paths.leaderboardPlayer(cleanMode, playerName)));
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function clearTab(mode) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, error: c.error };
    const cleanMode = mode === "ai" ? "ai" : "pvp";
    try {
      await c.sdk.remove(c.sdk.ref(c.db, paths.leaderboardMode(cleanMode)));
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function clearAll() {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, error: c.error };
    try {
      await c.sdk.remove(c.sdk.ref(c.db, paths.leaderboard));
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  function normalizeRoomId(roomId) {
    return String(roomId || "").replace(/\D/g, "");
  }

  // ---------- 線上對戰房間（4 位數字房號、房主單一結算、60 秒斷線重連、同房再戰） ----------
  async function attachPresence(roomId, side, mode) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false };
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
    const seatKey = side === 2 ? "p2" : "p1";
    const seatRef = c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/${seatKey}`);

    await cancelActiveDisconnects();

    try {
      if (mode === "waiting" && side === 1) {
        activeRoomDisconnectRef = roomRef;
        await c.sdk.onDisconnect(roomRef).remove();
      } else {
        activeSeatDisconnectRef = seatRef;
        await c.sdk.onDisconnect(seatRef).update({
          connected: false,
          disconnectedAt: c.sdk.serverTimestamp()
        });
        await c.sdk.update(seatRef, {
          connected: true,
          disconnectedAt: null
        });
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function createRoom({ clientId, name, hatId, timerEnabled = true, turnDurationSec = 10, initialState }) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, code: "OFFLINE", error: c.error };
    const cleanName = String(name || "").trim() || "Player 1";
    const cleanHat = String(hatId || "sunglasses");
    const now = getServerNow();
    const duration = Number(turnDurationSec) > 0 ? Number(turnDurationSec) : 10;

    for (let attempt = 0; attempt < 12; attempt++) {
      const roomId = normalizeRoomId(Math.floor(1000 + Math.random() * 9000));
      const roomRef = c.sdk.ref(c.db, paths.room(roomId));
      try {
        const tx = await c.sdk.runTransaction(roomRef, (current) => {
          if (current && typeof current === "object") {
            const age = now - (Number(current.updatedAt) || Number(current.createdAt) || 0);
            if (age < ROOM_STALE_MS) return undefined; // 房號使用中
          }
          return {
            roomId,
            gameId: GAME_ID,
            status: "waiting",
            matchIndex: 1,
            currentRound: 1,
            timerEnabled: Boolean(timerEnabled),
            turnDurationSec: duration,
            roundStartedAt: null,
            remainingTurnMs: duration * 1000,
            pausedByDisconnect: false,
            createdAt: now,
            updatedAt: now,
            p1: {
              clientId: String(clientId || ""),
              name: cleanName,
              hatId: cleanHat,
              connected: true,
              disconnectedAt: null,
              rematchReady: false
            },
            p2: null,
            state: initialState || null,
            rounds: null,
            matchResult: null
          };
        });
        if (tx && tx.committed) {
          await attachPresence(roomId, 1, "waiting");
          return { ok: true, roomId, room: tx.snapshot.val() };
        }
      } catch (error) {
        return { ok: false, code: "ERROR", error };
      }
    }
    return { ok: false, code: "NO_FREE_ROOM", error: new Error("NO_FREE_ROOM") };
  }

  async function joinRoom({ roomId, clientId, name, hatId, initialState }) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, code: "OFFLINE", error: c.error };
    const cleanRoomId = normalizeRoomId(roomId);
    if (!/^\d{4}$/.test(cleanRoomId)) return { ok: false, code: "INVALID_ID" };
    const cleanName = String(name || "").trim() || "Player 2";
    const cleanHat = String(hatId || "towel");
    const now = getServerNow();
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));

    try {
      // 先向伺服器直接讀取確認房間存在，避免喺未訂閱節點上用 runTransaction 觸發本地空快取 null 提早中止
      const snap = await c.sdk.get(roomRef);
      if (!snap || !snap.exists()) {
        return { ok: false, code: "NOT_FOUND" };
      }
      const current = snap.val();
      if (!current || typeof current !== "object") {
        return { ok: false, code: "NOT_FOUND" };
      }

      // 若該座位暫時斷線且喺 60 秒寬限期內，允許同 clientId 或同名自動重連回原位
      for (const sideNum of [1, 2]) {
        const seatKey = sideNum === 1 ? "p1" : "p2";
        const otherKey = sideNum === 1 ? "p2" : "p1";
        const seat = current[seatKey];
        if (!seat || seat.connected !== false || !seat.disconnectedAt) continue;
        const elapsed = now - Number(seat.disconnectedAt);
        const sameIdentity =
          (clientId && seat.clientId && seat.clientId === clientId) ||
          (cleanName && seat.name === cleanName);
        if (sameIdentity && elapsed < DISCONNECT_GRACE_MS) {
          const patch = {
            updatedAt: now,
            [seatKey]: {
              ...seat,
              clientId: String(clientId || seat.clientId || ""),
              connected: true,
              disconnectedAt: null
            }
          };
          if (current.pausedByDisconnect && (!current[otherKey] || current[otherKey].connected !== false)) {
            patch.pausedByDisconnect = false;
            patch.roundStartedAt = now;
          }
          await c.sdk.update(roomRef, patch);
          const updatedRoom = { ...current, ...patch };
          await attachPresence(cleanRoomId, sideNum, updatedRoom.status === "waiting" ? "waiting" : "playing");
          return { ok: true, roomId: cleanRoomId, side: sideNum, reconnected: true, room: updatedRoom };
        }
      }

      if (current.status !== "waiting" || current.p2) {
        return { ok: false, code: "ROOM_BUSY" };
      }
      if (current.p1 && current.p1.name === cleanName) {
        return { ok: false, code: "SAME_NAME" };
      }

      const duration = Number(current.turnDurationSec) > 0 ? Number(current.turnDurationSec) : 10;
      const baseState = initialState || current.state || {};
      const patch = {
        status: "playing",
        currentRound: 1,
        roundStartedAt: now,
        remainingTurnMs: duration * 1000,
        pausedByDisconnect: false,
        updatedAt: now,
        p2: {
          clientId: String(clientId || ""),
          name: cleanName,
          hatId: cleanHat,
          connected: true,
          disconnectedAt: null,
          rematchReady: false
        },
        state: {
          ...baseState,
          p1: {
            ...(baseState.p1 || {}),
            name: current.p1 ? current.p1.name : "Player 1",
            hatId: current.p1 ? current.p1.hatId : "sunglasses"
          },
          p2: {
            ...(baseState.p2 || {}),
            name: cleanName,
            hatId: cleanHat
          }
        },
        rounds: null,
        matchResult: null
      };
      await c.sdk.update(roomRef, patch);
      const updatedRoom = { ...current, ...patch };
      await attachPresence(cleanRoomId, 2, "playing");
      return { ok: true, roomId: cleanRoomId, side: 2, reconnected: false, room: updatedRoom };
    } catch (error) {
      return { ok: false, code: "ERROR", error };
    }
  }

  async function reconnectRoom({ roomId, side, clientId, name }) {
    const c = await ensureConnected();
    if (!c.ok) return { ok: false, code: "OFFLINE", error: c.error };
    const cleanRoomId = normalizeRoomId(roomId);
    if (!/^\d{4}$/.test(cleanRoomId)) return { ok: false, code: "INVALID_ID" };
    const seatSide = Number(side) === 2 ? 2 : 1;
    const seatKey = seatSide === 2 ? "p2" : "p1";
    const otherKey = seatSide === 2 ? "p1" : "p2";
    const now = getServerNow();
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));

    try {
      // 同樣先用 get() 向伺服器讀取，避免重連未訂閱時被 runTransaction 本地 null 快取中止
      const snap = await c.sdk.get(roomRef);
      if (!snap || !snap.exists()) {
        return { ok: false, code: "NOT_FOUND" };
      }
      const current = snap.val();
      if (!current || typeof current !== "object") {
        return { ok: false, code: "NOT_FOUND" };
      }
      const seat = current[seatKey];
      if (!seat) {
        return { ok: false, code: "SEAT_EMPTY" };
      }
      const sameId =
        (clientId && seat.clientId && seat.clientId === clientId) ||
        (name && seat.name === String(name).trim());
      if (!sameId) {
        return { ok: false, code: "IDENTITY_MISMATCH" };
      }
      if (seat.connected === false && seat.disconnectedAt && now - Number(seat.disconnectedAt) >= DISCONNECT_GRACE_MS) {
        return { ok: false, code: "EXPIRED" };
      }
      const patch = {
        updatedAt: now,
        [seatKey]: {
          ...seat,
          clientId: String(clientId || seat.clientId || ""),
          connected: true,
          disconnectedAt: null
        }
      };
      if (current.pausedByDisconnect && (!current[otherKey] || current[otherKey].connected !== false)) {
        patch.pausedByDisconnect = false;
        patch.roundStartedAt = now;
      }
      await c.sdk.update(roomRef, patch);
      const updatedRoom = { ...current, ...patch };
      await attachPresence(cleanRoomId, seatSide, updatedRoom.status === "waiting" ? "waiting" : "playing");
      return { ok: true, roomId: cleanRoomId, side: seatSide, room: updatedRoom };
    } catch (error) {
      return { ok: false, code: "ERROR", error };
    }
  }

  async function cancelWaitingRoom(roomId) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    await cancelActiveDisconnects();
    if (!c.ok || !cleanRoomId) return { ok: false };
    try {
      await c.sdk.remove(c.sdk.ref(c.db, paths.room(cleanRoomId)));
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function leaveRoom(roomId, side, wasWaiting) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    await cancelActiveDisconnects();
    if (!c.ok || !cleanRoomId) return { ok: false };
    try {
      if (wasWaiting && Number(side) === 1) {
        await c.sdk.remove(c.sdk.ref(c.db, paths.room(cleanRoomId)));
      } else {
        const seatKey = Number(side) === 2 ? "p2" : "p1";
        await c.sdk.update(c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/${seatKey}`), {
          connected: false,
          disconnectedAt: c.sdk.serverTimestamp(),
          rematchReady: false
        });
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  function watchRoom(roomId, onSnapshot, onError) {
    let cancelled = false;
    let unsubscribe = null;
    const cleanRoomId = normalizeRoomId(roomId);
    ensureConnected().then((c) => {
      if (cancelled) return;
      if (!c.ok) {
        if (onError) onError(c.error);
        return;
      }
      try {
        const rRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
        unsubscribe = c.sdk.onValue(
          rRef,
          (snap) => {
            if (cancelled) return;
            const data = snap && snap.exists() ? snap.val() : null;
            if (onSnapshot) onSnapshot(data);
          },
          (err) => {
            if (cancelled) return;
            if (onError) onError(err);
          }
        );
      } catch (err) {
        if (onError) onError(err);
      }
    });
    return () => {
      cancelled = true;
      if (typeof unsubscribe === "function") {
        try { unsubscribe(); } catch (_) {}
      }
    };
  }

  async function submitMove(roomId, round, side, actionId) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const field = Number(side) === 2 ? "p2Move" : "p1Move";
    const tsField = Number(side) === 2 ? "p2SubmittedAt" : "p1SubmittedAt";
    const now = getServerNow();
    try {
      await c.sdk.update(c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/rounds/${round}`), {
        [field]: Number(actionId),
        [tsField]: now
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function writeRoundResultTx(roomId, round, matchIndex, payload) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
    const now = getServerNow();
    try {
      const tx = await c.sdk.runTransaction(roomRef, (current) => {
        if (!current || typeof current !== "object") return undefined;
        if (Number(current.matchIndex) !== Number(matchIndex)) return undefined;
        if (current.status !== "playing") return undefined;
        const rounds = current.rounds ? { ...current.rounds } : {};
        const roundObj = rounds[round] ? { ...rounds[round] } : {};
        if (roundObj.result) return undefined; // 防止重複結算同一回合
        roundObj.result = { ...payload, resolvedAt: now };
        rounds[round] = roundObj;

        const next = {
          ...current,
          rounds,
          state: payload.nextState || current.state,
          updatedAt: now
        };
        if (payload.willKo) {
          next.status = "finished";
          next.matchResult = {
            matchIndex: Number(matchIndex),
            winnerSide: Number(payload.winnerSide) || 0,
            reason: "ko",
            isScissorsFinisher: Boolean(payload.isScissorsFinisher),
            p1Title: payload.p1Title || "",
            p2Title: payload.p2Title || "",
            p1Streak: 0,
            p2Streak: 0,
            leaderboardRecorded: false,
            finishedAt: now
          };
        }
        return next;
      });
      return { ok: Boolean(tx && tx.committed), room: tx && tx.snapshot ? tx.snapshot.val() : null };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function advanceNextRound(roomId, matchIndex, nextRound, turnDurationSec) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
    const now = getServerNow();
    const duration = Number(turnDurationSec) > 0 ? Number(turnDurationSec) : 10;
    try {
      const tx = await c.sdk.runTransaction(roomRef, (current) => {
        if (!current || typeof current !== "object") return undefined;
        if (current.status !== "playing") return undefined;
        if (Number(current.matchIndex) !== Number(matchIndex)) return undefined;
        if (Number(current.currentRound) !== Number(nextRound) - 1) return undefined;
        return {
          ...current,
          currentRound: Number(nextRound),
          roundStartedAt: now,
          remainingTurnMs: duration * 1000,
          pausedByDisconnect: false,
          updatedAt: now
        };
      });
      return { ok: Boolean(tx && tx.committed) };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function setDisconnectPause(roomId, paused, remainingTurnMs) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const now = getServerNow();
    const patch = {
      pausedByDisconnect: Boolean(paused),
      updatedAt: now
    };
    if (typeof remainingTurnMs === "number" && Number.isFinite(remainingTurnMs)) {
      patch.remainingTurnMs = Math.max(0, Math.round(remainingTurnMs));
    }
    if (!paused) {
      patch.roundStartedAt = now;
    }
    try {
      await c.sdk.update(c.sdk.ref(c.db, paths.room(cleanRoomId)), patch);
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function declareForfeitTx(roomId, winnerSide, forfeitSide, payload = {}) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
    const forfeitKey = Number(forfeitSide) === 2 ? "p2" : "p1";
    const now = getServerNow();
    try {
      const tx = await c.sdk.runTransaction(roomRef, (current) => {
        if (!current || typeof current !== "object") return undefined;
        if (current.status !== "playing") return undefined;
        const opp = current[forfeitKey];
        if (!opp || opp.connected !== false || !opp.disconnectedAt) return undefined;
        if (now - Number(opp.disconnectedAt) < DISCONNECT_GRACE_MS - 1000) return undefined;
        return {
          ...current,
          status: "finished",
          pausedByDisconnect: false,
          updatedAt: now,
          matchResult: {
            matchIndex: Number(current.matchIndex) || 1,
            winnerSide: Number(winnerSide) || 0,
            forfeitSide: Number(forfeitSide) || 0,
            reason: "forfeit",
            isScissorsFinisher: false,
            p1Title: payload.p1Title || "",
            p2Title: payload.p2Title || "",
            p1Streak: 0,
            p2Streak: 0,
            leaderboardRecorded: false,
            finishedAt: now
          }
        };
      });
      return { ok: Boolean(tx && tx.committed), room: tx && tx.snapshot ? tx.snapshot.val() : null };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function claimLeaderboardRecordTx(roomId, matchIndex) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, claimed: false };
    const flagRef = c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/matchResult`);
    try {
      const tx = await c.sdk.runTransaction(flagRef, (current) => {
        if (!current || typeof current !== "object") return undefined;
        if (Number(current.matchIndex) !== Number(matchIndex)) return undefined;
        if (current.leaderboardRecorded) return undefined;
        return { ...current, leaderboardRecorded: true };
      });
      return { ok: true, claimed: Boolean(tx && tx.committed) };
    } catch (error) {
      return { ok: false, claimed: false, error };
    }
  }

  async function patchMatchStreaks(roomId, matchIndex, p1Streak, p2Streak) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false };
    try {
      await c.sdk.update(c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/matchResult`), {
        p1Streak: Number(p1Streak) || 0,
        p2Streak: Number(p2Streak) || 0
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function setRematchReady(roomId, side, ready) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const seatKey = Number(side) === 2 ? "p2" : "p1";
    try {
      await c.sdk.update(c.sdk.ref(c.db, `${paths.room(cleanRoomId)}/${seatKey}`), {
        rematchReady: Boolean(ready)
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error };
    }
  }

  async function startRematchTx(roomId, expectedMatchIndex, freshState) {
    const c = await ensureConnected();
    const cleanRoomId = normalizeRoomId(roomId);
    if (!c.ok || !cleanRoomId) return { ok: false, error: c.error };
    const roomRef = c.sdk.ref(c.db, paths.room(cleanRoomId));
    const now = getServerNow();
    try {
      const tx = await c.sdk.runTransaction(roomRef, (current) => {
        if (!current || typeof current !== "object") return undefined;
        if (Number(current.matchIndex) !== Number(expectedMatchIndex)) return undefined;
        if (!current.p1 || !current.p2) return undefined;
        if (!current.p1.rematchReady || !current.p2.rematchReady) return undefined;
        if (current.p1.connected === false || current.p2.connected === false) return undefined;
        const duration = Number(current.turnDurationSec) > 0 ? Number(current.turnDurationSec) : 10;
        return {
          ...current,
          status: "playing",
          matchIndex: (Number(current.matchIndex) || 1) + 1,
          currentRound: 1,
          roundStartedAt: now,
          remainingTurnMs: duration * 1000,
          pausedByDisconnect: false,
          rounds: null,
          matchResult: null,
          state: freshState,
          updatedAt: now,
          p1: { ...current.p1, rematchReady: false },
          p2: { ...current.p2, rematchReady: false }
        };
      });
      return { ok: Boolean(tx && tx.committed) };
    } catch (error) {
      return { ok: false, error };
    }
  }

  return {
    gameId: GAME_ID,
    paths,
    encodePlayerKey,
    decodePlayerKey,
    ensureConnected,
    getServerNow,
    getStatus,
    fetchLeaderboardSnapshot,
    subscribeLeaderboard,
    recordPlayerMatchTx,
    deletePlayerTx,
    clearTab,
    clearAll,
    attachPresence,
    createRoom,
    joinRoom,
    reconnectRoom,
    cancelWaitingRoom,
    leaveRoom,
    watchRoom,
    submitMove,
    writeRoundResultTx,
    advanceNextRound,
    setDisconnectPause,
    declareForfeitTx,
    claimLeaderboardRecordTx,
    patchMatchStreaks,
    setRematchReady,
    startRematchTx
  };
}

if (typeof window !== "undefined") {
  const defaultCloud = createBoxingCloud();
  window.BoxingCloud = defaultCloud;
  if (window.BoxingGame && typeof window.BoxingGame.attachCloud === "function") {
    window.BoxingGame.attachCloud(defaultCloud);
  }
}
