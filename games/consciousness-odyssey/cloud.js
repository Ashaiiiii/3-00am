/* ==========================================================================
   《意識之途：無盡命運》 — Firebase Realtime Database 雲端存檔與排行榜
   嚴格對齊既有安全規則：
     - 存檔路徑：games/consciousness-odyssey/saves/{saveCode}
     - 排行路徑：games/consciousness-odyssey/leaderboard/{saveCode}
     - 存檔碼格式：FATE-XXXXXX，符合 /^[A-Z0-9]{4}-[2-9A-HJ-NP-Z]{6}$/
     - 必備頂層四欄位：version, updatedAt, run (絕不為 null), meta
   ========================================================================== */

import { getFirebaseClient } from "../../shared/firebase-client.js?v=20261229f";
import { GAME_ID, GAME_VERSION, TITLES_BY_ID } from "./data-meta.js?v=20261229f";

export const SAVE_CODE_PREFIX = "FATE-";
export const SAVE_CODE_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const SAVE_CODE_REGEX = /^[A-Z0-9]{4}-[2-9A-HJ-NP-Z]{6}$/;

export const RTDB_SAVES_ROOT = `games/${GAME_ID}/saves`;
export const RTDB_LEADERBOARD_ROOT = `games/${GAME_ID}/leaderboard`;

export function getSavePath(saveCode) {
  return `${RTDB_SAVES_ROOT}/${String(saveCode || "").trim().toUpperCase()}`;
}

export function getLeaderboardPath(saveCode) {
  return `${RTDB_LEADERBOARD_ROOT}/${String(saveCode || "").trim().toUpperCase()}`;
}

export const LS_KEYS = {
  saveCode: `${GAME_ID}_saveCode`,
  run: `${GAME_ID}_run`,
  meta: `${GAME_ID}_meta`,
  audioMuted: `${GAME_ID}_audioMuted`,
  lbCache: `${GAME_ID}_lbCache`
};

export function generateSaveCode() {
  const len = SAVE_CODE_CHARSET.length;
  let suffix = "";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(6);
    crypto.getRandomValues(buf);
    for (let i = 0; i < 6; i++) {
      suffix += SAVE_CODE_CHARSET[buf[i] % len];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += SAVE_CODE_CHARSET[Math.floor(Math.random() * len)];
    }
  }
  return `${SAVE_CODE_PREFIX}${suffix}`;
}

export function normalizeSaveCode(raw) {
  const clean = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  return SAVE_CODE_REGEX.test(clean) ? clean : "";
}

export function isValidSaveCode(code) {
  return SAVE_CODE_REGEX.test(String(code || "").trim());
}

/**
 * 遮罩存檔碼，避免喺公開排行榜露出完整雲端存取碼（例：FATE-MDRGMH → FATE-***GMH）。
 */
export function maskSaveCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  const parts = clean.split("-");
  if (parts.length !== 2 || parts[1].length < 4) return "FATE-******";
  const tail = parts[1].slice(-3);
  return `${parts[0]}-***${tail}`;
}

/**
 * 遞迴移除 undefined，確保寫入 Firebase RTDB 唔會拋錯。
 */
export function stripUndefined(value) {
  if (value === undefined) return null;
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)).filter((v) => v !== undefined);
  }
  const out = {};
  Object.keys(value).forEach((k) => {
    const v = value[k];
    if (v !== undefined) {
      out[k] = stripUndefined(v);
    }
  });
  return out;
}

/**
 * RTDB 有時會將陣列讀成索引物件，此函式統一還原成標準陣列。
 */
export function toArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((v) => v !== undefined && v !== null);
  if (typeof raw === "object") {
    return Object.keys(raw)
      .sort((a, b) => {
        const na = Number(a);
        const nb = Number(b);
        if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
        return a.localeCompare(b);
      })
      .map((k) => raw[k])
      .filter((v) => v !== undefined && v !== null);
  }
  return [];
}

export function createIdleRunSnapshot() {
  return {
    active: false,
    status: "idle",
    originId: "",
    originName: "",
    step: 0,
    age: 0,
    maxAge: 0,
    isImmortal: false,
    immortalSource: "",
    stats: {
      consciousness: 0,
      power: 0,
      karma: 0,
      threat: 0
    },
    tags: [],
    seenCards: [],
    delayedQueue: [],
    currentCardId: "",
    currentNodeId: "start",
    pendingOutcome: null,
    pendingFateFlip: null,
    pendingEnding: null,
    currentStepChoices: [],
    lastEndingAnalysis: null,
    lastDrawWasAmbush: false,
    fateBurnsLeft: 2,
    fateBurnsUsed: 0,
    fateInsightCardId: "",
    causalCardsTriggered: 0,
    ageReversedTotal: 0,
    immortalSteps: 0,
    npcRelations: {},
    flags: {},
    log: [],
    endingId: ""
  };
}

