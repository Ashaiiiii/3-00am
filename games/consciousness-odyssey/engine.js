/* ==========================================================================
   《意識之途：無盡命運》 — 核心抽卡、三幕節奏、亮底牌逆轉與同世 NPC 重逢記憶引擎
   ========================================================================== */

import {
  MORTAL_BLANK_ORIGIN,
  DESTINIES,
  DESTINIES_BY_ID,
  DESTINY_TAG_IDS,
  NEGATIVE_TAGS,
  IMPRINTS_BY_ID,
  TITLES_BY_ID,
  ENDINGS_BY_ID
} from "./data-meta.js?v=20261228a";
import { createIdleRunSnapshot, toArray } from "./cloud.js?v=20261228a";
import { CARD_VISUALS } from "./visuals.js?v=20261228a";

// ---------- 樹大招風 & 極端業力針對卡池 ----------
const TALL_POPPY_CARDS = new Set(["C024", "C027", "C061", "C063", "C069", "C092", "C094", "C106"]);
const DARK_HUNTER_CARDS = new Set(["C024", "C031", "C034", "C036", "C076", "C085", "C092", "C103", "C111"]);
const LIGHT_HUNTER_CARDS = new Set(["C021", "C061", "C063", "C067", "C068", "C069", "C093", "C094", "C106"]);
const AMBUSH_CARD_IDS = ["C123", "C124", "C125"];

// ---------- 旅人後天覺醒身份映射 ----------
const DESTINY_IDENTITY_SLOTS = [
  { id: "exiled_throne", label: "流亡王座", tags: ["#王權血脈"] },
  { id: "wasteland_wanderer", label: "荒原孤狼", tags: ["#自由意志"] },
  { id: "forbidden_apprentice", label: "禁書學者", tags: ["#秘術感知"] },
  { id: "abyss_gambler", label: "深淵賭徒", tags: ["#命運賭徒"] },
  { id: "astral_phantom", label: "星界遺火", tags: ["#星辰火種"] },
  { id: "dream_weaver", label: "夢境織者", tags: ["#夢境織網", "#預知之眼"] }
];

// ---------- 三幕式節奏門檻常數（目標每世 12–20 段完整起承轉合） ----------
const ACT1_FORBIDDEN_IMMORTAL = new Set([
  "C002", "C008", "C031", "C046", "C047", "C055", "C076", "C077", "C090"
]);
const ACT1_FORBIDDEN_HIGH_STAKES = new Set(["C021", "C048", "C082", "C087"]);
const ACT3_CLIMAX_CARDS = new Set(["C111", "C114", "C115", "C118", "C119", "C120"]);
const IMMORTAL_WARMUP_LOCKED = new Set(["C106", "C111", "C114", "C115", "C120"]);
const IMMORTAL_WARMUP_BOOST = new Set([
  "C108", "C110", "C113", "C109", "C116", "C117", "C118", "C072", "C080", "C083"
]);
const ACT1_EXPLORE_BOOST = new Set([
  "C001", "C003", "C004", "C005", "C006", "C007", "C009", "C010", "C011",
  "C012", "C013", "C014", "C015", "C024", "C026", "C056", "C064", "C066",
  "C072", "C073", "C075", "C084", "C088"
]);
// 第 1–4 段啟蒙保底池（必含後天覺醒身份機會；不包含 C031/C032 等立即永生卡，改以 C030 翡翠港賭局兼顧賭徒線與其他 5 大線）
const ENLIGHTENMENT_CARDS = new Set([
  "C001", "C003", "C010", "C015", "C016", "C030", "C084"
]);
const CORRUPTION_RESIST_CARDS = new Set(["C091", "C095", "C103", "C111", "C112"]);
const POOL_G_IDS = /^C(09[1-9]|10[0-5])$/;

// ---------- 四位核心 NPC 同世反覆重逢記憶 ----------
export const CORE_NPC_CARD_MAP = {
  // 十字路口惡魔
  C031: "demon",
  C032: "demon",
  C033: "demon",
  C035: "demon",
  C043: "demon",
  C045: "demon",
  C091: "demon",
  C095: "demon",
  C111: "demon",
  // 盲眼琴女
  C003: "bard",
  C075: "bard",
  C104: "bard",
  // 暗影女刺客
  C023: "assassin",
  C024: "assassin",
  C028: "assassin",
  C064: "assassin",
  C092: "assassin",
  // 弒神者首領
  C072: "godslayer",
  C106: "godslayer",
  C113: "godslayer",
  C115: "godslayer"
};

const STANCE_LABELS = {
  friendly: "友善",
  wary: "戒備",
  hostile: "敵對",
  indebted: "虧欠",
  neutral: "初遇"
};

const CORE_NPC_INFO = {
  demon: {
    name: "十字路口惡魔",
    lines: {
      friendly: "「咦？又係你啊！上次喺{lastCard}，我哋{lastEvent}，今日唔知仲有冇得再傾多一單？」",
      wary: "「第 {count} 次撞見你囉。上次喺{lastCard}{lastEvent}，今次你條靈魂又諗緊啲咩花招？」",
      hostile: "「嘖，冤家路窄！上次喺{lastCard}{lastEvent}嗰筆帳，我仲幫你留住喺紅皮冊入面啊。」",
      indebted: "「哎呀，我嘅熟客！上次喺{lastCard}{lastEvent}，今日應該係嚟傾下期條款定係加碼？」"
    }
  },
  bard: {
    name: "盲眼琴女",
    lines: {
      friendly: "「琴弦一響我就認得你嘅步聲——上次喺{lastCard}{lastEvent}，呢條路終於又帶你返嚟我身邊。」",
      wary: "「我哋今世第 {count} 次相見啦。上次喺{lastCard}{lastEvent}，你條命線而家比之前嘈咗好多。」",
      hostile: "「……係你。上次喺{lastCard}{lastEvent}之後，我隻琴弦到而家都仲帶住啲冷意。」",
      indebted: "「原來係恩人。上次喺{lastCard}{lastEvent}，我替你記低咗半段未唱完嘅預言。」"
    }
  },
  assassin: {
    name: "暗影女刺客",
    lines: {
      friendly: "「行路靜咗好多嘛。上次喺{lastCard}{lastEvent}，暗巷入面仲有幾個兄弟記得你。」",
      wary: "「第 {count} 次喺夜色撞見你。上次喺{lastCard}{lastEvent}，今次我嘅刀未必會咁易收返入鞘。」",
      hostile: "「又係你呢隻肥羊。上次喺{lastCard}{lastEvent}，公會嘅紅叉仲未從你個名上面劃走。」",
      indebted: "「睇嚟你條命真係硬。上次喺{lastCard}{lastEvent}，今次我倒可以破例企喺你呢邊。」"
    }
  },
  godslayer: {
    name: "弒神者首領",
    lines: {
      friendly: "「又見面喇，異數。上次喺{lastCard}{lastEvent}，獵團入面有人開始問：係咪真係有必要釘死你。」",
      wary: "「第 {count} 次鎖定你嘅氣息。上次喺{lastCard}{lastEvent}，我支白銀長矛一直都冇離開過手。」",
      hostile: "「逃得過一時，逃唔過一世。上次喺{lastCard}{lastEvent}，今日終於輪到我親手驗收。」",
      indebted: "「哼，唔好以為欠咗你一息喘息就算數。上次喺{lastCard}{lastEvent}，今次最好俾我一個唔出矛嘅理由。」"
    }
  }
};

// ---------- 底牌逆轉（Trump Card）映射 ----------
const TRUMP_MAP = {
  "#破曉聖劍": { type: "blade", title: "破曉劍芒・亮牌逆轉" },
  "#聖劍覺醒": { type: "blade", title: "聖劍覺醒・破曉斬運" },
  killed_by_godslayer: { type: "blade", title: "前世傷痕・看穿銀矛" },
  "#龍鱗庇護": { type: "dragon", title: "銀龍護鱗・絕境反制" },
  saved_dragon: { type: "dragon", title: "幼龍羈絆・龍魂護佑" },
  "#影之盟友": { type: "shadow", title: "暗影伏筆・瞬間脫身" },
  "#假國王替死鬼": { type: "shadow", title: "替死金蟬・偷天換日" },
  "#星辰火種": { type: "star", title: "星輝覺醒・淨化暗夜" },
  "#高維視角": { type: "star", title: "高維俯瞰・看破棋局" },
  "#預知之眼": { type: "star", title: "預知之眼・先知先覺" },
  spark_legacy: { type: "star", title: "星火先知・薪火呼應" },
  "#時間裂隙": { type: "time", title: "時間摺疊・改寫因果" },
  "#時間沙漏": { type: "time", title: "逆轉沙漏・竊取光陰" },
  time_looped: { type: "time", title: "閉環回響・跨世並肩" },
  "#凡人本心": { type: "crown", title: "凡人本心・堅守自我" },
  "#雙重宿命": { type: "star", title: "雙重宿命・萬象共鳴" }
};

export function randomInt(min, max, rng = Math.random) {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function uniquePush(arr, item) {
  if (!arr.includes(item)) arr.push(item);
  return arr;
}

export function createDefaultMeta() {
  return {
    nickname: "無名意識",
    equippedTitleId: "",
    totalRuns: 0,
    immortalRuns: 0,
    maxAgeReached: 0,
    unlockedTitles: [],
    unlockedEndings: [],
    unlockedDestinies: [],
    selectedDestinyId: "",
    lastRunCards: [],
    lastRunTags: [],
    lastEndingId: "",
    lastEndingName: "",
    cardHistory: {},
    imprints: [],
    npcMemory: {},
    deathTypes: [],
    counters: {
      dreamAuctionBids: 0,
      mysteryPotionsDrunk: 0
    },
    archive: [],
    pastLivesArchive: [],
    tutorialCompleted: false,
    cloudLastSyncedAt: 0
  };
}

export function normalizeMeta(raw) {
  const d = createDefaultMeta();
  if (!raw || typeof raw !== "object") return d;
  const counters = raw.counters && typeof raw.counters === "object" ? raw.counters : {};
  const cardHistory = {};
  if (raw.cardHistory && typeof raw.cardHistory === "object") {
    Object.entries(raw.cardHistory).forEach(([k, v]) => {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) cardHistory[k] = Math.floor(n);
    });
  }
  const archive = toArray(raw.archive)
    .filter((entry) => entry && typeof entry === "object")
    .slice(0, 30);
  const pastLivesArchive = toArray(raw.pastLivesArchive)
    .filter((entry) => entry && typeof entry === "object")
    .slice(0, 20);
  const unlockedDestinies = [
    ...new Set(toArray(raw.unlockedDestinies).map(String).filter((id) => Boolean(DESTINIES_BY_ID[id])))
  ];
  const rawSel = String(raw.selectedDestinyId || "");
  const selectedDestinyId = rawSel && unlockedDestinies.includes(rawSel) ? rawSel : "";
  const totalRuns = Math.max(0, Number(raw.totalRuns) || 0);

  return {
    nickname: String(raw.nickname || d.nickname).trim().slice(0, 18) || d.nickname,
    equippedTitleId: String(raw.equippedTitleId || ""),
    totalRuns,
    immortalRuns: Math.max(0, Number(raw.immortalRuns) || 0),
    maxAgeReached: Math.max(0, Number(raw.maxAgeReached) || 0),
    unlockedTitles: [...new Set(toArray(raw.unlockedTitles).map(String))],
    unlockedEndings: [...new Set(toArray(raw.unlockedEndings).map(String))],
    unlockedDestinies,
    selectedDestinyId,
    lastRunCards: [...new Set(toArray(raw.lastRunCards).map(String))],
    lastRunTags: [...new Set(toArray(raw.lastRunTags).map(String))],
    lastEndingId: String(raw.lastEndingId || ""),
    lastEndingName: String(raw.lastEndingName || ""),
    cardHistory,
    imprints: [...new Set(toArray(raw.imprints).map(String))],
    npcMemory: raw.npcMemory && typeof raw.npcMemory === "object" ? { ...raw.npcMemory } : {},
    deathTypes: [...new Set(toArray(raw.deathTypes).map(String))],
    counters: {
      dreamAuctionBids: Math.max(0, Number(counters.dreamAuctionBids) || 0),
      mysteryPotionsDrunk: Math.max(0, Number(counters.mysteryPotionsDrunk) || 0)
    },
    archive,
    pastLivesArchive,
    tutorialCompleted: Boolean(raw.tutorialCompleted) || totalRuns > 0,
    cloudLastSyncedAt: Math.max(0, Number(raw.cloudLastSyncedAt) || 0)
  };
}

