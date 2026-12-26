/* ==========================================================================
   Game Hub 共用 Firebase Realtime Database 模組（免 bundler ESM CDN）
   供合集內所有遊戲統一存取 games/<gameId>/rooms 與 games/<gameId>/leaderboard
   ========================================================================== */

export const FIREBASE_CDN_APP = "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
export const FIREBASE_CDN_DB = "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

export const firebaseConfig = {
  apiKey: "AIzaSyByWs2EWRgKWd1LuwkgglwFo82qI_cTtxQ",
  authDomain: "github-games-9adf9.firebaseapp.com",
  databaseURL: "https://github-games-9adf9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "github-games-9adf9",
  storageBucket: "github-games-9adf9.firebasestorage.app",
  messagingSenderId: "458180181300",
  appId: "1:458180181300:web:9f4d6edfaa6cb533423961"
};

/**
 * 將玩家名稱轉為 Firebase Realtime Database 安全 Key，
 * 避免 . # $ [ ] / 等保留字元導致寫入失敗。
 */
export function encodePlayerKey(name) {
  return encodeURIComponent(String(name || "").trim()).replace(/\./g, "%2E");
}

/**
 * 將安全 Key 還原為顯示用玩家名稱。
 */
export function decodePlayerKey(key) {
  const raw = String(key || "");
  try {
    return decodeURIComponent(raw.replace(/%2E/gi, "."));
  } catch (_) {
    return raw;
  }
}

/**
 * 產生指定遊戲喺 RTDB 內嘅標準路徑集合。
 */
export function getGamePaths(gameId) {
  const safeId = String(gameId || "").trim().replace(/[.#$/\[\]]/g, "-");
  const base = `games/${safeId}`;
  return {
    base,
    rooms: `${base}/rooms`,
    room: (roomId) => `${base}/rooms/${String(roomId || "").trim()}`,
    leaderboard: `${base}/leaderboard`,
    leaderboardMode: (mode) => `${base}/leaderboard/${String(mode || "pvp").trim()}`,
    leaderboardPlayer: (mode, playerName) =>
      `${base}/leaderboard/${String(mode || "pvp").trim()}/${encodePlayerKey(playerName)}`
  };
}

let cachedClientPromise = null;
let cachedClient = null;
let serverTimeOffset = 0;

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error(label || "FIREBASE_TIMEOUT")), ms);
    promise.then(
      (val) => {
        clearTimeout(id);
        resolve(val);
      },
      (err) => {
        clearTimeout(id);
        reject(err);
      }
    );
  });
}

function buildClientFromSdk(sdk) {
  const app = sdk.getApps().length > 0 ? sdk.getApp() : sdk.initializeApp(firebaseConfig);
  const db = sdk.getDatabase(app);
  try {
    const offsetRef = sdk.ref(db, ".info/serverTimeOffset");
    sdk.onValue(
      offsetRef,
      (snap) => {
        const val = snap && typeof snap.val === "function" ? snap.val() : 0;
        serverTimeOffset = typeof val === "number" && Number.isFinite(val) ? val : 0;
      },
      () => {}
    );
  } catch (_) {}

  return {
    ok: true,
    app,
    db,
    sdk,
    getServerNow: () => Date.now() + serverTimeOffset
  };
}

/**
 * 取得（並快取）共用 Firebase Realtime Database client。
 * 失敗／離線時唔會拋出未捕獲錯誤，改為回傳 { ok: false, error, getServerNow }。
 */
export async function getFirebaseClient(opts = {}) {
  const timeoutMs = Number(opts.timeoutMs) > 0 ? Number(opts.timeoutMs) : 8000;
  const sdkOverride = opts.sdkOverride || null;

  if (sdkOverride) {
    try {
      return buildClientFromSdk(sdkOverride);
    } catch (error) {
      return { ok: false, error, getServerNow: () => Date.now() };
    }
  }

  if (cachedClient && cachedClient.ok) return cachedClient;
  if (cachedClientPromise) return cachedClientPromise;

  cachedClientPromise = (async () => {
    try {
      const [appMod, dbMod] = await withTimeout(
        Promise.all([import(FIREBASE_CDN_APP), import(FIREBASE_CDN_DB)]),
        timeoutMs,
        "FIREBASE_CDN_TIMEOUT"
      );
      const sdk = {
        initializeApp: appMod.initializeApp,
        getApps: appMod.getApps,
        getApp: appMod.getApp,
        getDatabase: dbMod.getDatabase,
        ref: dbMod.ref,
        get: dbMod.get,
        set: dbMod.set,
        update: dbMod.update,
        remove: dbMod.remove,
        onValue: dbMod.onValue,
        onDisconnect: dbMod.onDisconnect,
        runTransaction: dbMod.runTransaction,
        serverTimestamp: dbMod.serverTimestamp
      };
      cachedClient = buildClientFromSdk(sdk);
      return cachedClient;
    } catch (error) {
      cachedClientPromise = null;
      return { ok: false, error, getServerNow: () => Date.now() };
    }
  })();

  return cachedClientPromise;
}

/**
 * 建立綁定某隻遊戲 gameId 嘅 RTDB 操作包裝器（供未來 #03、#04 新遊戲共用）。
 */
export function createGameDb(gameId, opts = {}) {
  const paths = getGamePaths(gameId);
  let client = null;
  return {
    gameId,
    paths,
    encodePlayerKey,
    decodePlayerKey,
    getServerNow: () => (client && typeof client.getServerNow === "function" ? client.getServerNow() : Date.now()),
    connect: async () => {
      if (client && client.ok) return client;
      client = await getFirebaseClient(opts);
      return client;
    }
  };
}

if (typeof window !== "undefined") {
  window.GameHubFirebase = {
    firebaseConfig,
    FIREBASE_CDN_APP,
    FIREBASE_CDN_DB,
    encodePlayerKey,
    decodePlayerKey,
    getGamePaths,
    getFirebaseClient,
    createGameDb
  };
}