export function buildSavePayload(run, meta, nowTs = Date.now()) {
  const safeRun =
    run && typeof run === "object"
      ? { ...createIdleRunSnapshot(), ...run }
      : createIdleRunSnapshot();
  // 保證 run 物件永遠唔係 null 或空物件
  if (typeof safeRun.active !== "boolean") safeRun.active = false;
  if (!safeRun.status) safeRun.status = safeRun.active ? "playing" : "idle";

  const safeMeta = meta && typeof meta === "object" ? { ...meta } : {};
  safeMeta.cloudLastSyncedAt = Number(nowTs) || Date.now();

  return stripUndefined({
    version: GAME_VERSION,
    updatedAt: Number(nowTs) || Date.now(),
    run: safeRun,
    meta: safeMeta
  });
}

export function buildLeaderboardEntry(saveCode, meta, nowTs = Date.now()) {
  const safeCode = normalizeSaveCode(saveCode);
  const m = meta && typeof meta === "object" ? meta : {};
  const equippedId = String(m.equippedTitleId || "").trim();
  const titleObj = equippedId && TITLES_BY_ID[equippedId] ? TITLES_BY_ID[equippedId] : null;
  const unlockedEndings = toArray(m.unlockedEndings);
  const unlockedTitles = toArray(m.unlockedTitles);
  const truthFragments = toArray(m.truthFragments);
  const hasBurn = unlockedEndings.includes("E21");
  const hasClaim = unlockedEndings.includes("E22");
  const trueEndingBadge = hasBurn && hasClaim ? "both" : hasBurn ? "burn_loom" : hasClaim ? "claim_loom" : "";
  return stripUndefined({
    saveCode: safeCode,
    nickname: String(m.nickname || "無名意識").trim().slice(0, 18) || "無名意識",
    equippedTitleId: titleObj ? titleObj.id : "",
    equippedTitleName: titleObj ? titleObj.name : "",
    unlockedEndingsCount: unlockedEndings.length,
    unlockedTitlesCount: unlockedTitles.length,
    truthFragmentsCount: truthFragments.length,
    trueEndingBadge,
    maxAgeReached: Number(m.maxAgeReached) || 0,
    totalRuns: Number(m.totalRuns) || 0,
    immortalRuns: Number(m.immortalRuns) || 0,
    updatedAt: Number(nowTs) || Date.now()
  });
}

// ---------- localStorage 離線備援 ----------
export function saveLocal(saveCode, run, meta) {
  try {
    if (saveCode && isValidSaveCode(saveCode)) {
      localStorage.setItem(LS_KEYS.saveCode, saveCode);
    }
    const payload = buildSavePayload(run, meta, Date.now());
    localStorage.setItem(LS_KEYS.run, JSON.stringify(payload.run));
    localStorage.setItem(LS_KEYS.meta, JSON.stringify(payload.meta));
    return true;
  } catch (_) {
    return false;
  }
}

export function loadLocal() {
  try {
    const rawCode = localStorage.getItem(LS_KEYS.saveCode) || "";
    const saveCode = normalizeSaveCode(rawCode);
    const rawRun = localStorage.getItem(LS_KEYS.run);
    const rawMeta = localStorage.getItem(LS_KEYS.meta);
    return {
      saveCode,
      run: rawRun ? JSON.parse(rawRun) : null,
      meta: rawMeta ? JSON.parse(rawMeta) : null
    };
  } catch (_) {
    return { saveCode: "", run: null, meta: null };
  }
}