export function createIdleRun() {
  return createIdleRunSnapshot();
}

export function countAwakenedDestinies(tags) {
  const arr = Array.isArray(tags) ? tags : [];
  return DESTINY_IDENTITY_SLOTS.filter((slot) => slot.tags.some((t) => arr.includes(t))).length;
}

export function computeTravelerIdentity(run) {
  if (!run || typeof run !== "object") return "無名凡人";
  if (run.originId && run.originId !== "mortal_blank") {
    const dObj = DESTINIES_BY_ID[run.originId];
    return dObj ? dObj.name : (run.originName || "無名凡人");
  }
  const tags = Array.isArray(run.tags) ? run.tags : [];
  if (tags.includes("#雙重宿命")) return "雙重宿命覺醒者";
  const matched = DESTINY_IDENTITY_SLOTS.filter((slot) => slot.tags.some((t) => tags.includes(t))).map((s) => s.label);
  if (matched.length === 2) return `雙重覺醒 · ${matched[0]}×${matched[1]}`;
  if (matched.length >= 3) return `多重視命覺醒（${matched.length}重）`;
  if (matched.length === 1) return `${matched[0]}（後天覺醒）`;
  if (tags.includes("#凡人本心")) return "凡人本心・無名者";
  return "無名凡人";
}

export function syncTravelerIdentity(run) {
  if (!run || typeof run !== "object" || !run.active && run.status === "idle") return run ? run.originName : "";
  if (run.originId === "mortal_blank" || !run.originName) {
    run.originName = computeTravelerIdentity(run);
  }
  return run.originName;
}

export function normalizeRun(raw) {
  const base = createIdleRunSnapshot();
  if (!raw || typeof raw !== "object") return base;
  const stats = raw.stats && typeof raw.stats === "object" ? raw.stats : {};
  const delayedQueue = toArray(raw.delayedQueue)
    .filter((q) => q && typeof q === "object" && q.cardId)
    .map((q) => ({
      cardId: String(q.cardId),
      dueStep: Number(q.dueStep) || 1,
      priority: Number(q.priority) || 100
    }));
  const log = toArray(raw.log)
    .filter((l) => l && typeof l === "object")
    .slice(-60);
  const npcRelations = {};
  if (raw.npcRelations && typeof raw.npcRelations === "object") {
    Object.entries(raw.npcRelations).forEach(([k, v]) => {
      if (v && typeof v === "object") {
        npcRelations[k] = {
          met: Math.max(0, Number(v.met) || 0),
          stance: String(v.stance || "wary"),
          lastEvent: String(v.lastEvent || ""),
          lastCardTitle: String(v.lastCardTitle || ""),
          lastStep: Math.max(0, Number(v.lastStep) || 0)
        };
      }
    });
  }

  let pendingFateFlip = null;
  if (raw.pendingFateFlip && typeof raw.pendingFateFlip === "object" && raw.pendingFateFlip.cardId) {
    const pf = raw.pendingFateFlip;
    const deck = toArray(pf.deck).map(String);
    if (deck.length === 3) {
      pendingFateFlip = {
        cardId: String(pf.cardId),
        nodeId: String(pf.nodeId || "start"),
        choiceId: String(pf.choiceId || ""),
        title: String(pf.title || "命運翻牌・賭命時刻"),
        subtitle: String(pf.subtitle || ""),
        deck,
        peekedIndex: Number.isInteger(Number(pf.peekedIndex)) ? Number(pf.peekedIndex) : -1,
        pickedIndex: Number.isInteger(Number(pf.pickedIndex)) ? Number(pf.pickedIndex) : -1,
        rerolled: Boolean(pf.rerolled),
        trumpTriggered: pf.trumpTriggered && typeof pf.trumpTriggered === "object" ? { ...pf.trumpTriggered } : null
      };
    }
  }

  const normalized = {
    active: Boolean(raw.active),
    status: String(raw.status || (raw.active ? "playing" : "idle")),
    originId: String(raw.originId || ""),
    originName: String(raw.originName || ""),
    step: Math.max(0, Number(raw.step) || 0),
    age: Math.max(0, Number(raw.age) || 0),
    maxAge: Math.max(0, Number(raw.maxAge) || 0),
    isImmortal: Boolean(raw.isImmortal),
    immortalSource: String(raw.immortalSource || ""),
    stats: {
      consciousness: clamp(Number(stats.consciousness) || 0, 0, 100),
      power: clamp(Number(stats.power) || 0, 0, 100),
      karma: clamp(Number(stats.karma) || 0, -100, 100),
      threat: clamp(Number(stats.threat) || 0, 0, 100)
    },
    tags: [...new Set(toArray(raw.tags).map(String))],
    seenCards: [...new Set(toArray(raw.seenCards).map(String))],
    delayedQueue,
    currentCardId: String(raw.currentCardId || ""),
    currentNodeId: String(raw.currentNodeId || "start"),
    pendingOutcome: raw.pendingOutcome && typeof raw.pendingOutcome === "object" ? raw.pendingOutcome : null,
    pendingFateFlip,
    pendingEnding: raw.pendingEnding && typeof raw.pendingEnding === "object" ? { ...raw.pendingEnding } : null,
    currentStepChoices: toArray(raw.currentStepChoices).map(String),
    lastEndingAnalysis: raw.lastEndingAnalysis && typeof raw.lastEndingAnalysis === "object" ? raw.lastEndingAnalysis : null,
    lastDrawWasAmbush: Boolean(raw.lastDrawWasAmbush),
    causalCardsTriggered: Math.max(0, Number(raw.causalCardsTriggered) || 0),
    ageReversedTotal: Math.max(0, Number(raw.ageReversedTotal) || 0),
    immortalSteps: Math.max(0, Number(raw.immortalSteps) || 0),
    npcRelations,
    flags: raw.flags && typeof raw.flags === "object" ? { ...raw.flags } : {},
    log,
    endingId: String(raw.endingId || "")
  };
  if (normalized.active || normalized.status === "ended") {
    syncTravelerIdentity(normalized);
  }
  return normalized;
}

export function getCurrentAct(run) {
  if (!run || !run.active) {
    return { act: 1, key: "act1", label: "第一幕・探索發育", shortLabel: "第一幕" };
  }
  if (run.isImmortal) {
    if ((Number(run.immortalSteps) || 0) <= 4) {
      return { act: 3, key: "immortal_warmup", label: "永生紀元・百年見證", shortLabel: "永生見證" };
    }
    return { act: 3, key: "immortal_climax", label: "永生紀元・終局決戰", shortLabel: "永生終局" };
  }
  const step = Number(run.step) || 1;
  if (step <= 5) {
    return { act: 1, key: "act1", label: "第一幕・探索發育", shortLabel: "第一幕" };
  }
  if (step <= 12) {
    return { act: 2, key: "act2", label: "第二幕・命運風暴", shortLabel: "第二幕" };
  }
  return { act: 3, key: "act3", label: "第三幕・終局收束", shortLabel: "第三幕" };
}

export function isCardBlockedByAct(card, run, fromQueue = false) {
  if (!card || !run) return false;
  if (card.pool === "SPECIAL") return false;
  const step = Number(run.step) || 1;
  const immSteps = Number(run.immortalSteps) || 0;

  if (run.isImmortal) {
    if (immSteps <= 4 && IMMORTAL_WARMUP_LOCKED.has(card.id)) return true;
    if (immSteps <= 2 && card.id === "C107") return true;
    return false;
  }

  // 第一幕（第 1–5 段）：嚴禁立即永生、即死級 Boss 戰與 G/H 池（除前世殘夢 C112）
  if (step <= 5) {
    if (ACT1_FORBIDDEN_IMMORTAL.has(card.id)) return true;
    if (ACT1_FORBIDDEN_HIGH_STAKES.has(card.id)) return true;
    if (card.pool === "G") return true;
    if (card.pool === "H" && card.id !== "C112") return true;
    return false;
  }

  // 第二幕（第 6–11 段）：收束終局卡暫鎖（延遲因果卡由 step >= 11 起解鎖）
  if (step <= 11 && ACT3_CLIMAX_CARDS.has(card.id)) {
    if (fromQueue && step >= 11) return false;
    return true;
  }

  return false;
}

export function detectChoiceTrump(choice) {
  const req = (choice && choice.requires && typeof choice.requires === "object")
    ? choice.requires
    : (choice && choice._mutWhen && typeof choice._mutWhen === "object" ? choice._mutWhen : null);
  if (!req) return null;
  const candidates = [];
  if (Array.isArray(req.allTags)) candidates.push(...req.allTags);
  if (Array.isArray(req.anyTags)) candidates.push(...req.anyTags);
  if (Array.isArray(req.allImprints)) candidates.push(...req.allImprints);
  if (Array.isArray(req.anyImprints)) candidates.push(...req.anyImprints);
  if (candidates.length === 0) return null;

  for (const key of candidates) {
    if (TRUMP_MAP[key]) {
      return { ...TRUMP_MAP[key], source: String(key) };
    }
  }
  return {
    type: "crown",
    title: "底牌呼應・局勢逆轉",
    source: String(candidates[0])
  };
}

export function determineVisualTheme(run) {
  if (!run || !run.active) return "mortal";
  if (run.stats.threat >= 75 || run.stats.consciousness <= 20) return "danger";
  if (run.isImmortal) return "immortal";
  if (run.tags.includes("#惡魔契約") || run.stats.karma <= -45) return "demon";
  return "mortal";
}

