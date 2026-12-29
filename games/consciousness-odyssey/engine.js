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
} from "./data-meta.js?v=20261229a";
import { createIdleRunSnapshot, toArray } from "./cloud.js?v=20261229a";
import { CARD_VISUALS } from "./visuals.js?v=20261229a";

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
    unlockReasons: {
      titles: {},
      destinies: {}
    },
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
  const rawReasons = raw.unlockReasons && typeof raw.unlockReasons === "object" ? raw.unlockReasons : {};
  const normReasonMap = (obj) => {
    const out = {};
    if (obj && typeof obj === "object") {
      Object.entries(obj).forEach(([k, v]) => {
        const s = String(v || "").trim();
        if (s) out[k] = s.slice(0, 120);
      });
    }
    return out;
  };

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
    unlockReasons: {
      titles: normReasonMap(rawReasons.titles),
      destinies: normReasonMap(rawReasons.destinies)
    },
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
          lastStep: Math.max(0, Number(v.lastStep) || 0),
          betrayed: Boolean(v.betrayed),
          betrayalNote: String(v.betrayalNote || "")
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
    if (immSteps < 5 && card.id === "C107") return true;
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

  // 第二幕（第 6–12 段）：頂級終局收束卡暫鎖至第三幕（延遲因果卡可於 step >= 12 解鎖）
  if (step <= 12 && ACT3_CLIMAX_CARDS.has(card.id)) {
    if (fromQueue && step >= 12) return false;
    return true;
  }

  return false;
}

// ---------- 《Reigns》懸停／長按圓點預告（絕不顯示正負號與數字） ----------
export function previewChoiceImpacts(choice, cardView) {
  const level = { age: "none", mind: "none", power: "none", karma: "none", threat: "none" };
  const bump = (key, mag) => {
    const rank = mag === "large" ? 2 : mag === "small" ? 1 : 0;
    const cur = level[key] === "large" ? 2 : level[key] === "small" ? 1 : 0;
    if (rank > cur) level[key] = mag;
  };
  const scanEffects = (fx) => {
    if (!fx || typeof fx !== "object") return;
    const ageAbs = Math.max(Math.abs(Number(fx.ageDelta) || 0), Math.abs(Number(fx.maxAgeDelta) || 0));
    if (fx.setImmortal || fx.revertToMortal || ageAbs >= 10) bump("age", "large");
    else if (ageAbs > 0) bump("age", "small");

    const map = [
      ["mind", fx.consciousness],
      ["power", fx.power],
      ["karma", fx.karma],
      ["threat", fx.threat]
    ];
    map.forEach(([key, raw]) => {
      const a = Math.abs(Number(raw) || 0);
      if (a >= 12) bump(key, "large");
      else if (a >= 1) bump(key, "small");
    });
  };

  const visited = new Set();
  const scanChoice = (ch, depth) => {
    if (!ch || typeof ch !== "object" || depth > 2) return;
    if (ch.outcome?.effects) scanEffects(ch.outcome.effects);
    if (ch.outcomeCheck?.success?.effects) scanEffects(ch.outcomeCheck.success.effects);
    if (ch.outcomeCheck?.fail?.effects) scanEffects(ch.outcomeCheck.fail.effects);
    if (ch.fateFlip?.outcomes) {
      Object.values(ch.fateFlip.outcomes).forEach((o) => scanEffects(o?.effects));
    }
    if (ch.next && cardView?.nodes?.[ch.next] && !visited.has(ch.next)) {
      visited.add(ch.next);
      const nextNode = cardView.nodes[ch.next];
      (nextNode.choices || []).forEach((sub) => scanChoice(sub, depth + 1));
    }
  };

  scanChoice(choice, 0);
  return level;
}