export function loadCachedLeaderboard() {
  try {
    const raw = localStorage.getItem(LS_KEYS.lbCache);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function saveCachedLeaderboard(list) {
  try {
    localStorage.setItem(LS_KEYS.lbCache, JSON.stringify(Array.isArray(list) ? list : []));
  } catch (_) {}
}

export function clearLocalRunOnly() {
  try {
    localStorage.setItem(LS_KEYS.run, JSON.stringify(createIdleRunSnapshot()));
  } catch (_) {}
}

// ---------- Firebase 雲端讀寫 ----------
export async function allocateUniqueSaveCode() {
  const client = await getFirebaseClient({ timeoutMs: 8000 });
  if (!client || !client.ok) {
    return { ok: false, saveCode: generateSaveCode(), offline: true };
  }
  for (let i = 0; i < 6; i++) {
    const candidate = generateSaveCode();
    try {
      const snap = await client.sdk.get(client.sdk.ref(client.db, getSavePath(candidate)));
      if (!snap || !snap.exists()) {
        return { ok: true, saveCode: candidate, offline: false };
      }
    } catch (_) {
      return { ok: false, saveCode: candidate, offline: true };
    }
  }
  return { ok: true, saveCode: generateSaveCode(), offline: false };
}

export async function uploadCloudSave(saveCode, run, meta) {
  const code = normalizeSaveCode(saveCode);
  if (!code) {
    return { ok: false, error: new Error("INVALID_SAVE_CODE") };
  }
  const client = await getFirebaseClient({ timeoutMs: 8000 });
  if (!client || !client.ok) {
    return { ok: false, error: (client && client.error) || new Error("FIREBASE_OFFLINE") };
  }
  try {
    const nowTs = typeof client.getServerNow === "function" ? Math.round(client.getServerNow()) : Date.now();
    const payload = buildSavePayload(run, meta, nowTs);
    await client.sdk.set(client.sdk.ref(client.db, getSavePath(code)), payload);
    return { ok: true, updatedAt: payload.updatedAt, saveCode: code, payload };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function downloadCloudSave(saveCode) {
  const code = normalizeSaveCode(saveCode);
  if (!code) {
    return { ok: false, reason: "invalid_code" };
  }
  const client = await getFirebaseClient({ timeoutMs: 8000 });
  if (!client || !client.ok) {
    return { ok: false, reason: "offline", error: client && client.error };
  }
  try {
    const snap = await client.sdk.get(client.sdk.ref(client.db, getSavePath(code)));
    if (!snap || !snap.exists()) {
      return { ok: false, reason: "not_found" };
    }
    const val = snap.val();
    if (!val || typeof val !== "object") {
      return { ok: false, reason: "corrupt" };
    }
    return {
      ok: true,
      saveCode: code,
      version: val.version || GAME_VERSION,
      updatedAt: Number(val.updatedAt) || 0,
      run: val.run && typeof val.run === "object" ? val.run : createIdleRunSnapshot(),
      meta: val.meta && typeof val.meta === "object" ? val.meta : {}
    };
  } catch (error) {
    return { ok: false, reason: "error", error };
  }
}

export async function syncLeaderboard(saveCode, meta) {
  const code = normalizeSaveCode(saveCode);
  if (!code) return { ok: false, error: new Error("INVALID_SAVE_CODE") };
  const client = await getFirebaseClient({ timeoutMs: 8000 });
  if (!client || !client.ok) {
    return { ok: false, error: (client && client.error) || new Error("FIREBASE_OFFLINE") };
  }
  try {
    const nowTs = typeof client.getServerNow === "function" ? Math.round(client.getServerNow()) : Date.now();
    const entry = buildLeaderboardEntry(code, meta, nowTs);
    await client.sdk.set(client.sdk.ref(client.db, getLeaderboardPath(code)), entry);
    return { ok: true, entry };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function fetchLeaderboard() {
  const client = await getFirebaseClient({ timeoutMs: 8000 });
  if (!client || !client.ok) {
    return { ok: false, list: loadCachedLeaderboard(), offline: true, error: client && client.error };
  }
  try {
    const snap = await client.sdk.get(client.sdk.ref(client.db, RTDB_LEADERBOARD_ROOT));
    const val = snap && snap.exists() ? snap.val() : {};
    const list = [];
    if (val && typeof val === "object") {
      Object.entries(val).forEach(([key, row]) => {
        if (!row || typeof row !== "object") return;
        list.push({
          saveCode: normalizeSaveCode(row.saveCode || key) || key,
          nickname: String(row.nickname || "無名意識").trim().slice(0, 18) || "無名意識",
          equippedTitleId: String(row.equippedTitleId || ""),
          equippedTitleName: row.equippedTitleId ? String(row.equippedTitleName || "") : "",
          unlockedEndingsCount: Number(row.unlockedEndingsCount) || 0,
          unlockedTitlesCount: Number(row.unlockedTitlesCount) || 0,
          truthFragmentsCount: Number(row.truthFragmentsCount) || 0,
          trueEndingBadge: ["burn_loom", "claim_loom", "both"].includes(String(row.trueEndingBadge || ""))
            ? String(row.trueEndingBadge)
            : "",
          maxAgeReached: Number(row.maxAgeReached) || 0,
          totalRuns: Number(row.totalRuns) || 0,
          immortalRuns: Number(row.immortalRuns) || 0,
          updatedAt: Number(row.updatedAt) || 0
        });
      });
    }
    saveCachedLeaderboard(list);
    return { ok: true, list, offline: false };
  } catch (error) {
    return { ok: false, list: loadCachedLeaderboard(), offline: true, error };
  }
}

export async function copyTextCompat(text) {
  if (!text) return false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "readonly");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    ta.style.fontSize = "16px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    ta.remove();
    return Boolean(ok);
  } catch (_) {
    return false;
  }
}