export function checkCondition(cond, run, meta) {
  if (!cond || typeof cond !== "object") return true;
  const tags = run.tags || [];
  const imprints = meta.imprints || [];
  const titles = meta.unlockedTitles || [];
  const endings = meta.unlockedEndings || [];
  const flags = run.flags || {};
  const stats = run.stats || {};

  if (cond.immortalOnly && !run.isImmortal) return false;
  if (cond.mortalOnly && run.isImmortal) return false;
  if (typeof cond.minStep === "number" && run.step < cond.minStep) return false;
  if (typeof cond.maxStep === "number" && run.step > cond.maxStep) return false;
  if (typeof cond.minAge === "number" && run.age < cond.minAge) return false;
  if (typeof cond.maxAge === "number" && run.age > cond.maxAge) return false;
  if (typeof cond.maxRemainingYears === "number") {
    if (run.isImmortal) return false;
    if (run.maxAge - run.age > cond.maxRemainingYears) return false;
  }
  if (Array.isArray(cond.originIds) && !cond.originIds.includes(run.originId)) return false;
  if (Array.isArray(cond.notOriginIds) && cond.notOriginIds.includes(run.originId)) return false;
  if (typeof cond.minDestinyTags === "number" || typeof cond.maxDestinyTags === "number") {
    const dCount = countAwakenedDestinies(tags);
    if (typeof cond.minDestinyTags === "number" && dCount < cond.minDestinyTags) return false;
    if (typeof cond.maxDestinyTags === "number" && dCount > cond.maxDestinyTags) return false;
  }
  if (Array.isArray(cond.allTags) && !cond.allTags.every((t) => tags.includes(t))) return false;
  if (Array.isArray(cond.anyTags) && !cond.anyTags.some((t) => tags.includes(t))) return false;
  if (Array.isArray(cond.notTags) && cond.notTags.some((t) => tags.includes(t))) return false;
  if (Array.isArray(cond.allImprints) && !cond.allImprints.every((m) => imprints.includes(m))) return false;
  if (Array.isArray(cond.anyImprints) && !cond.anyImprints.some((m) => imprints.includes(m))) return false;
  if (Array.isArray(cond.notImprints) && cond.notImprints.some((m) => imprints.includes(m))) return false;
  if (Array.isArray(cond.anyTitles) && !cond.anyTitles.some((t) => titles.includes(t))) return false;
  if (Array.isArray(cond.allTitles) && !cond.allTitles.every((t) => titles.includes(t))) return false;
  if (typeof cond.minRuns === "number" && (meta.totalRuns || 0) < cond.minRuns) return false;
  if (typeof cond.minEndings === "number" && endings.length < cond.minEndings) return false;
  if (cond.hasLastRunTags && (!Array.isArray(meta.lastRunTags) || meta.lastRunTags.length === 0)) return false;

  if (cond.requireFlag) {
    const reqs = Array.isArray(cond.requireFlag) ? cond.requireFlag : [cond.requireFlag];
    if (!reqs.every((f) => Boolean(flags[f]))) return false;
  }
  if (cond.notFlag) {
    const nreqs = Array.isArray(cond.notFlag) ? cond.notFlag : [cond.notFlag];
    if (nreqs.some((f) => Boolean(flags[f]))) return false;
  }
  if (cond.minStats && typeof cond.minStats === "object") {
    for (const [k, v] of Object.entries(cond.minStats)) {
      if ((Number(stats[k]) || 0) < v) return false;
    }
  }
  if (cond.maxStats && typeof cond.maxStats === "object") {
    for (const [k, v] of Object.entries(cond.maxStats)) {
      if ((Number(stats[k]) || 0) > v) return false;
    }
  }
  return true;
}

export function interpolateText(text, run, meta) {
  if (!text) return "";
  return String(text)
    .replace(/\{age\}/g, String(run.age || 0))
    .replace(/\{maxAge\}/g, run.isImmortal ? "無窮" : String(run.maxAge || 0))
    .replace(/\{nickname\}/g, meta.nickname || "旅人")
    .replace(/\{lastEndingName\}/g, meta.lastEndingName || "上一場未竟之夢")
    .replace(/\{totalRuns\}/g, String((meta.totalRuns || 0) + 1));
}

function buildNpcReunion(card, run) {
  const npcId = card && CORE_NPC_CARD_MAP[card.id];
  if (!npcId || !run || !run.npcRelations) return null;
  const rel = run.npcRelations[npcId];
  if (!rel || (Number(rel.met) || 0) < 1) return null;
  // 同一段剛互動完唔好即刻於結果畫面誤顯「第 2 次重逢」
  if (Number(rel.lastStep) > 0 && Number(rel.lastStep) === Number(run.step)) return null;
  const info = CORE_NPC_INFO[npcId];
  if (!info) return null;

  const stance = info.lines[rel.stance] ? rel.stance : "wary";
  const count = (Number(rel.met) || 0) + 1;
  const lastCard = rel.lastCardTitle || "早前嘅岔路";
  const lastEvent = rel.lastEvent || "留低過一段未完對話";
  const line = info.lines[stance]
    .replace(/\{lastCard\}/g, lastCard)
    .replace(/\{lastEvent\}/g, lastEvent)
    .replace(/\{count\}/g, String(count));

  return {
    npcId,
    npcName: info.name,
    count,
    stance,
    stanceLabel: STANCE_LABELS[stance] || "戒備",
    lastEvent,
    lastCardTitle: lastCard,
    line
  };
}

function computeNpcUpdate(npcId, fx, ctx) {
  const added = ctx.addedTags || [];
  const addedImp = ctx.addedImprints || [];
  const threatDelta = Number(fx.threat) || 0;
  const karmaDelta = Number(fx.karma) || 0;

  if (npcId === "demon") {
    if (ctx.clearedDemonContract || addedImp.includes("killed_demon") || addedImp.includes("cheated_demon")) {
      return { stance: "hostile", lastEvent: "同深淵正面交鋒" };
    }
    if (added.includes("#惡魔契約") || fx.setImmortal) {
      return { stance: "indebted", lastEvent: "立下深淵約定" };
    }
    if (added.includes("#深淵內線") || threatDelta <= -5) {
      return { stance: "friendly", lastEvent: "傾成一筆好交易" };
    }
    if (threatDelta >= 10) {
      return { stance: "hostile", lastEvent: "硬頂住深淵威壓" };
    }
    return { stance: "wary", lastEvent: "試探過彼此底牌" };
  }

  if (npcId === "bard") {
    if (threatDelta >= 8 || karmaDelta <= -10) {
      return { stance: "hostile", lastEvent: "冷眼斬斷佢段預言" };
    }
    if (added.includes("#預知之眼") || added.includes("#自由意志") || karmaDelta >= 5) {
      return { stance: "friendly", lastEvent: "坐低聽完一曲真言" };
    }
    return { stance: "wary", lastEvent: "暗中留咗個心眼" };
  }

  if (npcId === "assassin") {
    if (addedImp.includes("betrayed_shadow") || added.includes("#被通緝") || threatDelta >= 10) {
      return { stance: "hostile", lastEvent: "同暗影公會反面" };
    }
    if (added.includes("#影之盟友") || threatDelta <= -6) {
      return { stance: "friendly", lastEvent: "喺暗巷互相幫咗一把" };
    }
    if (added.includes("#假國王替死鬼")) {
      return { stance: "indebted", lastEvent: "留低過一個秘密交易" };
    }
    return { stance: "wary", lastEvent: "喺雨夜擦身而過" };
  }

  if (npcId === "godslayer") {
    if (addedImp.includes("killed_by_godslayer") || threatDelta >= 12) {
      return { stance: "hostile", lastEvent: "同白銀長矛正面對峙" };
    }
    if (karmaDelta >= 10 || threatDelta <= -6) {
      return { stance: "friendly", lastEvent: "令獵團動搖過殺意" };
    }
    if (Number(fx.power) < 0) {
      return { stance: "indebted", lastEvent: "繳出過力量換和平" };
    }
    return { stance: "wary", lastEvent: "喺暗處互相盯梢" };
  }

  return { stance: "wary", lastEvent: "有過一面之緣" };
}

export function resolveCardView(card, run, meta) {
  if (!card) return null;
  const view = {
    id: card.id,
    pool: card.pool,
    era: card.era || "both",
    category: card.category || "奇幻事件",
    icon: card.icon || "",
    title: card.title,
    isCausal: Boolean(card.isCausal),
    mutationNote: "",
    npcReunion: null,
    nodes: {}
  };

  // 深拷貝 nodes
  Object.entries(card.nodes || {}).forEach(([nid, node]) => {
    view.nodes[nid] = {
      text: node.text || "",
      choices: Array.isArray(node.choices) ? node.choices.map((c) => ({ ...c })) : []
    };
  });

  // 套用同卡異變（前世印記／標籤）
  if (Array.isArray(card.mutations)) {
    card.mutations.forEach((mut) => {
      if (!checkCondition(mut.when, run, meta)) return;
      if (mut.title) view.title = mut.title;
      if (mut.badge) {
        view.mutationNote = view.mutationNote ? `${view.mutationNote} · ${mut.badge}` : mut.badge;
      }
      const targetNodeId = mut.nodeId || "start";
      if (!view.nodes[targetNodeId]) {
        view.nodes[targetNodeId] = { text: "", choices: [] };
      }
      const target = view.nodes[targetNodeId];
      if (mut.text) target.text = mut.text;
      if (mut.appendText) target.text = `${target.text}\n\n${mut.appendText}`;
      if (Array.isArray(mut.removeChoiceIds)) {
        target.choices = target.choices.filter((c) => !mut.removeChoiceIds.includes(c.id));
      }
      if (Array.isArray(mut.replaceChoices)) {
        target.choices = mut.replaceChoices.map((c) => ({ ...c, _mutWhen: mut.when }));
      }
      if (Array.isArray(mut.addChoices)) {
        mut.addChoices.forEach((c) => target.choices.push({ ...c, _mutWhen: mut.when }));
      }
      if (mut.extraNodes && typeof mut.extraNodes === "object") {
        Object.entries(mut.extraNodes).forEach(([enid, enode]) => {
          view.nodes[enid] = {
            text: enode.text || "",
            choices: Array.isArray(enode.choices) ? enode.choices.map((c) => ({ ...c })) : []
          };
        });
      }
    });
  }

  // 四位核心 NPC 同世反覆重逢對白
  const reunion = buildNpcReunion(card, run);
  if (reunion && view.nodes.start) {
    view.npcReunion = reunion;
    view.nodes.start.text = `${reunion.line}\n\n${view.nodes.start.text}`;
  }

  // 插值與過濾選項鎖 + 亮底牌標記
  Object.values(view.nodes).forEach((node) => {
    node.text = interpolateText(node.text, run, meta);
    const filtered = [];
    node.choices.forEach((c) => {
      const ok = checkCondition(c.requires, run, meta);
      if (ok) {
        const trump = detectChoiceTrump(c);
        const isUnlockedHidden = Boolean((c.requires || c._mutWhen) && (c.hiddenWhenLocked || c.isHiddenUnlock || trump));
        filtered.push({
          ...c,
          label: interpolateText(c.label, run, meta),
          isUnlockedHidden,
          isTrumpCard: Boolean(trump),
          trumpMeta: trump
        });
      } else if (!c.hiddenWhenLocked && c.requires) {
        filtered.push({
          ...c,
          label: interpolateText(c.label, run, meta),
          locked: true
        });
      }
    });
    node.choices = filtered;
  });

  return view;
}