// ---------- 雙向瀕危警戒評估（<=18 或 >=82 皆亮起呼吸微光） ----------
export function evaluateDangerState(run) {
  const empty = {
    anyDanger: false,
    severeCount: 0,
    tone: "none",
    stats: { age: "none", mind: "none", power: "none", karma: "none", threat: "none" }
  };
  if (!run || !run.active || !run.stats) return empty;

  const mind = Number(run.stats.consciousness) || 0;
  const power = Number(run.stats.power) || 0;
  const karma = Number(run.stats.karma) || 0;
  const threat = Number(run.stats.threat) || 0;
  const ageLeft = run.isImmortal ? 999 : (Number(run.maxAge) || 0) - (Number(run.age) || 0);

  const stats = {
    age: !run.isImmortal && ageLeft <= 8 ? "crimson" : "none",
    mind: mind <= 18 || mind >= 82 ? "abyss" : "none",
    power: power <= 18 || power >= 82 ? "crimson" : "none",
    karma: karma <= -82 ? "crimson" : karma >= 82 ? "abyss" : "none",
    threat: threat >= 82 ? "crimson" : "none"
  };

  const vals = Object.values(stats);
  const severeCount = vals.filter((v) => v !== "none").length;
  const hasCrimson = vals.includes("crimson");
  const hasAbyss = vals.includes("abyss");
  const tone = !severeCount ? "none" : hasCrimson && hasAbyss ? "dual" : hasAbyss ? "abyss" : "crimson";

  return {
    anyDanger: severeCount > 0,
    severeCount,
    tone,
    stats
  };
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

const NPC_BETRAYAL_EVENTS = {
  demon: {
    c35_tower: "將惡魔之子出賣俾白塔審判庭",
    c31_rip: "偷撕血契免責條款反咬一口",
    c32_cheat: "喺深淵骰局出千算計",
    c32_expose: "當眾掀翻賭桌揭發作弊",
    c43_assassinate: "喺惡魔議會暗殺主戰派魔爵",
    c91_f_all: "揮刃劈斷討債鎖鏈正面反抗",
    c91_f_flee: "硬撐破窗逃脫賴帳",
    c111_slay_god: "高舉聖劍斬向深淵本源",
    c111_u_all: "強奪熔岩王座篡位"
  },
  assassin: {
    c64_betray: "向衛兵出賣暗影公會",
    c24_f_finish: "斬殺滅口不留活口",
    c92_f_break: "喺血色圍剿反殺公會領隊"
  },
  bard: {},
  godslayer: {
    c106_f_clash: "傾盡全力硬撞白銀長矛"
  }
};

const NPC_FRIENDLY_CHOICES = {
  demon: new Set(["c35_teach", "c35_h_cloak", "c35_h_decoy", "c43_dirt", "c43_ab_quiet"]),
  assassin: new Set(["c23_a_talk", "c24_hide_ally", "c24_bribe", "c28_ally", "c28_g_recruit", "c64_st_guild"]),
  bard: new Set(["c3_share", "c75_mend"]),
  godslayer: new Set(["c106_convert", "c106_buy"])
};

const NPC_GRUDGE_FLAGS = {
  demon: "betrayedDemon",
  assassin: "betrayedShadow",
  bard: "betrayedBard",
  godslayer: "betrayedGodslayer"
};

function buildNpcReunion(card, run) {
  const npcId = card && CORE_NPC_CARD_MAP[card.id];
  if (!npcId || !run || !run.npcRelations) return null;
  const rel = run.npcRelations[npcId];
  if (!rel || (Number(rel.met) || 0) < 1) return null;
  // 同一段剛互動完唔好即刻於結果畫面誤顯「第 2 次重逢」
  if (Number(rel.lastStep) > 0 && Number(rel.lastStep) === Number(run.step)) return null;
  const info = CORE_NPC_INFO[npcId];
  if (!info) return null;

  const grudgeFlag = NPC_GRUDGE_FLAGS[npcId];
  const hasGrudge = Boolean(rel.betrayed || (run.flags && grudgeFlag && run.flags[grudgeFlag]));
  const stance = hasGrudge ? "hostile" : (info.lines[rel.stance] ? rel.stance : "wary");
  const count = (Number(rel.met) || 0) + 1;
  const lastCard = rel.lastCardTitle || "早前嘅岔路";
  const lastEvent = (hasGrudge && rel.betrayalNote) ? rel.betrayalNote : (rel.lastEvent || "留低過一段未完對話");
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
  const choiceId = String(ctx.choiceId || "");
  const prev = ctx.prevRel || {};
  const flags = ctx.flags || {};
  const grudgeFlag = NPC_GRUDGE_FLAGS[npcId];
  const betrayalNoteMap = NPC_BETRAYAL_EVENTS[npcId] || {};
  const explicitBetrayal = betrayalNoteMap[choiceId] || "";
  const threatDelta = Number(fx.threat) || 0;
  const karmaDelta = Number(fx.karma) || 0;

  if (explicitBetrayal) {
    if (grudgeFlag && ctx.flags) ctx.flags[grudgeFlag] = true;
    return { stance: "hostile", lastEvent: explicitBetrayal, betrayed: true, betrayalNote: explicitBetrayal };
  }

  const alreadyGrudged = Boolean(prev.betrayed || (grudgeFlag && flags[grudgeFlag]));
  if (alreadyGrudged) {
    return {
      stance: "hostile",
      lastEvent: prev.betrayalNote || prev.lastEvent || "昔日舊帳未清",
      betrayed: true,
      betrayalNote: prev.betrayalNote || prev.lastEvent || "昔日舊帳未清"
    };
  }

  const isExplicitFriendly = Boolean(NPC_FRIENDLY_CHOICES[npcId] && NPC_FRIENDLY_CHOICES[npcId].has(choiceId));

  if (npcId === "demon") {
    if (ctx.clearedDemonContract || addedImp.includes("killed_demon") || addedImp.includes("cheated_demon")) {
      if (ctx.flags) ctx.flags.betrayedDemon = true;
      return { stance: "hostile", lastEvent: "同深淵正面交鋒撕破臉", betrayed: true, betrayalNote: "同深淵正面交鋒撕破臉" };
    }
    if (added.includes("#惡魔契約") || fx.setImmortal) {
      return { stance: "indebted", lastEvent: "立下深淵約定" };
    }
    if (isExplicitFriendly || added.includes("#深淵內線")) {
      return { stance: "friendly", lastEvent: "暗中留過一份人情" };
    }
    if (threatDelta >= 12) {
      return { stance: "hostile", lastEvent: "硬頂住深淵威壓" };
    }
    return { stance: "wary", lastEvent: "試探過彼此底牌" };
  }

  if (npcId === "bard") {
    if (threatDelta >= 12 || karmaDelta <= -14) {
      return { stance: "hostile", lastEvent: "冷眼斬斷佢段預言" };
    }
    if (isExplicitFriendly || added.includes("#預知之眼") || added.includes("#自由意志")) {
      return { stance: "friendly", lastEvent: "坐低聽完一曲真言" };
    }
    return { stance: "wary", lastEvent: "暗中留咗個心眼" };
  }

  if (npcId === "assassin") {
    if (addedImp.includes("betrayed_shadow") || added.includes("#被通緝") || threatDelta >= 14) {
      if (addedImp.includes("betrayed_shadow") && ctx.flags) ctx.flags.betrayedShadow = true;
      return {
        stance: "hostile",
        lastEvent: "同暗影公會反面",
        betrayed: addedImp.includes("betrayed_shadow"),
        betrayalNote: addedImp.includes("betrayed_shadow") ? "出賣過暗影公會" : ""
      };
    }
    if (isExplicitFriendly || added.includes("#影之盟友")) {
      return { stance: "friendly", lastEvent: "喺暗巷互相幫咗一把" };
    }
    if (added.includes("#假國王替死鬼")) {
      return { stance: "indebted", lastEvent: "留低過一個秘密交易" };
    }
    return { stance: "wary", lastEvent: "喺雨夜擦身而過" };
  }

  if (npcId === "godslayer") {
    if (addedImp.includes("killed_by_godslayer") || threatDelta >= 14) {
      return { stance: "hostile", lastEvent: "同白銀長矛正面對峙" };
    }
    if (isExplicitFriendly) {
      return { stance: "friendly", lastEvent: "令獵團動搖過殺意" };
    }
    if (Number(fx.power) <= -12) {
      return { stance: "indebted", lastEvent: "繳出過力量換喘息" };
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

        // 樹大招風 & 極端業力／高殺機針對加權
        if ((Number(run.stats.power) || 0) >= 85 && TALL_POPPY_CARDS.has(card.id)) {
          w *= 2.2;
        }
        if ((Number(run.stats.threat) || 0) >= 72 && (["C091", "C092", "C094", "C098"].includes(card.id) || TALL_POPPY_CARDS.has(card.id))) {
          w *= 2.5;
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
  // 僅首 3 段極微幅新手緩衝，其後全憑取捨與底牌
  if (!run.isImmortal && (Number(run.step) || 1) <= 3 && run.originId === "mortal_blank") {
    chance += 0.03;
  }
  if (Array.isArray(run.tags)) {
    if (run.tags.includes("#凡人本心") && check.stat === "consciousness") chance += 0.12;
    if (run.tags.includes("#雙重宿命")) chance += 0.08;
  }
  if (Array.isArray(check.bonuses)) {
    check.bonuses.forEach((b) => {
      if (checkCondition(b.when, run, meta)) {
        chance += Number(b.add) || 0;
      }
    });
  }
  return clamp(chance, Number(check.min ?? 0.12), Number(check.max ?? 0.90));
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
    const res = applyOutcome(run, meta, chosenOutcome, view, rng, {
      trumpTriggered,
      cardId: card.id,
      choiceId: choice.id
    });
    return {
      kind: "outcome",
      passed,
      chance: Math.round(chance * 100),
      ...res
    };
  }

  // 直接結果
  if (choice.outcome) {
    const res = applyOutcome(run, meta, choice.outcome, view, rng, {
      trumpTriggered,
      cardId: card.id,
      choiceId: choice.id
    });
    return {
      kind: "outcome",
      ...res
    };
  }

  return { kind: "error", reason: "EMPTY_CHOICE" };
}

function ensureUnlockReasons(meta) {
  if (!meta.unlockReasons || typeof meta.unlockReasons !== "object") {
    meta.unlockReasons = { titles: {}, destinies: {} };
  }
  if (!meta.unlockReasons.titles || typeof meta.unlockReasons.titles !== "object") {
    meta.unlockReasons.titles = {};
  }
  if (!meta.unlockReasons.destinies || typeof meta.unlockReasons.destinies !== "object") {
    meta.unlockReasons.destinies = {};
  }
  return meta.unlockReasons;
}

export function evaluateTitles(run, meta, ctx = {}) {
  const newlyUnlocked = [];
  const reasons = ensureUnlockReasons(meta);
  const grant = (tid, reasonText) => {
    const base = TITLES_BY_ID[tid];
    if (!base) return;
    if (!meta.unlockedTitles.includes(tid)) {
      const cleanReason = String(reasonText || base.hint || base.desc || "達成指定壯舉").trim();
      meta.unlockedTitles.push(tid);
      reasons.titles[tid] = cleanReason;
      newlyUnlocked.push({ ...base, reason: cleanReason });
    }
  };

  const flags = run.flags || {};
  const tags = run.tags || [];
  const step = Number(run.step) || 0;
  const peakThreat = Number(flags.peakThreat) || Number(run.stats.threat) || 0;
  const dualStreak = Math.max(Number(flags.dualDangerStreak) || 0, Number(flags.maxDualDangerStreak) || 0);
  const inqSteps = Number(flags.inquisitionSurvivedSteps) || 0;
  const eid = ctx.endingId || run.endingId || "";
  const isFinalizing = Boolean(eid);

  if (Array.isArray(ctx.explicitTitles)) {
    ctx.explicitTitles.forEach((tid) => {
      if (tid === "T26" && (meta.counters.dreamAuctionBids || 0) >= 3) {
        grant("T26", "累計於午夜夢境拍賣會競標成交 3 次");
      } else if (tid === "T30" && (meta.counters.mysteryPotionsDrunk || 0) >= 3) {
        grant("T30", "累計飲下 3 次未知秘藥仍安然生還");
      }
    });
  }

  // 里程碑
  if (step >= 10 || (Number(meta.totalRuns) || 0) >= 3) {
    grant("T01", step >= 10 ? `單世撐過第 ${step} 段仍企穩腳跟` : "累計走完三世輪迴");
  }
  if (run.age >= 150 || meta.maxAgeReached >= 150) {
    grant("T02", `單世活到 ${Math.max(run.age, meta.maxAgeReached)} 歲高齡`);
  }
  if ((Number(meta.totalRuns) || 0) >= 10) {
    grant("T03", "累計完成十世輪迴");
  }
  if ((Number(run.causalCardsTriggered) || 0) >= 5 && step >= 10) {
    grant("T04", `單世引動 ${run.causalCardsTriggered} 次因果連鎖並撐過第 10 段`);
  }
  const dt = meta.deathTypes || [];
  if (["old_age", "killed", "debt", "collapse"].every((k) => dt.includes(k))) {
    grant("T05", "歷盡老去、被殺、收債與心神崩潰四種歸宿");
  }
  if ((meta.unlockedEndings || []).length >= 20) {
    grant("T06", "集齊全部 20 條命運終局");
  }

  // 王權與江湖（高門檻、記憶點強）
  if (tags.includes("#影之盟友") && ((peakThreat <= 40 && step >= 12) || flags.shadowEscape)) {
    grant(
      "T09",
      flags.shadowEscape
        ? "於刺客血色圍剿中憑暗影伏筆脫身"
        : `結交暗影公會並保持殺機未超 40（峰值 ${peakThreat}）走完第二幕`
    );
  }
  if (tags.includes("#白塔公敵") && flags.inquisitionBreakout && inqSteps >= 3) {
    grant("T10", "背負 #白塔公敵 在審判庭圍剿中正面突圍並活過三段");
  }
  if (tags.includes("#聖劍覺醒") && flags.swordTrialWon) {
    grant("T11", "通過破曉劍靈心智試煉，令聖劍真正認主覺醒");
  }
  if (dualStreak >= 4) {
    grant("T12", `於兩項狀態同時瀕危的絕境下連撐 ${dualStreak} 段而不倒`);
  }
  if (flags.plagueCured && step >= 8) {
    grant("T13", "於灰霧瘟疫城斬殺噬時蟲並安然活過該幕");
  }

  // 惡魔與深淵
  if (ctx.clearedDemonContract || (flags.clearedDemonThisRun && !tags.includes("#惡魔契約"))) {
    grant("T14", "背負深淵血契後成功洗清債務並全身而退");
  }
  if (flags.cheatedDemonThisRun && step >= 10) {
    grant("T15", "於深淵賭坊瞞天過海贏過惡魔並撐至第 10 段");
  }
  if (flags.ghostShipConquered && step >= 8) {
    grant("T18", "於迷霧幽靈船反制船長或超度全船並撐過第 8 段");
  }

  // 奇幻與意識
  if (run.isImmortal && (Number(run.immortalSteps) || 0) >= 3) {
    grant("T19", `踏入永生紀元並於不朽歲月中存活 ${run.immortalSteps} 段`);
  }
  if ((Number(run.ageReversedTotal) || 0) >= 20 && step >= 8) {
    grant("T21", `單世逆轉光陰累計 ${run.ageReversedTotal} 年仍存活至後段`);
  }
  if (
    (tags.includes("#龍鱗庇護") && step >= 12) ||
    Boolean(flags.dragonSavedLife)
  ) {
    grant(
      "T23",
      flags.dragonSavedLife
        ? "憑銀龍護心鱗硬擋致命一擊並存活"
        : "護住銀龍護心鱗安然走完第二幕"
    );
  }
  if (tags.includes("#自然賜福") && step >= 12 && peakThreat <= 40) {
    grant("T24", `身負 #自然賜福 並保持殺機未超 40（峰值 ${peakThreat}）走完第二幕`);
  }
  if (flags.elderResisted && step >= 12) {
    grant("T25", "直面古神低語事件鏈仍守住清醒行至第 12 段");
  }
  if ((meta.counters.dreamAuctionBids || 0) >= 3) {
    grant("T26", "累計於午夜夢境拍賣會競標成交 3 次");
  }
  if (flags.mirrorConquered && step >= 10) {
    grant("T29", "於鏡之城擊破另一個自己並撐過第 10 段");
  }
  if ((meta.counters.mysteryPotionsDrunk || 0) >= 3) {
    grant("T30", "累計飲下 3 次未知秘藥仍安然生還");
  }

  // 終局專屬稱號（僅於實際達成對應結局時授予）
  if (isFinalizing) {
    if (eid === "E13") grant("T07", "於第三幕以正業力與高權能達成《黃金盛世・賢王歸位》");
    if (eid === "E04") grant("T08", "於王座終局以鐵腕統治迎來《血染王座・眾叛親離》");
    if (eid === "E15") grant("T16", "歷經輪迴試煉於第三幕達成《斬魔登神・重寫命運》");
    if (eid === "E14") grant("T17", "於深淵最終之戰硬拚奪下王座達成《深淵新王》");
    if (eid === "E10") grant("T20", "永生之軀遭白銀長矛獵團終結");
    if (eid === "E17") grant("T22", "於時間裂隙與平行自我重合達成《時間閉環》");
    if (eid === "E18") grant("T27", "將永生之光分予世人達成《薪火傳承》");
    if (eid === "E16" || eid === "E19") {
      grant("T28", eid === "E19" ? "點燃歷代意識達成《創世大爆炸》" : "超越血肉飛昇星海達成《意識飛昇》");
    }
  }
  if (flags.astralCouncilVisited && (Number(meta.totalRuns) || 0) >= 1) {
    grant("T28", "歷經輪迴後親臨星界議會並全身而退");
  }

  return newlyUnlocked;
}

export function evaluateDestinies(run, meta, ctx = {}) {
  if (!meta.unlockedDestinies || !Array.isArray(meta.unlockedDestinies)) {
    meta.unlockedDestinies = [];
  }
  const reasons = ensureUnlockReasons(meta);
  const newlyUnlocked = [];
  const flags = run.flags || {};
  const tags = run.tags || [];
  const eid = ctx.endingId || run.endingId || "";
  const isFinalizing = Boolean(eid);
  const step = Number(run.step) || 0;
  const peakThreat = Number(flags.peakThreat) || Number(run.stats.threat) || 0;

  // 單世最多只透過中途覺醒解鎖 1 個前世宿命，避免一世大平賣
  const grant = (did, reasonText) => {
    const base = DESTINIES_BY_ID[did];
    if (!base) return false;
    if (meta.unlockedDestinies.includes(did)) return false;
    if (!isFinalizing && flags.destinyUnlockedThisRun) return false;
    if (newlyUnlocked.length >= 1) return false;
    const cleanReason = String(reasonText || base.unlockHint || "達成對應命運考驗").trim();
    meta.unlockedDestinies.push(did);
    reasons.destinies[did] = cleanReason;
    if (!isFinalizing) {
      if (!run.flags || typeof run.flags !== "object") run.flags = {};
      run.flags.destinyUnlockedThisRun = true;
    }
    newlyUnlocked.push({ ...base, reason: cleanReason });
    return true;
  };

  if (["E04", "E13"].includes(eid) || (tags.includes("#王權血脈") && step >= 11)) {
    grant("exiled_throne", eid ? "親手走過王座終局，將王權殘脈刻入輪迴" : `攜帶 #王權血脈 熬過風暴行至第 ${step} 段`);
  }
  if (
    step >= 12 &&
    (tags.includes("#自由意志") ||
      !["#影之盟友", "#王權血脈", "#星火先知", "#海盜盟約"].some((t) => tags.includes(t)))
  ) {
    grant(
      "wasteland_wanderer",
      tags.includes("#自由意志")
        ? `堅持 #自由意志 孤身行至第 ${step} 段`
        : `無盟無援獨自熬至第 ${step} 段`
    );
  }
  if (tags.includes("#秘術感知") && step >= 10) {
    grant("forbidden_apprentice", `以 #秘術感知 撐過禁忌風暴行至第 ${step} 段`);
  }
  if (
    ((tags.includes("#命運賭徒") || flags.cheatedDemonThisRun) && step >= 10) ||
    (flags.fateFlipWon && step >= 9)
  ) {
    grant(
      "abyss_gambler",
      flags.fateFlipWon
        ? `於賭命翻牌贏下大吉並存活至第 ${step} 段`
        : `於深淵賭局留名並撐過第 ${step} 段`
    );
  }
  if (tags.includes("#星辰火種") && step >= 10) {
    grant("astral_phantom", `懷抱 #星辰火種 歷經風霜行至第 ${step} 段`);
  }
  if ((tags.includes("#夢境織網") || tags.includes("#預知之眼")) && step >= 10 && peakThreat <= 78) {
    grant("dream_weaver", `憑夢境與預知之線守住自我行至第 ${step} 段`);
  }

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

  // 2. 年歲自然推進（凡人每步 3–5 年；逆轉光陰超出 16 歲轉化為壽元上限，凡人壽限軟上限 98 歲）
  const prevAge = run.age;
  const prevMaxAge = run.maxAge;
  const isRewind = typeof fx.ageDelta === "number" && fx.ageDelta < 0;
  let naturalAgeGain = 0;
  if (!fx.skipNaturalAging && !isRewind) {
    naturalAgeGain = run.isImmortal ? randomInt(10, 30, rng) : randomInt(3, 5, rng);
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
    run.maxAge = clamp(run.maxAge + totalMaxAgeDelta, 35, 98);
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

  // 7. 記錄四位核心 NPC 今世關係（嚴格帶入 choiceId 與記仇旗標）
  const npcId = cardView && CORE_NPC_CARD_MAP[cardView.id];
  if (npcId) {
    if (!run.npcRelations || typeof run.npcRelations !== "object") run.npcRelations = {};
    const prev = run.npcRelations[npcId] || { met: 0, stance: "wary", lastEvent: "", lastCardTitle: "", lastStep: 0, betrayed: false, betrayalNote: "" };
    if (!run.flags || typeof run.flags !== "object") run.flags = {};
    const upd = computeNpcUpdate(npcId, fx, {
      addedTags,
      addedImprints,
      clearedDemonContract,
      cardId: (opts && opts.cardId) || (cardView && cardView.id) || "",
      choiceId: (opts && opts.choiceId) || "",
      prevRel: prev,
      flags: run.flags
    });
    run.npcRelations[npcId] = {
      met: (Number(prev.met) || 0) + 1,
      stance: upd.stance,
      lastEvent: upd.lastEvent,
      lastCardTitle: cardView.title || cardView.id,
      lastStep: run.step,
      betrayed: Boolean(upd.betrayed || prev.betrayed),
      betrayalNote: upd.betrayalNote || prev.betrayalNote || ""
    };
  }

  // 8. 樹大招風與神忌／力量反噬
  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  let endingId = fx.ending || "";
  let causeCode = endingId ? "explicit_card" : "";
  let tallPoppyTriggered = false;
  let powerOverloadFatal = false;
  if (!endingId && run.stats.power >= 85) {
    tallPoppyTriggered = true;
    const backlash = randomInt(5, 9, rng);
    const prevT = run.stats.threat;
    run.stats.threat = clamp(prevT + backlash, 0, 100);
    statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
    notes.push(`樹大招風：權能震懾各方引來忌憚，殺機額外 +${backlash}`);
  }
  if (!endingId && run.stats.power >= 100) {
    const prevOverload = Number(run.flags.powerOverloadSteps) || 0;
    const powerGainNow = Number(fx.power) || 0;
    if (prevOverload === 0 && powerGainNow <= 20) {
      run.flags.powerOverloadSteps = 1;
      const prevT = run.stats.threat;
      const prevM = run.stats.consciousness;
      run.stats.threat = clamp(prevT + 16, 0, 100);
      run.stats.consciousness = clamp(prevM - 10, 0, 100);
      statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
      statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - prevM);
      notes.push("神忌反噬：權能滿溢（100）引動天地忌憚，殺機急升、心神受震！若未能迅速壓低鋒芒，必遭反噬滅頂！");
    } else {
      powerOverloadFatal = true;
    }
  } else if (run.stats.power < 100) {
    run.flags.powerOverloadSteps = 0;
  }

  // 8b. 追蹤高門檻稱號成就指標
  run.flags.peakThreat = Math.max(Number(run.flags.peakThreat) || 0, run.stats.threat);
  if (clearedDemonContract) run.flags.clearedDemonThisRun = true;
  if (run.tags.includes("#白塔公敵")) {
    run.flags.inquisitionSurvivedSteps = (Number(run.flags.inquisitionSurvivedSteps) || 0) + 1;
    if (cardView && (cardView.id === "C094" || cardView.id === "C124")) {
      run.flags.inquisitionBreakout = true;
    }
  }
  const dangerNow = evaluateDangerState(run);
  if (dangerNow.severeCount >= 2) {
    run.flags.dualDangerStreak = (Number(run.flags.dualDangerStreak) || 0) + 1;
    run.flags.maxDualDangerStreak = Math.max(Number(run.flags.maxDualDangerStreak) || 0, run.flags.dualDangerStreak);
  } else {
    run.flags.dualDangerStreak = 0;
  }

  // 9. 最高壽元更新
  if (run.age > meta.maxAgeReached) {
    meta.maxAgeReached = run.age;
  }

  // 10. 檢查雙向走鋼絲結局與銳利化保命底牌
  if (!endingId) {
    if (powerOverloadFatal) {
      causeCode = "power_100";
      endingId = run.isImmortal
        ? "E10"
        : run.tags.includes("#王權血脈")
          ? "E04"
          : run.tags.includes("#白塔公敵")
            ? "E07"
            : "E03";
    } else if (run.stats.threat >= 100) {
      if (run.tags.includes("#龍鱗庇護")) {
        run.tags = run.tags.filter((t) => t !== "#龍鱗庇護");
        removedTags.push("#龍鱗庇護");
        run.flags.dragonSavedLife = true;
        run.stats.threat = 76;
        run.stats.consciousness = clamp(run.stats.consciousness - 8, 0, 100);
        statDeltas.consciousness = (statDeltas.consciousness || 0) - 8;
        trumpTriggered = { type: "dragon", title: "銀龍護鱗・硬擋死劫", source: "#龍鱗庇護" };
        notes.push("銀龍鱗甲碎裂替你擋下致命一擊，但局勢仍然兇險！");
      } else if (run.tags.includes("#假國王替死鬼")) {
        run.tags = run.tags.filter((t) => t !== "#假國王替死鬼");
        removedTags.push("#假國王替死鬼");
        run.stats.threat = 76;
        run.stats.consciousness = clamp(run.stats.consciousness - 8, 0, 100);
        statDeltas.consciousness = (statDeltas.consciousness || 0) - 8;
        trumpTriggered = { type: "shadow", title: "替死金蟬・偷天換日", source: "#假國王替死鬼" };
        notes.push("王座上嘅假國王替你挨咗致命刺殺，暗處追兵仍未遠去！");
      } else if (meta.imprints.includes("spark_legacy") && !run.flags.sparkSaved) {
        run.flags.sparkSaved = true;
        run.stats.threat = 76;
        run.stats.consciousness = clamp(run.stats.consciousness - 8, 0, 100);
        statDeltas.consciousness = (statDeltas.consciousness || 0) - 8;
        trumpTriggered = { type: "star", title: "星火死士・絕境救援", source: "spark_legacy" };
        notes.push("星火教團死士於絕境現身掩護你突圍！");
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
    } else if (run.stats.consciousness >= 100) {
      causeCode = "mind_100";
      endingId = "E09";
    } else if (run.stats.power <= 0) {
      causeCode = "power_0";
      endingId = "E03";
    } else if (run.stats.karma >= 100) {
      causeCode = "karma_pos_100";
      endingId = "E07";
    } else if (run.stats.karma <= -100) {
      causeCode = "karma_neg_100";
      endingId = "E05";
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

  if (code === "mind_100") {
    return {
      warningText: `然而意識已膨脹至 100 極限！過於徹底的清醒令你直視不可名狀之真相，自我邊界正急速消融……`,
      causeSummary: `意識滿溢至 100，看透超越凡軀所能承載的禁忌真相，最終被深界同化消融。`
    };
  }

  if (code === "power_0") {
    return {
      warningText: `然而權能跌至 0……失去最後自保之力的你，喺暗湧四伏嘅亂世瞬間成為待宰羔羊……`,
      causeSummary: `權能歸零（0），徹底失去自保與震懾之力，最終喺亂世暗巷中橫死。`
    };
  }

  if (code === "power_100") {
    return {
      warningText: `然而權能滿溢至 100 已久！過盛鋒芒終引來天地神忌與各方聯手反噬，再無餘地退縮……`,
      causeSummary: `權能達 100 觸發「神忌／反噬」危機後未能壓低鋒芒，終遭力量反噬與天下圍剿。`
    };
  }

  if (code === "karma_pos_100") {
    return {
      warningText: `然而業力已飆至 +100 極端！過分刺目嘅純白光輝令狂熱信徒與聖座將你奉上祭壇……`,
      causeSummary: `業力達 +100 極端正向，淪為狂熱殉道與神聖秩序獻祭的祭品。`
    };
  }

  if (code === "karma_neg_100") {
    return {
      warningText: `然而業力已沉至 -100 深底！人性最後一絲餘溫熄滅，深淵徹底奪走咗你嘅名字與自我……`,
      causeSummary: `業力沉底至 -100 極端負向，徹底墮入深淵失去自我，靈魂永囚。`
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
  const isThreat = ["threat_100", "power_100", "power_0"].includes(causeCode) || ["E03", "E04", "E05", "E07", "E10"].includes(endingId);
  const isMind = ["mind_0", "mind_100"].includes(causeCode) || ["E08", "E09", "E11"].includes(endingId);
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
  const threat = Number(run.stats.threat) || 0;
  const highThreat = threat >= 50;
  const tallPoppy = (Number(run.stats.power) || 0) >= 82;
  // 兩次突襲之間至少間隔 3 段正常路程（step - lastAmbush >= 4）
  if (step < 4 || (!highThreat && !tallPoppy) || (lastAmbush > 0 && step - lastAmbush < 4)) {
    return null;
  }

  let chance = 0.38;
  if (threat >= 68) chance += 0.18;
  if (threat >= 82) chance += 0.22;
  if (tallPoppy && highThreat) chance += 0.08;
  chance = Math.min(0.78, chance);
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
  const cardId = pf.cardId;
  const choiceId = pf.choiceId;
  if (tier === "great") {
    if (!run.flags || typeof run.flags !== "object") run.flags = {};
    run.flags.fateFlipWon = true;
  }
  run.pendingFateFlip = null;

  const res = applyOutcome(run, meta, selectedOutcome, view, rng, { trumpTriggered, cardId, choiceId });
  return {
    kind: "outcome",
    fateTier: tier,
    ...res
  };
}