export function startNewRun(originId, meta, cardsAll, cardsById, rng = Math.random) {
  let resolvedId = originId || "mortal_blank";
  if (resolvedId === "selected") {
    const sel = meta && meta.selectedDestinyId;
    const unlocked = meta && Array.isArray(meta.unlockedDestinies) ? meta.unlockedDestinies : [];
    resolvedId = sel && unlocked.includes(sel) && DESTINIES_BY_ID[sel] ? sel : "mortal_blank";
  }

  const chosenOrigin =
    resolvedId !== "mortal_blank" && DESTINIES_BY_ID[resolvedId]
      ? DESTINIES_BY_ID[resolvedId]
      : MORTAL_BLANK_ORIGIN;

  const isBlank = chosenOrigin.id === "mortal_blank";
  const run = createIdleRun();
  run.active = true;
  run.status = "playing";
  run.originId = chosenOrigin.id;
  run.originName = chosenOrigin.name;
  run.step = 1;
  run.age = randomInt(chosenOrigin.ageRange[0], chosenOrigin.ageRange[1], rng);
  run.maxAge = randomInt(chosenOrigin.maxAgeRange[0], chosenOrigin.maxAgeRange[1], rng);
  run.isImmortal = false;
  run.immortalSteps = 0;
  run.npcRelations = {};
  run.currentStepChoices = [];
  run.pendingEnding = null;
  run.lastEndingAnalysis = null;
  run.stats = { ...chosenOrigin.stats };
  run.tags = [...chosenOrigin.tags];
  run.flags = chosenOrigin.flags ? { ...chosenOrigin.flags } : {};
  run.log = [
    {
      step: 0,
      age: run.age,
      title: isBlank ? `迷霧甦醒：${chosenOrigin.name}` : `前世宿命轉生：${chosenOrigin.name}`,
      summary: chosenOrigin.summary
    }
  ];

  // 前世印記 12：前世被惡魔收債拖入深淵 → 開局前 3 步必觸發 C112
  if (meta.imprints && meta.imprints.includes("demon_debt_claimed")) {
    run.delayedQueue.push({
      cardId: "C112",
      dueStep: randomInt(1, 3, rng),
      priority: 220
    });
  }

  drawNextCard(run, meta, cardsAll, cardsById, rng);
  return run;
}

export function drawNextCard(run, meta, cardsAll, cardsById, rng = Math.random) {
  const prevVis = run.currentCardId ? (CARD_VISUALS[run.currentCardId] || null) : null;

  // 1. 先檢查待觸發延遲因果卡（同時受三幕節奏門檻保護）
  const eligibleQueue = run.delayedQueue
    .filter((q) => {
      if (q.dueStep > run.step) return false;
      if (run.seenCards.includes(q.cardId)) return false;
      const card = cardsById[q.cardId];
      if (!card) return false;
      if (card.era === "immortal" && !run.isImmortal) return false;
      if (card.era === "mortal" && run.isImmortal) return false;
      if (isCardBlockedByAct(card, run, true)) return false;
      return true;
    })
    .sort((a, b) => (b.priority || 100) - (a.priority || 100));

  let picked = null;
  if (eligibleQueue.length > 0) {
    const chosenEntry = eligibleQueue[0];
    picked = cardsById[chosenEntry.cardId];
    run.delayedQueue = run.delayedQueue.filter((q) => q.cardId !== chosenEntry.cardId);
  } else {
    // 2. 從全卡池按三幕節奏、啟蒙保底、防重複權重與時期條件抽選
    const lastRunSet = new Set(meta.lastRunCards || []);
    const history = meta.cardHistory || {};
    const immSteps = Number(run.immortalSteps) || 0;
    const seenEnlightenment = run.seenCards.filter((id) => ENLIGHTENMENT_CARDS.has(id)).length;
    const destinyTagCount = DESTINY_TAG_IDS.filter((t) => run.tags.includes(t)).length;

    const requireEnlightenment =
      !run.isImmortal &&
      run.step <= 4 &&
      ((run.step >= 2 && seenEnlightenment === 0) ||
        (run.step === 4 && seenEnlightenment < 2 && destinyTagCount === 0));

    const buildCandidates = (onlyEnlightenment) => {
      const list = [];
      cardsAll.forEach((card) => {
        if (run.seenCards.includes(card.id)) return;
        if (onlyEnlightenment && !ENLIGHTENMENT_CARDS.has(card.id)) return;
        if ((card.weight ?? 1) <= 0) return;
        if (card.era === "immortal" && !run.isImmortal) return;
        if (card.era === "mortal" && run.isImmortal) return;
        if (isCardBlockedByAct(card, run, false)) return;
        if (!checkCondition(card.requires, run, meta)) return;

        let w = card.weight ?? 10;

        if (run.isImmortal) {
          if (immSteps <= 4) {
            if (IMMORTAL_WARMUP_BOOST.has(card.id)) w *= 4.6;
            if (card.era === "immortal") w *= 3.8;
            if (card.pool === "A") w *= 0.35;
          } else {
            if (card.id === "C106") w *= 5.2;
            if (card.era === "immortal") w *= 4.6;
            if (card.pool === "H") w *= 3.6;
            if (card.pool === "A") w *= 0.25;
          }
        } else {
          if (run.step <= 5) {
            if (ACT1_EXPLORE_BOOST.has(card.id)) w *= 1.85;
            if (card.pool === "A") w *= 1.45;
            if (run.step <= 4 && seenEnlightenment < 2 && ENLIGHTENMENT_CARDS.has(card.id)) {
              w *= 2.2;
            }
          } else if (run.step <= 12) {
            if (card.isCausal) w *= 2.4;
            if (ACT1_FORBIDDEN_IMMORTAL.has(card.id)) w *= 1.55;
          } else {
            if (card.isCausal) w *= 2.2;
            if (ACT3_CLIMAX_CARDS.has(card.id)) w *= 3.4;
          }
        }

        // 樹大招風 & 極端業力針對加權
        if ((Number(run.stats.power) || 0) >= 85 && TALL_POPPY_CARDS.has(card.id)) {
          w *= 2.2;
        }
        if ((Number(run.stats.karma) || 0) >= 60 && DARK_HUNTER_CARDS.has(card.id)) {
          w *= 2.1;
        } else if ((Number(run.stats.karma) || 0) <= -55 && LIGHT_HUNTER_CARDS.has(card.id)) {
          w *= 2.1;
        }

        // 前世宿命雙刃劍傾向加權
        if (run.originId === "forbidden_apprentice" && ["C010", "C050", "C076", "C085", "C088", "C103"].includes(card.id)) {
          w *= 1.75;
        } else if (run.originId === "abyss_gambler" && ["C061", "C069", "C094"].includes(card.id)) {
          w *= 1.65;
        } else if (run.originId === "exiled_throne" && ["C016", "C024", "C029", "C092"].includes(card.id)) {
          w *= 1.45;
        }

        // 動態加權
        if (Array.isArray(card.boostWhen)) {
          card.boostWhen.forEach((bw) => {
            if (checkCondition(bw.when, run, meta)) {
              w *= Number(bw.mult) || 1.8;
            }
          });
        }

        // 跨局極低重複權重機制
        if (lastRunSet.has(card.id)) {
          w *= 0.15;
        }
        const seenTotal = Number(history[card.id]) || 0;
        if (seenTotal === 0) {
          w *= 1.35;
        } else {
          w *= 1 / (1 + seenTotal * 0.65);
        }

        // 防相鄰撞場景／撞立繪（確保每步都有新奇遇視覺）
        const candVis = CARD_VISUALS[card.id] || null;
        if (prevVis && candVis) {
          if (prevVis.scene && candVis.scene && candVis.scene === prevVis.scene) {
            w *= 0.15;
          }
          if (prevVis.entity && candVis.entity && candVis.entity === prevVis.entity) {
            w *= 0.12;
          }
        }

        if (w > 0.01) {
          list.push({ card, w });
        }
      });
      return list;
    };

    let candidates = requireEnlightenment ? buildCandidates(true) : [];
    if (candidates.length === 0) {
      candidates = buildCandidates(false);
    }

    if (candidates.length === 0) {
      const actFallback = cardsAll.filter(
        (c) =>
          !run.seenCards.includes(c.id) &&
          (c.weight ?? 1) > 0 &&
          (c.era !== "immortal" || run.isImmortal) &&
          (c.era !== "mortal" || !run.isImmortal) &&
          !isCardBlockedByAct(c, run, false)
      );
      const anyFallback =
        actFallback.length > 0
          ? actFallback
          : cardsAll.filter(
              (c) =>
                !run.seenCards.includes(c.id) &&
                (c.weight ?? 1) > 0 &&
                (c.era !== "immortal" || run.isImmortal) &&
                (c.era !== "mortal" || !run.isImmortal)
            );
      if (anyFallback.length > 0) {
        picked = anyFallback[Math.floor(rng() * anyFallback.length)];
      } else {
        run.seenCards = [];
        picked = cardsById.C115 || cardsAll[0];
      }
    } else {
      const totalWeight = candidates.reduce((acc, item) => acc + item.w, 0);
      let roll = rng() * totalWeight;
      for (const item of candidates) {
        roll -= item.w;
        if (roll <= 0) {
          picked = item.card;
          break;
        }
      }
      if (!picked) picked = candidates[candidates.length - 1].card;
    }
  }

  run.currentCardId = picked.id;
  run.currentNodeId = "start";
  run.pendingOutcome = null;
  uniquePush(run.seenCards, picked.id);
  meta.cardHistory[picked.id] = (Number(meta.cardHistory[picked.id]) || 0) + 1;
  if (picked.isCausal) {
    run.causalCardsTriggered = (Number(run.causalCardsTriggered) || 0) + 1;
  }
  return picked;
}

export function computeCheckChance(check, run, meta) {
  let chance = Number(check.baseChance ?? 0.5);
  if (check.stat) {
    const val = Number(run.stats[check.stat]) || 0;
    const scale = Number(check.scale ?? 0.004);
    chance += (val - 50) * scale;
  }
  // 第一幕前期溫和保護，避免白紙凡人因數值較低頻頻挫敗
  if (!run.isImmortal && (Number(run.step) || 1) <= 5) {
    chance += run.originId === "mortal_blank" ? 0.12 : 0.08;
  }
  if (Array.isArray(run.tags)) {
    if (run.tags.includes("#凡人本心") && check.stat === "consciousness") chance += 0.15;
    if (run.tags.includes("#雙重宿命")) chance += 0.10;
  }
  if (Array.isArray(check.bonuses)) {
    check.bonuses.forEach((b) => {
      if (checkCondition(b.when, run, meta)) {
        chance += Number(b.add) || 0;
      }
    });
  }
  return clamp(chance, Number(check.min ?? 0.08), Number(check.max ?? 0.96));
}

export function chooseOption(run, meta, choiceId, cardsById, rng = Math.random) {
  const card = cardsById[run.currentCardId];
  if (!card) return { kind: "error", reason: "NO_CARD" };
  const view = resolveCardView(card, run, meta);
  const node = view.nodes[run.currentNodeId] || view.nodes.start;
  if (!node) return { kind: "error", reason: "NO_NODE" };
  const choice = node.choices.find((c) => c.id === choiceId && !c.locked);
  if (!choice) return { kind: "error", reason: "INVALID_CHOICE" };
  const trumpTriggered = choice.isTrumpCard ? choice.trumpMeta : null;
  if (!Array.isArray(run.currentStepChoices)) run.currentStepChoices = [];
  if (choice.label) {
    run.currentStepChoices.push(choice.label);
  }

  // 嵌套子節點跳轉
  if (choice.next) {
    if (!view.nodes[choice.next]) return { kind: "error", reason: "MISSING_NEXT_NODE" };
    run.currentNodeId = choice.next;
    return {
      kind: "branch",
      nextNodeId: choice.next,
      sound: choice.sound || "branch",
      trumpTriggered
    };
  }

  // 命運翻牌（3 選 1 賭命時刻）
  if (choice.fateFlip && choice.fateFlip.outcomes) {
    const deck = shuffleDeck(["great", "mid", "peril"], rng);
    run.pendingFateFlip = {
      cardId: card.id,
      nodeId: run.currentNodeId,
      choiceId: choice.id,
      title: choice.fateFlip.title || "命運翻牌・賭命時刻",
      subtitle: choice.fateFlip.subtitle || "三張命運牌藏住截然不同嘅結局——憑直覺翻開一張。",
      deck,
      peekedIndex: -1,
      pickedIndex: -1,
      rerolled: false,
      trumpTriggered: trumpTriggered || null
    };
    return {
      kind: "fate_flip",
      fateFlip: run.pendingFateFlip,
      sound: "branch",
      trumpTriggered
    };
  }

  // 概率判定分支
  if (choice.outcomeCheck) {
    const chance = computeCheckChance(choice.outcomeCheck, run, meta);
    const passed = rng() <= chance;
    const chosenOutcome = passed ? choice.outcomeCheck.success : choice.outcomeCheck.fail;
    const res = applyOutcome(run, meta, chosenOutcome, view, rng, { trumpTriggered });
    return {
      kind: "outcome",
      passed,
      chance: Math.round(chance * 100),
      ...res
    };
  }

  // 直接結果
  if (choice.outcome) {
    const res = applyOutcome(run, meta, choice.outcome, view, rng, { trumpTriggered });
    return {
      kind: "outcome",
      ...res
    };
  }

  return { kind: "error", reason: "EMPTY_CHOICE" };
}

export function evaluateTitles(run, meta, ctx = {}) {
  const newlyUnlocked = [];
  const grant = (tid) => {
    if (!TITLES_BY_ID[tid]) return;
    if (!meta.unlockedTitles.includes(tid)) {
      meta.unlockedTitles.push(tid);
      newlyUnlocked.push(TITLES_BY_ID[tid]);
    }
  };

  if (Array.isArray(ctx.explicitTitles)) {
    ctx.explicitTitles.forEach(grant);
  }
  if (ctx.clearedDemonContract) grant("T14");

  if (run.isImmortal) grant("T19");
  if (run.age >= 150 || meta.maxAgeReached >= 150) grant("T02");
  if (run.causalCardsTriggered >= 4) grant("T04");
  if (run.tags.includes("#影之盟友")) grant("T09");
  if (run.tags.includes("#白塔公敵")) grant("T10");
  if (run.tags.includes("#聖劍覺醒")) grant("T11");
  if (run.stats.power >= 90) grant("T12");
  if (run.ageReversedTotal >= 20) grant("T21");
  if (run.tags.includes("#龍鱗庇護")) grant("T23");
  if (run.tags.includes("#自然賜福")) grant("T24");
  if ((meta.counters.dreamAuctionBids || 0) >= 3) grant("T26");
  if ((meta.counters.mysteryPotionsDrunk || 0) >= 3) grant("T30");

  if (meta.totalRuns >= 1) grant("T01");
  if (meta.totalRuns >= 10) grant("T03");
  const dt = meta.deathTypes || [];
  if (["old_age", "killed", "debt", "collapse"].every((k) => dt.includes(k))) {
    grant("T05");
  }
  if (meta.unlockedEndings.length >= 20) grant("T06");

  const eid = ctx.endingId || run.endingId;
  if (eid === "E13") grant("T07");
  if (eid === "E04") grant("T08");
  if (eid === "E15") grant("T16");
  if (eid === "E14") grant("T17");
  if (eid === "E10") grant("T20");
  if (eid === "E17") grant("T22");
  if (eid === "E18") grant("T27");
  if (eid === "E16") grant("T28");

  return newlyUnlocked;
}

export function evaluateDestinies(run, meta, ctx = {}) {
  if (!meta.unlockedDestinies || !Array.isArray(meta.unlockedDestinies)) {
    meta.unlockedDestinies = [];
  }
  const newlyUnlocked = [];
  const grant = (did) => {
    if (!DESTINIES_BY_ID[did]) return;
    if (!meta.unlockedDestinies.includes(did)) {
      meta.unlockedDestinies.push(did);
      newlyUnlocked.push(DESTINIES_BY_ID[did]);
    }
  };

  const tags = run.tags || [];
  const eid = ctx.endingId || run.endingId || "";
  const titles = meta.unlockedTitles || [];
  const imprints = meta.imprints || [];

  if (tags.includes("#王權血脈") || ["E04", "E13"].includes(eid)) grant("exiled_throne");
  if (
    tags.includes("#自由意志") ||
    (((Number(run.step) || 0) >= 12 || Boolean(eid)) &&
      !["#影之盟友", "#王權血脈", "#星火先知", "#海盜盟約"].some((t) => tags.includes(t)))
  ) {
    grant("wasteland_wanderer");
  }
  if (tags.includes("#秘術感知")) grant("forbidden_apprentice");
  if (tags.includes("#命運賭徒") || titles.includes("T15") || imprints.includes("cheated_demon")) {
    grant("abyss_gambler");
  }
  if (tags.includes("#星辰火種")) grant("astral_phantom");
  if (tags.includes("#夢境織網") || tags.includes("#預知之眼")) grant("dream_weaver");

  return newlyUnlocked;
}

export function applyOutcome(run, meta, outcome, cardView, rng = Math.random, opts = {}) {
  const fx = outcome && outcome.effects && typeof outcome.effects === "object" ? outcome.effects : {};
  const statDeltas = {};
  const addedTags = [];
  const removedTags = [];
  const addedImprints = [];
  const notes = [];
  const hadDemonContract = run.tags.includes("#惡魔契約");
  const hasMortalHeart = run.tags.includes("#凡人本心");
  const isMindThreatCard = Boolean(
    cardView && (cardView.pool === "C" || cardView.pool === "F" || CORRUPTION_RESIST_CARDS.has(cardView.id))
  );
  let clearedDemonContract = false;
  let becameImmortal = false;
  let sound = outcome.sound || "choice";
  let trumpTriggered = opts && opts.trumpTriggered ? { ...opts.trumpTriggered } : null;

  // 1. 數值變化（#凡人本心 減半來自惡魔／古神嘅意識扣減）
  ["consciousness", "power", "karma", "threat"].forEach((k) => {
    let delta = Number(fx[k]) || 0;
    if (k === "consciousness" && delta < 0 && hasMortalHeart && isMindThreatCard) {
      delta = Math.ceil(delta / 2);
      notes.push("凡人本心護住心神，精神侵蝕大幅減輕");
    }
    if (delta !== 0) {
      const min = k === "karma" ? -100 : 0;
      const before = run.stats[k];
      const after = clamp(before + delta, min, 100);
      run.stats[k] = after;
      statDeltas[k] = after - before;
    }
  });

  // 2. 年歲自然推進（逆轉光陰時跳過自然老化，超出 16 歲下限嘅年份自動轉化為壽元上限加成）
  const prevAge = run.age;
  const prevMaxAge = run.maxAge;
  const isRewind = typeof fx.ageDelta === "number" && fx.ageDelta < 0;
  let naturalAgeGain = 0;
  if (!fx.skipNaturalAging && !isRewind) {
    naturalAgeGain = run.isImmortal ? randomInt(10, 30, rng) : randomInt(2, 4, rng);
    run.age += naturalAgeGain;
  }
  let overflowYears = 0;
  if (typeof fx.ageDelta === "number" && fx.ageDelta !== 0) {
    const rawAge = run.age + fx.ageDelta;
    const clampedAge = Math.max(16, rawAge);
    if (isRewind) {
      overflowYears = Math.max(0, 16 - rawAge);
      run.ageReversedTotal = (Number(run.ageReversedTotal) || 0) + Math.abs(fx.ageDelta);
    }
    run.age = clampedAge;
  }
  const baseMaxAgeDelta = typeof fx.maxAgeDelta === "number" ? fx.maxAgeDelta : 0;
  const totalMaxAgeDelta = baseMaxAgeDelta + (!run.isImmortal ? overflowYears : 0);
  let actualMaxAgeDelta = 0;
  if (totalMaxAgeDelta !== 0 && !run.isImmortal) {
    run.maxAge = Math.max(35, run.maxAge + totalMaxAgeDelta);
    actualMaxAgeDelta = run.maxAge - prevMaxAge;
    if (overflowYears > 0) {
      notes.push(`已觸及青春下限（16 歲），剩餘 ${overflowYears} 年逆轉光陰已自動轉化為壽元上限 +${overflowYears} 年`);
    }
    if (baseMaxAgeDelta !== 0) {
      notes.push(baseMaxAgeDelta > 0 ? `壽元上限 +${baseMaxAgeDelta} 年` : `壽元上限 ${baseMaxAgeDelta} 年`);
    }
  }
  const ageDeltaTotal = run.age - prevAge;

  // 3. 永生轉換 / 回歸凡人
  if (fx.setImmortal && !run.isImmortal) {
    run.isImmortal = true;
    run.immortalSteps = 0;
    run.immortalSource = typeof fx.setImmortal === "string" ? fx.setImmortal : "未知奇遇";
    if (!run.tags.includes("#永生者")) {
      run.tags.push("#永生者");
      addedTags.push("#永生者");
    }
    if (!meta.imprints.includes("was_immortal")) {
      meta.imprints.push("was_immortal");
      addedImprints.push("was_immortal");
    }
    becameImmortal = true;
    sound = "immortal";
    notes.push(`踏入永生紀元（${run.immortalSource}）`);
  }
  if (fx.revertToMortal && run.isImmortal) {
    run.isImmortal = false;
    run.immortalSteps = 0;
    run.immortalSource = "";
    run.tags = run.tags.filter((t) => t !== "#永生者");
    removedTags.push("#永生者");
    run.maxAge = run.age + randomInt(14, 24, rng);
    notes.push("回歸凡人之軀，壽元重新流動");
  }

  // 4. 標籤增刪（#凡人本心 擋走 #古神低語 與 #深淵詛咒）
  if (Array.isArray(fx.addTags)) {
    fx.addTags.forEach((t) => {
      if (hasMortalHeart && (t === "#古神低語" || t === "#深淵詛咒")) {
        notes.push(`凡人本心守住靈台，將 ${t} 拒諸門外！`);
        return;
      }
      if (!run.tags.includes(t)) {
        run.tags.push(t);
        addedTags.push(t);
      }
      if (t === "#惡魔契約") sound = "demon";
    });
  }
  if (Array.isArray(fx.removeTags)) {
    fx.removeTags.forEach((t) => {
      if (run.tags.includes(t)) {
        run.tags = run.tags.filter((x) => x !== t);
        removedTags.push(t);
        if (t === "#惡魔契約" && hadDemonContract) {
          clearedDemonContract = true;
        }
      }
    });
  }
  if (fx.removeOneNegativeTag) {
    const found = run.tags.find((t) => NEGATIVE_TAGS.includes(t));
    if (found) {
      run.tags = run.tags.filter((x) => x !== found);
      removedTags.push(found);
      notes.push(`洗去負面狀態 ${found}`);
      if (found === "#惡魔契約" && hadDemonContract) clearedDemonContract = true;
    }
  }
  if (fx.inheritLastRunTag && Array.isArray(meta.lastRunTags) && meta.lastRunTags.length > 0) {
    const pick = meta.lastRunTags.find((t) => !run.tags.includes(t) && !NEGATIVE_TAGS.includes(t)) ||
      meta.lastRunTags.find((t) => !run.tags.includes(t));
    if (pick) {
      run.tags.push(pick);
      addedTags.push(pick);
      notes.push(`自前世繼承標籤 ${pick}`);
    }
  }

  // 5. 跨世印記與旗標
  if (Array.isArray(fx.addImprints)) {
    fx.addImprints.forEach((imp) => {
      if (IMPRINTS_BY_ID[imp] && !meta.imprints.includes(imp)) {
        meta.imprints.push(imp);
        addedImprints.push(imp);
      }
    });
  }
  if (fx.setFlags && typeof fx.setFlags === "object") {
    Object.entries(fx.setFlags).forEach(([k, v]) => {
      run.flags[k] = v;
    });
  }
  if (fx.incMetaCounter && typeof fx.incMetaCounter === "string") {
    meta.counters[fx.incMetaCounter] = (Number(meta.counters[fx.incMetaCounter]) || 0) + 1;
  }

  // 6. 延遲因果注入（依三幕門檻夾緊最早觸發步數）
  if (Array.isArray(fx.queueCards)) {
    fx.queueCards.forEach((qc) => {
      if (!qc || !qc.cardId || run.seenCards.includes(qc.cardId)) return;
      const delay = Array.isArray(qc.delay)
        ? randomInt(qc.delay[0], qc.delay[1], rng)
        : Number(qc.delay) || 4;
      let dueStep = run.step + Math.max(1, delay);
      if (POOL_G_IDS.test(qc.cardId) || qc.cardId === "C048") {
        dueStep = Math.max(dueStep, 6);
      }
      if (ACT3_CLIMAX_CARDS.has(qc.cardId)) {
        dueStep = Math.max(dueStep, 11);
      }
      const existing = run.delayedQueue.find((q) => q.cardId === qc.cardId);
      if (!existing) {
        run.delayedQueue.push({
          cardId: qc.cardId,
          dueStep,
          priority: Number(qc.priority) || 120
        });
      }
      notes.push("命運已記下此舉，因果將於數步後降臨");
    });
  }

  // 7. 記錄四位核心 NPC 今世關係
  const npcId = cardView && CORE_NPC_CARD_MAP[cardView.id];
  if (npcId) {
    if (!run.npcRelations || typeof run.npcRelations !== "object") run.npcRelations = {};
    const prev = run.npcRelations[npcId] || { met: 0, stance: "wary", lastEvent: "", lastCardTitle: "", lastStep: 0 };
    const upd = computeNpcUpdate(npcId, fx, { addedTags, addedImprints, clearedDemonContract });
    run.npcRelations[npcId] = {
      met: (Number(prev.met) || 0) + 1,
      stance: upd.stance,
      lastEvent: upd.lastEvent,
      lastCardTitle: cardView.title || cardView.id,
      lastStep: run.step
    };
  }

  // 8. 樹大招風：權能 >= 85 時，每段路程引來各方忌憚，殺機額外 +5~8
  let endingId = fx.ending || "";
  let causeCode = endingId ? "explicit_card" : "";
  let tallPoppyTriggered = false;
  if (!endingId && run.stats.power >= 85) {
    tallPoppyTriggered = true;
    const backlash = randomInt(5, 8, rng);
    const prevT = run.stats.threat;
    run.stats.threat = clamp(prevT + backlash, 0, 100);
    statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
    notes.push(`樹大招風：權能震懾各方引來忌憚，殺機額外 +${backlash}`);
  }

  // 9. 最高壽元更新
  if (run.age > meta.maxAgeReached) {
    meta.maxAgeReached = run.age;
  }

  // 10. 檢查結局與被動保命底牌
  if (!endingId) {
    if (run.stats.threat >= 100) {
      if (run.tags.includes("#龍鱗庇護")) {
        run.tags = run.tags.filter((t) => t !== "#龍鱗庇護");
        removedTags.push("#龍鱗庇護");
        run.stats.threat = 64;
        trumpTriggered = { type: "dragon", title: "銀龍護鱗・硬擋死劫", source: "#龍鱗庇護" };
        notes.push("銀龍鱗甲替你擋下致命一擊，碎片散落一地！");
      } else if (run.tags.includes("#假國王替死鬼")) {
        run.tags = run.tags.filter((t) => t !== "#假國王替死鬼");
        removedTags.push("#假國王替死鬼");
        run.stats.threat = 58;
        trumpTriggered = { type: "shadow", title: "替死金蟬・偷天換日", source: "#假國王替死鬼" };
        notes.push("王座上嘅假國王替你挨咗致命刺殺！");
      } else if (meta.imprints.includes("spark_legacy") && !run.flags.sparkSaved) {
        run.flags.sparkSaved = true;
        run.stats.threat = 60;
        run.stats.consciousness = clamp(run.stats.consciousness + 12, 0, 100);
        trumpTriggered = { type: "star", title: "星火死士・絕境救援", source: "spark_legacy" };
        notes.push("星火教團死士於絕境現身掩護你撤離！");
      } else {
        causeCode = "threat_100";
        if (run.isImmortal) {
          endingId = "E10";
        } else if (run.tags.includes("#白塔公敵")) {
          endingId = "E07";
        } else if (run.tags.includes("#王權血脈") && run.stats.karma < 0) {
          endingId = "E04";
        } else if (run.tags.includes("#惡魔契約")) {
          endingId = "E05";
        } else {
          endingId = "E03";
        }
      }
    } else if (run.stats.consciousness <= 0) {
      causeCode = "mind_0";
      if (run.isImmortal) {
        endingId = run.tags.includes("#古神低語") ? "E09" : "E11";
      } else if (run.tags.includes("#古神低語")) {
        endingId = "E09";
      } else {
        endingId = "E08";
      }
    } else if (!run.isImmortal && run.age >= run.maxAge) {
      causeCode = "age_limit";
      endingId = run.stats.karma >= 20 ? "E01" : "E02";
    }
  }

  // 11. 同步旅人後天覺醒身份與完整軌跡紀錄
  syncTravelerIdentity(run);
  const summaryText = interpolateText(outcome.text || "", run, meta);
  const stepChoices = Array.isArray(run.currentStepChoices) ? [...run.currentStepChoices] : [];
  run.log.push({
    step: run.step,
    age: run.age,
    cardId: cardView ? cardView.id : run.currentCardId,
    title: cardView ? cardView.title : run.currentCardId,
    choices: stepChoices,
    summary: summaryText.slice(0, 120),
    statDeltas: { ...statDeltas },
    ageDelta: ageDeltaTotal,
    maxAgeDelta: actualMaxAgeDelta,
    addedTags: [...addedTags],
    removedTags: [...removedTags],
    becameImmortal: Boolean(becameImmortal),
    isAmbush: Boolean(run.lastDrawWasAmbush),
    endingId: endingId || ""
  });
  if (run.log.length > 60) run.log = run.log.slice(-60);

  // 12. 兩段式結局：先保留當前事件結果與終局警訊，唔吞掉最後一幕
  let unlockedTitles = [];
  let unlockedDestinies = [];
  let awaitingEnding = false;
  if (endingId && ENDINGS_BY_ID[endingId]) {
    awaitingEnding = true;
    const endingObj = ENDINGS_BY_ID[endingId];
    const cause = describeEndingCause(endingId, run, {
      causeCode,
      tallPoppyTriggered,
      cardTitle: cardView ? cardView.title : ""
    });
    sound = endingObj.deathType === "epic" ? "immortal" : "death";
    run.status = "awaiting_ending";
    run.pendingEnding = {
      endingId: endingObj.id,
      explicitTitles: Array.isArray(fx.grantTitles) ? [...fx.grantTitles] : [],
      clearedDemonContract,
      causeSummary: cause.causeSummary,
      warningText: cause.warningText,
      causeCode,
      tallPoppyTriggered,
      triggerCardTitle: cardView ? cardView.title : "",
      addedImprints: [...addedImprints]
    };
    unlockedTitles = evaluateTitles(run, meta, {
      explicitTitles: fx.grantTitles,
      clearedDemonContract
    });
    unlockedDestinies = evaluateDestinies(run, meta);
    if (unlockedDestinies.length > 0) {
      unlockedDestinies.forEach((d) => {
        notes.push(`命運覺醒：已永久收錄「${d.name}」至前世檔案館！`);
      });
    }
    run.pendingOutcome = {
      text: summaryText,
      statDeltas,
      ageDelta: ageDeltaTotal,
      maxAgeDelta: actualMaxAgeDelta,
      addedTags,
      removedTags,
      addedImprints,
      notes,
      becameImmortal,
      trumpTriggered,
      unlockedTitles: unlockedTitles.map((t) => t.id),
      unlockedDestinies: unlockedDestinies.map((d) => d.id),
      endingId: endingObj.id,
      endingTitle: endingObj.title,
      endingWarningText: cause.warningText,
      endingCauseSummary: cause.causeSummary
    };
  } else {
    unlockedTitles = evaluateTitles(run, meta, {
      explicitTitles: fx.grantTitles,
      clearedDemonContract
    });
    unlockedDestinies = evaluateDestinies(run, meta);
    if (unlockedDestinies.length > 0) {
      unlockedDestinies.forEach((d) => {
        notes.push(`命運覺醒：已永久收錄「${d.name}」至前世檔案館！`);
      });
    }
    run.pendingOutcome = {
      text: summaryText,
      statDeltas,
      ageDelta: ageDeltaTotal,
      maxAgeDelta: actualMaxAgeDelta,
      addedTags,
      removedTags,
      addedImprints,
      notes,
      becameImmortal,
      trumpTriggered,
      unlockedTitles: unlockedTitles.map((t) => t.id),
      unlockedDestinies: unlockedDestinies.map((d) => d.id),
      endingId: ""
    };
  }

  return {
    outcome: run.pendingOutcome,
    endingId: endingId || "",
    awaitingEnding,
    becameImmortal,
    trumpTriggered,
    unlockedTitles,
    unlockedDestinies,
    addedImprints,
    sound
  };
}

export function describeEndingCause(endingId, run, ctx = {}) {
  const code = ctx.causeCode || "";
  const karma = Number(run.stats.karma) || 0;
  const power = Number(run.stats.power) || 0;
  const threat = Number(run.stats.threat) || 0;
  const mind = Number(run.stats.consciousness) || 0;
  const age = Number(run.age) || 0;
  const maxAge = Number(run.maxAge) || 0;
  const cardTitle = ctx.cardTitle ? `《${ctx.cardTitle}》` : "最後一幕";
  const poppyNote = ctx.tallPoppyTriggered ? "（加上「樹大招風」引來額外殺機）" : "";

  if (code === "threat_100") {
    if (endingId === "E04") {
      return {
        warningText: `然而殺機已達 100${poppyNote}！你身負 #王權血脈 且業力跌至負數（${karma}），宮廷與民間積壓已久嘅叛意喺今夜徹底爆發……`,
        causeSummary: `殺機達到 100 爆發${poppyNote}，加上身負 #王權血脈 且業力跌至負數（${karma}），最終引爆近衛軍與反叛勢力圍殺。`
      };
    }
    if (endingId === "E07") {
      return {
        warningText: `然而殺機已達 100${poppyNote}！加上你早已被列為 #白塔公敵，審判庭嘅聖騎士大軍終於將你團團包圍……`,
        causeSummary: `殺機達到 100 爆發${poppyNote}，加上身負 #白塔公敵，白塔審判庭發動總清算將你處決。`
      };
    }
    if (endingId === "E05") {
      return {
        warningText: `然而殺機已達 100${poppyNote}！掌心嘅 #惡魔契約 突然灼燒發紅，午夜討債鐘聲比預期更早敲響……`,
        causeSummary: `殺機達到 100 爆發${poppyNote}，加上身上纏有 #惡魔契約，深淵提前撕破協議強行收走靈魂。`
      };
    }
    if (endingId === "E10") {
      return {
        warningText: `然而殺機已達 100${poppyNote}！連凡間都容唔下你嘅威勢，弒神者獵團攜帶白銀長矛從暗影中驟然發難……`,
        causeSummary: `永生狀態下殺機達到 100${poppyNote}，引爆弒神者獵團全員圍獵，不朽之軀被白銀長矛貫穿。`
      };
    }
    return {
      warningText: `然而殺機已達 100${poppyNote}！各方仇家與暗巷刺客終於等到呢個破綻，刀鋒喺今夜全面圍殺……`,
      causeSummary: `殺機達到 100 爆發${poppyNote}，累積嘅敵意與懸賞喺此刻總爆發，終遭刺客伏擊奪命。`
    };
  }

  if (code === "mind_0") {
    if (endingId === "E09") {
      return {
        warningText: `然而意識已跌至 0……盤踞腦海嘅 #古神低語 趁最後一道防線崩潰，徹底吞噬咗你嘅「自我」……`,
        causeSummary: `意識歸零（${mind}），加上身負 #古神低語，殘存神智被不可名狀嘅意志完全同化。`
      };
    }
    if (endingId === "E11") {
      return {
        warningText: `然而漫長歲月令意識耗盡（0）……無數記憶重疊枯竭，連永生都留唔住最後一縷清醒……`,
        causeSummary: `永生紀元中意識跌至 0，百年孤寂與記憶風化令靈魂最終消散。`
      };
    }
    return {
      warningText: `然而意識已跌至 0……眼前所有光影與名字開始碎裂，呢段旅程即將迎來虛空落幕……`,
      causeSummary: `意識歸零（${mind}），連續嘅精神衝擊與耗損令自我防線徹底崩解。`
    };
  }

  if (code === "age_limit") {
    return {
      warningText: `歲月終於行到盡頭（${age} / ${maxAge} 歲）。肉身慢慢沉重落嚟，但呢一世嘅記憶並唔會白費……`,
      causeSummary: `凡人年歲達到壽元上限（${age} / ${maxAge} 歲），業力為 ${karma >= 0 ? `+${karma}` : karma}，壽終落幕。`
    };
  }

  const endObj = ENDINGS_BY_ID[endingId];
  const label = endObj ? `《${endObj.title}》` : "終局";
  return {
    warningText: `你喺${cardTitle}作出嘅關鍵抉擇，已經親手叩開最終篇章${label}……`,
    causeSummary: `於${cardTitle}親手作出決定性選擇（終局權能 ${power}／意識 ${mind}／業力 ${karma >= 0 ? `+${karma}` : karma}／殺機 ${threat}），直達${label}。`
  };
}

export function buildEndingAnalysis(run, meta, endingId, opts = {}) {
  const logs = (run.log || []).filter((l) => (Number(l.step) || 0) > 0);
  const causeCode = opts.causeCode || "";
  const isThreat = causeCode === "threat_100" || ["E03", "E04", "E05", "E07", "E10"].includes(endingId);
  const isMind = causeCode === "mind_0" || ["E08", "E09", "E11"].includes(endingId);
  const isAge = causeCode === "age_limit" || ["E01", "E02"].includes(endingId);

  const scored = logs.map((entry) => {
    const d = entry.statDeltas || {};
    const added = entry.addedTags || [];
    let score = 0;
    const reasons = [];

    if (isThreat) {
      if ((d.threat || 0) > 0) {
        score += d.threat * 2.2;
        reasons.push(`殺機 +${d.threat}`);
      }
      if (added.includes("#惡魔契約") || added.includes("#白塔公敵") || added.includes("#被通緝") || added.includes("#法老印記")) {
        score += 36;
        reasons.push(`種下關鍵禍根 ${added.join(" ")}`);
      }
      if (endingId === "E04" && (added.includes("#王權血脈") || (d.karma || 0) < 0)) {
        score += 24 + Math.abs(Math.min(0, d.karma || 0));
        if ((d.karma || 0) < 0) reasons.push(`業力 ${d.karma}`);
      }
    } else if (isMind) {
      if ((d.consciousness || 0) < 0) {
        score += Math.abs(d.consciousness) * 2.5;
        reasons.push(`意識 ${d.consciousness}`);
      }
      if (added.includes("#古神低語") || added.includes("#深淵詛咒")) {
        score += 38;
        reasons.push(`染上 ${added.join(" ")}`);
      }
    } else if (isAge) {
      if ((entry.ageDelta || 0) >= 6) {
        score += entry.ageDelta * 3;
        reasons.push(`歲月流失 +${entry.ageDelta} 年`);
      }
      if ((entry.maxAgeDelta || 0) < 0) {
        score += Math.abs(entry.maxAgeDelta) * 3.5;
        reasons.push(`壽限 ${entry.maxAgeDelta}`);
      }
    } else {
      if (entry.becameImmortal) {
        score += 45;
        reasons.push("踏入永生紀元");
      }
      if (added.length > 0) {
        score += 26;
        reasons.push(`獲得 ${added.join(" ")}`);
      }
      if (Math.abs(d.power || 0) >= 12) {
        score += Math.abs(d.power) * 1.4;
        reasons.push(`權能 ${d.power > 0 ? `+${d.power}` : d.power}`);
      }
      if (Math.abs(d.karma || 0) >= 14) {
        score += Math.abs(d.karma) * 1.2;
        reasons.push(`業力 ${d.karma > 0 ? `+${d.karma}` : d.karma}`);
      }
    }

    // 通用重大事件加權
    if (entry.isAmbush) {
      score += 12;
      if (!reasons.length) reasons.push("遭遇半路突襲");
    }
    if (entry.endingId) {
      score += 18;
      if (!reasons.length) reasons.push("終局轉折");
    }
    if (score === 0 && (Math.abs(d.threat || 0) + Math.abs(d.consciousness || 0) + Math.abs(d.power || 0) + Math.abs(d.karma || 0)) > 0) {
      score = (Math.abs(d.threat || 0) + Math.abs(d.consciousness || 0) + Math.abs(d.power || 0) + Math.abs(d.karma || 0)) * 0.5;
      reasons.push("影響數值走向");
    }

    return {
      step: entry.step,
      age: entry.age,
      title: entry.title,
      choices: Array.isArray(entry.choices) ? [...entry.choices] : [],
      score,
      reason: reasons.slice(0, 2).join(" · ") || "關鍵經歷"
    };
  });

  const turningPoints = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.step - b.step)
    .map(({ step, age, title, choices, reason }) => ({ step, age, title, choices, reason }));

  const tpSteps = new Set(turningPoints.map((t) => t.step));
  const timeline = logs.map((e) => ({
    step: e.step,
    age: e.age,
    title: e.title,
    choices: Array.isArray(e.choices) ? [...e.choices] : [],
    summary: e.summary || "",
    statDeltas: e.statDeltas ? { ...e.statDeltas } : {},
    ageDelta: Number(e.ageDelta) || 0,
    maxAgeDelta: Number(e.maxAgeDelta) || 0,
    addedTags: Array.isArray(e.addedTags) ? [...e.addedTags] : [],
    removedTags: Array.isArray(e.removedTags) ? [...e.removedTags] : [],
    isTurningPoint: tpSteps.has(e.step),
    isAmbush: Boolean(e.isAmbush)
  }));

  const finalSnapshot = {
    age: run.age,
    maxAge: run.maxAge,
    isImmortal: Boolean(run.isImmortal),
    consciousness: run.stats.consciousness,
    power: run.stats.power,
    karma: run.stats.karma,
    threat: run.stats.threat,
    tags: [...run.tags]
  };

  return {
    endingId,
    causeSummary: opts.causeSummary || describeEndingCause(endingId, run, opts).causeSummary,
    finalSnapshot,
    turningPoints,
    timeline
  };
}

export function commitPendingEnding(run, meta) {
  const pe = run && run.pendingEnding;
  const endingId = (pe && pe.endingId) || (run && run.pendingOutcome && run.pendingOutcome.endingId) || "";
  if (!endingId || !ENDINGS_BY_ID[endingId]) {
    return null;
  }
  const fin = finalizeRun(run, meta, endingId, {
    explicitTitles: (pe && pe.explicitTitles) || [],
    clearedDemonContract: Boolean(pe && pe.clearedDemonContract),
    addedImprintsRef: (pe && Array.isArray(pe.addedImprints)) ? pe.addedImprints : [],
    causeSummary: (pe && pe.causeSummary) || "",
    causeCode: (pe && pe.causeCode) || ""
  });
  return {
    ...fin,
    addedImprints: (pe && Array.isArray(pe.addedImprints)) ? pe.addedImprints : []
  };
}

export function finalizeRun(run, meta, endingId, opts = {}) {
  const ending = ENDINGS_BY_ID[endingId] || ENDINGS_BY_ID.E01;
  syncTravelerIdentity(run);
  run.active = false;
  run.status = "ended";
  run.endingId = ending.id;
  run.pendingOutcome = null;
  run.pendingFateFlip = null;
  run.pendingEnding = null;

  const autoImprintMap = {
    E04: "tyrant_overthrown",
    E05: "demon_debt_claimed",
    E10: "killed_by_godslayer",
    E13: "golden_king",
    E17: "time_looped",
    E18: "spark_legacy"
  };
  const autoImp = autoImprintMap[ending.id];
  if (autoImp && !meta.imprints.includes(autoImp)) {
    meta.imprints.push(autoImp);
    if (Array.isArray(opts.addedImprintsRef)) opts.addedImprintsRef.push(autoImp);
  }

  meta.totalRuns = (Number(meta.totalRuns) || 0) + 1;
  if (run.isImmortal || run.flags.wasImmortalThisRun || run.tags.includes("#永生者")) {
    meta.immortalRuns = (Number(meta.immortalRuns) || 0) + 1;
  }
  if (run.age > meta.maxAgeReached) meta.maxAgeReached = run.age;

  uniquePush(meta.unlockedEndings, ending.id);
  if (ending.deathType && ending.deathType !== "epic") {
    uniquePush(meta.deathTypes, ending.deathType);
  }

  meta.lastRunCards = [...run.seenCards];
  meta.lastRunTags = [...run.tags];
  meta.lastEndingId = ending.id;
  meta.lastEndingName = ending.title;

  const unlockedTitles = evaluateTitles(run, meta, {
    explicitTitles: opts.explicitTitles,
    clearedDemonContract: opts.clearedDemonContract,
    endingId: ending.id
  });
  const unlockedDestinies = evaluateDestinies(run, meta, { endingId: ending.id });

  const analysis = buildEndingAnalysis(run, meta, ending.id, {
    causeSummary: opts.causeSummary || "",
    causeCode: opts.causeCode || ""
  });
  run.lastEndingAnalysis = analysis;

  const archiveRec = {
    runNumber: meta.totalRuns,
    originId: run.originId,
    originName: run.originName,
    endingId: ending.id,
    endingTitle: ending.title,
    endingIcon: ending.icon,
    finalAge: run.age,
    isImmortal: Boolean(run.isImmortal),
    steps: run.step,
    tags: [...run.tags].slice(0, 8),
    causalCount: run.causalCardsTriggered || 0,
    highlights: run.log.slice(-3).map((l) => l.title),
    causeSummary: analysis.causeSummary,
    endedAt: Date.now()
  };

  meta.archive.unshift(archiveRec);
  if (meta.archive.length > 30) meta.archive = meta.archive.slice(0, 30);

  if (!Array.isArray(meta.pastLivesArchive)) meta.pastLivesArchive = [];
  meta.pastLivesArchive.unshift({
    ...archiveRec,
    finalSnapshot: analysis.finalSnapshot,
    turningPoints: analysis.turningPoints,
    timeline: analysis.timeline.slice(-28)
  });
  if (meta.pastLivesArchive.length > 20) meta.pastLivesArchive = meta.pastLivesArchive.slice(0, 20);

  return { ending, unlockedTitles, unlockedDestinies, analysis };
}

export function rollMidRoadAmbush(run, meta, cardsById, rng = Math.random) {
  if (!run || !run.active || run.status !== "playing") return null;
  const step = Number(run.step) || 0;
  const lastAmbush = Number(run.flags && run.flags.lastAmbushStep) || 0;
  const highThreat = (Number(run.stats.threat) || 0) >= 55;
  const tallPoppy = (Number(run.stats.power) || 0) >= 85;
  // 兩次突襲之間至少間隔 3 段正常路程（step - lastAmbush >= 4）
  if (step < 4 || (!highThreat && !tallPoppy) || (lastAmbush > 0 && step - lastAmbush < 4)) {
    return null;
  }

  let chance = 0.30;
  if ((Number(run.stats.threat) || 0) >= 72) chance += 0.12;
  if (tallPoppy && highThreat) chance += 0.10;
  chance = Math.min(0.55, chance);
  if (rng() > chance) return null;

  // 同一世絕不可重複觸發相同半路突襲
  const seenSet = new Set(run.seenCards || []);
  const unseenAmbushIds = AMBUSH_CARD_IDS.filter((id) => !seenSet.has(id) && Boolean(cardsById[id]));
  if (unseenAmbushIds.length === 0) return null;

  const hasDemonTag = run.tags.includes("#惡魔契約") || run.tags.includes("#深淵詛咒") || run.stats.karma <= -60;
  const nonDemonUnseen = unseenAmbushIds.filter((id) => id !== "C125");
  const eligibleIds = hasDemonTag || (nonDemonUnseen.length === 0 && (Number(run.stats.threat) || 0) >= 75)
    ? unseenAmbushIds
    : nonDemonUnseen;
  if (eligibleIds.length === 0) return null;

  const pool = eligibleIds.map((id) => {
    const card = cardsById[id];
    let w = 10;
    if (id === "C125" && (run.tags.includes("#惡魔契約") || run.tags.includes("#深淵詛咒"))) w += 20;
    if (id === "C124" && (run.tags.includes("#白塔公敵") || run.stats.karma <= -40)) w += 16;
    if (id === "C123" && (run.tags.includes("#被通緝") || run.stats.karma >= 55 || tallPoppy || highThreat)) w += 14;
    return { card, w };
  });

  const totalW = pool.reduce((s, x) => s + x.w, 0);
  let roll = rng() * totalW;
  let picked = pool[pool.length - 1].card;
  for (const item of pool) {
    roll -= item.w;
    if (roll <= 0) {
      picked = item.card;
      break;
    }
  }

  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  run.flags.lastAmbushStep = step;
  run.currentCardId = picked.id;
  run.currentNodeId = "start";
  run.pendingOutcome = null;
  run.pendingFateFlip = null;
  run.currentStepChoices = [];
  run.lastDrawWasAmbush = true;
  run.causalCardsTriggered = (Number(run.causalCardsTriggered) || 0) + 1;
  uniquePush(run.seenCards, picked.id);
  meta.cardHistory[picked.id] = (Number(meta.cardHistory[picked.id]) || 0) + 1;
  return picked;
}

export function advanceAfterOutcome(run, meta, cardsAll, cardsById, rng = Math.random) {
  if (!run.active || run.status !== "playing") return null;
  run.pendingOutcome = null;
  run.pendingFateFlip = null;
  run.currentStepChoices = [];
  run.lastDrawWasAmbush = false;
  run.step = (Number(run.step) || 0) + 1;
  if (run.isImmortal) {
    run.immortalSteps = (Number(run.immortalSteps) || 0) + 1;
  }

  // 若今步有到期嘅延遲因果卡，優先讓劇情因果降臨；否則檢查是否觸發「半路突襲」
  const hasDueQueue = (run.delayedQueue || []).some((q) => {
    if (q.dueStep > run.step) return false;
    if (run.seenCards.includes(q.cardId)) return false;
    const card = cardsById[q.cardId];
    if (!card) return false;
    if (card.era === "immortal" && !run.isImmortal) return false;
    if (card.era === "mortal" && run.isImmortal) return false;
    return !isCardBlockedByAct(card, run, true);
  });

  if (!hasDueQueue) {
    const ambush = rollMidRoadAmbush(run, meta, cardsById, rng);
    if (ambush) return { card: ambush, isAmbush: true };
  }

  const card = drawNextCard(run, meta, cardsAll, cardsById, rng);
  return { card, isAmbush: false };
}

// ---------- 命運翻牌（3 選 1 賭命時刻）互動控制 ----------
function shuffleDeck(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getFateFlipChoice(run, cardsById) {
  const pf = run && run.pendingFateFlip;
  if (!pf || !pf.cardId) return null;
  const card = cardsById[pf.cardId];
  const node = card && card.nodes && card.nodes[pf.nodeId || "start"];
  const choice = node && Array.isArray(node.choices)
    ? node.choices.find((c) => c.id === pf.choiceId)
    : null;
  return choice && choice.fateFlip ? { card, choice, fateFlip: choice.fateFlip } : null;
}

export function peekFateFlip(run, rng = Math.random) {
  const pf = run && run.pendingFateFlip;
  if (!pf || pf.pickedIndex >= 0 || pf.peekedIndex >= 0) return { ok: false, reason: "INVALID_STATE" };
  if (!Array.isArray(run.tags) || !run.tags.includes("#預知之眼")) {
    return { ok: false, reason: "MISSING_EYE" };
  }
  pf.peekedIndex = Math.floor(rng() * 3);
  return { ok: true, peekedIndex: pf.peekedIndex, tier: pf.deck[pf.peekedIndex] };
}

export function pickFateFlip(run, index) {
  const pf = run && run.pendingFateFlip;
  const idx = Number(index);
  if (!pf || !Number.isInteger(idx) || idx < 0 || idx > 2) return { ok: false, reason: "INVALID_INDEX" };
  if (pf.pickedIndex >= 0) return { ok: false, reason: "ALREADY_PICKED" };
  pf.pickedIndex = idx;
  return { ok: true, pickedIndex: idx, tier: pf.deck[idx] };
}

export function rerollFateFlip(run, rng = Math.random) {
  const pf = run && run.pendingFateFlip;
  if (!pf || pf.pickedIndex < 0) return { ok: false, reason: "INVALID_STATE" };
  if (!Array.isArray(run.tags) || !run.tags.includes("#命運賭徒")) {
    return { ok: false, reason: "MISSING_GAMBLER" };
  }
  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  if (run.flags.gamblerRerollUsed || pf.rerolled) {
    return { ok: false, reason: "ALREADY_USED" };
  }
  run.flags.gamblerRerollUsed = true;
  pf.rerolled = true;
  pf.deck = shuffleDeck(["great", "mid", "peril"], rng);
  pf.peekedIndex = -1;
  pf.pickedIndex = -1;
  return { ok: true, deck: pf.deck };
}

export function confirmFateFlip(run, meta, cardsById, rng = Math.random) {
  const pf = run && run.pendingFateFlip;
  if (!pf || pf.pickedIndex < 0 || pf.pickedIndex > 2) {
    return { kind: "error", reason: "NO_PICK" };
  }
  const ref = getFateFlipChoice(run, cardsById);
  if (!ref) {
    run.pendingFateFlip = null;
    return { kind: "error", reason: "MISSING_CARD" };
  }
  const tier = pf.deck[pf.pickedIndex] || "mid";
  const selectedOutcome = ref.fateFlip.outcomes[tier] || ref.fateFlip.outcomes.mid;
  const view = resolveCardView(ref.card, run, meta);
  const trumpTriggered = pf.trumpTriggered || null;
  run.pendingFateFlip = null;

  const res = applyOutcome(run, meta, selectedOutcome, view, rng, { trumpTriggered });
  return {
    kind: "outcome",
    fateTier: tier,
    ...res
  };
}
