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
  ENDINGS_BY_ID,
  REINCARNATION_TRUTH_CLUES,
  FATE_RELICS,
  FATE_RELICS_BY_TAG,
  RELIC_SYNERGIES,
  RELIC_SYNERGIES_BY_ID,
  SOUL_CHARACTERS,
  SOUL_CHARACTERS_BY_ID,
  TRUTH_FRAGMENTS,
  TRUTH_FRAGMENTS_BY_ID
} from "./data-meta.js?v=20261229g";
import { createIdleRunSnapshot, toArray } from "./cloud.js?v=20261229g";
import { CARD_VISUALS } from "./visuals.js?v=20261229g";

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

// ---------- 核心 NPC 記憶映射（保留舊有同世重逢 + 強化 4 大靈魂角色跨世記憶） ----------
export const SOUL_CHAR_CARD_MAP = {
  // 白塔聖女
  C040: "saintess",
  C071: "saintess",
  C127: "saintess",
  C128: "saintess",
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
  C129: "demon",
  C130: "demon",
  // 鐵面將軍
  C020: "general",
  C027: "general",
  C063: "general",
  C131: "general",
  C132: "general",
  // 白塔審判庭長
  C061: "inquisitor",
  C062: "inquisitor",
  C067: "inquisitor",
  C069: "inquisitor",
  C094: "inquisitor",
  C124: "inquisitor",
  C133: "inquisitor",
  C134: "inquisitor"
};

export const SOUL_TIER_CARDS = {
  saintess: { 2: "C127", 3: "C128" },
  demon: { 2: "C129", 3: "C130" },
  general: { 2: "C131", 3: "C132" },
  inquisitor: { 2: "C133", 3: "C134" }
};

export const SOUL_CHOICE_ATTITUDES = {
  saintess: {
    c40_blade: { attitude: "defeated", note: "強行逼壓聖堂異變" },
    c40_slay: { attitude: "betrayed", note: "親手斬殺被附身嘅聖女" },
    c40_d_lie: { attitude: "betrayed", note: "欺瞞聖堂並背棄誓約" },
    c40_d_sign: { attitude: "secret", note: "於聖堂簽下禁忌血約" },
    c71_escort: { attitude: "saved", note: "護送聖女走過風雪石道" },
    c71_e_spark: { attitude: "saved", note: "以星火守護聖女最後遺願" },
    c71_e_burial: { attitude: "allied", note: "親手安葬並守住聖女祕密" },
    c71_free: { attitude: "allied", note: "還她自由不再困於白塔" },
    c71_steal: { attitude: "betrayed", note: "奪走聖女最後遺物" }
  },
  demon: {
    c35_tower: { attitude: "betrayed", note: "將惡魔之子出賣俾白塔審判庭" },
    c31_rip: { attitude: "betrayed", note: "偷撕血契免責條款反咬一口" },
    c32_cheat: { attitude: "betrayed", note: "喺深淵骰局出千算計" },
    c32_expose: { attitude: "betrayed", note: "當眾掀翻賭桌揭發作弊" },
    c40_slay: { attitude: "betrayed", note: "喺聖堂斬斷惡魔寄體" },
    c40_d_lie: { attitude: "betrayed", note: "對深淵口頭失信欺瞞" },
    c43_assassinate: { attitude: "betrayed", note: "喺惡魔議會暗殺主戰派魔爵" },
    c91_f_all: { attitude: "defeated", note: "揮刃劈斷討債鎖鏈正面反抗" },
    c91_f_flee: { attitude: "betrayed", note: "硬撐破窗逃脫賴帳" },
    c111_slay_god: { attitude: "defeated", note: "高舉聖劍斬向深淵本源" },
    c111_u_all: { attitude: "defeated", note: "強奪熔岩王座篡位" },
    c35_teach: { attitude: "saved", note: "暗中庇護惡魔之子" },
    c35_h_cloak: { attitude: "saved", note: "用披風遮掩惡魔之子逃過追捕" },
    c35_h_decoy: { attitude: "allied", note: "設計調虎離山留下一份人情" },
    c43_dirt: { attitude: "allied", note: "於深淵議會聯手交換情報" },
    c43_ab_quiet: { attitude: "allied", note: "低調達成暗盟" }
  },
  general: {
    c20_ally: { attitude: "allied", note: "答應與鐵面將軍並肩兵變" },
    c20_a_spare: { attitude: "saved", note: "兵變時留住無辜殘卒性命" },
    c20_a_all: { attitude: "allied", note: "與將軍鐵腕平定王城" },
    c20_trap: { attitude: "betrayed", note: "設局反噬鐵面將軍" },
    c20_report: { attitude: "betrayed", note: "向朝廷告發鐵面將軍兵變" },
    c27_duel: { attitude: "defeated", note: "城牆外正面迎擊死士鐵騎" },
    c27_d_power: { attitude: "defeated", note: "以強橫武力逼退軍陣" },
    c27_d_wit: { attitude: "secret", note: "識破圍城陣勢暗藏嘅重複規律" },
    c63_duel: { attitude: "defeated", note: "於修道院與墮落聖騎士決鬥" },
    c63_d_counter: { attitude: "defeated", note: "精準反制鐵甲重劍" },
    c63_d_spare: { attitude: "saved", note: "劍下留情未取舊將性命" },
    c63_awaken: { attitude: "saved", note: "喚醒騎士失落嘅舊日記憶" },
    c63_sneak: { attitude: "allied", note: "暗中讓道避開無謂血戰" }
  },
  inquisitor: {
    c61_breakout: { attitude: "defeated", note: "從白塔審判庭正面殺出重圍" },
    c61_free_angel: { attitude: "betrayed", note: "劫走白塔封禁嘅被囚存在" },
    c62_l_keep: { attitude: "secret", note: "隱匿告解室裡觸及禁忌嘅證詞" },
    c62_l_expose: { attitude: "defeated", note: "當眾掀開白塔秘聞" },
    c67_saint: { attitude: "allied", note: "與白塔聖座維持脆弱秩序" },
    c67_expose: { attitude: "betrayed", note: "喺金色長廊揭破審判庭偽善" },
    c67_e_public: { attitude: "betrayed", note: "公開撕裂白塔威信" },
    c67_e_deal: { attitude: "secret", note: "握住密卷與庭長私下交換籌碼" },
    c67_library: { attitude: "secret", note: "窺探白塔封印最底層嘅原卷" },
    c69_truth: { attitude: "secret", note: "喺心靈天平前直視失落記憶" },
    c69_t_face: { attitude: "secret", note: "硬扛天平審問觸及真相" },
    c69_cut: { attitude: "defeated", note: "一刀斬斷審判庭心靈天平" },
    c94_dirt: { attitude: "secret", note: "捏住審判庭把柄迫使退讓" },
    c94_fight: { attitude: "defeated", note: "於聖光山坡正面硬撼審判長" },
    c94_f_break: { attitude: "defeated", note: "衝破白銀騎士封鎖陣" },
    c124_break: { attitude: "defeated", note: "於關卡強行突破審判長攔截" },
    c124_submit: { attitude: "allied", note: "暫時低頭接受白塔監控" }
  }
};

export function createDefaultNpcMemory() {
  const out = {};
  SOUL_CHARACTERS.forEach((c) => {
    out[c.id] = {
      tier: 0,
      encounters: 0,
      lastRunMet: 0,
      lastCardTitle: "",
      lastAction: "",
      betrayed: false,
      betrayalReason: "",
      saved: false,
      allied: false,
      defeated: false,
      secretTouched: false,
      attitudes: []
    };
  });
  return out;
}

export function normalizeSoulMemoryEntry(raw, charId, imprints = [], truthFragments = []) {
  const base = {
    tier: 0,
    encounters: 0,
    lastRunMet: 0,
    lastCardTitle: "",
    lastAction: "",
    betrayed: false,
    betrayalReason: "",
    saved: false,
    allied: false,
    defeated: false,
    secretTouched: false,
    attitudes: []
  };
  const src = raw && typeof raw === "object" ? raw : {};
  const attitudes = [...new Set(toArray(src.attitudes).map(String).filter(Boolean))].slice(0, 8);
  let betrayed = Boolean(src.betrayed || attitudes.includes("betrayed"));
  let betrayalReason = String(src.betrayalReason || "").trim().slice(0, 80);
  let defeated = Boolean(src.defeated || attitudes.includes("defeated"));
  let saved = Boolean(src.saved || attitudes.includes("saved"));
  let allied = Boolean(src.allied || attitudes.includes("allied"));
  let secretTouched = Boolean(src.secretTouched || attitudes.includes("secret"));
  let tier = Math.max(0, Math.min(3, Math.floor(Number(src.tier) || 0)));
  let encounters = Math.max(0, Math.floor(Number(src.encounters) || 0));

  // 舊存檔印記自動補齊跨世因果，嚴格防止劇情穿幫
  if (charId === "demon") {
    if (imprints.includes("killed_demon")) {
      betrayed = true;
      defeated = true;
      if (!betrayalReason) betrayalReason = "前世曾親手斬斷惡魔化身";
      if (!attitudes.includes("betrayed")) attitudes.push("betrayed");
      encounters = Math.max(1, encounters);
      tier = Math.max(1, tier);
    } else if (imprints.includes("cheated_demon")) {
      betrayed = true;
      if (!betrayalReason) betrayalReason = "前世曾於深淵骰局出千賴帳";
      if (!attitudes.includes("betrayed")) attitudes.push("betrayed");
      encounters = Math.max(1, encounters);
      tier = Math.max(1, tier);
    }
  }

  const charDef = SOUL_CHARACTERS_BY_ID[charId];
  if (charDef && truthFragments.includes(charDef.fragmentId)) {
    tier = 3;
    secretTouched = true;
    encounters = Math.max(1, encounters);
  }

  return {
    tier,
    encounters,
    lastRunMet: Math.max(0, Math.floor(Number(src.lastRunMet) || 0)),
    lastCardTitle: String(src.lastCardTitle || "").slice(0, 36),
    lastAction: String(src.lastAction || "").slice(0, 60),
    betrayed,
    betrayalReason,
    saved,
    allied,
    defeated,
    secretTouched,
    attitudes
  };
}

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
  C129: "demon",
  C130: "demon",
  // 白塔聖女
  C040: "saintess",
  C071: "saintess",
  C127: "saintess",
  C128: "saintess",
  // 鐵面將軍
  C020: "general",
  C027: "general",
  C063: "general",
  C131: "general",
  C132: "general",
  // 白塔審判庭長
  C061: "inquisitor",
  C062: "inquisitor",
  C067: "inquisitor",
  C069: "inquisitor",
  C094: "inquisitor",
  C124: "inquisitor",
  C133: "inquisitor",
  C134: "inquisitor",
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
  saintess: {
    name: "白塔聖女",
    lines: {
      friendly: "「鐘聲隔唔住熟悉嘅步聲。上次喺{lastCard}{lastEvent}，我仲記得你手上留低嗰點微光。」",
      wary: "「第 {count} 次見面喇。上次喺{lastCard}{lastEvent}，你今次仲敢唔敢聽真話？」",
      hostile: "「……係你。上次喺{lastCard}{lastEvent}之後，聖堂嗰盞白燈到今日都仲唔肯重燃。」",
      indebted: "「上次喺{lastCard}{lastEvent}，你守住咗我唔敢講出口嘅名。」"
    },
    crossLines: {
      friendly: "「你竟然帶住前世嘅溫度返嚟……上一次{lastEvent}，我一直等緊你再次經過呢座白塔。」",
      wary: "「前世嘅風雪未散，今世又撞見你。上次喺{lastCard}{lastEvent}，今次唔知你會企喺邊一邊？」",
      hostile: "「唔好裝作唔記得我。前世喺{lastCard}，你曾經{lastEvent}——忘憶鐘洗唔走我記住嘅寒意。」",
      indebted: "「前世受過你一份庇護（{lastEvent}）。今次如果聖堂鐘響，我會替你留一條暗路。」"
    }
  },
  demon: {
    name: "十字路口惡魔",
    lines: {
      friendly: "「咦？又係你啊！上次喺{lastCard}，我哋{lastEvent}，今日唔知仲有冇得再傾多一單？」",
      wary: "「第 {count} 次撞見你囉。上次喺{lastCard}{lastEvent}，今次你條靈魂又諗緊啲咩花招？」",
      hostile: "「嘖，冤家路窄！上次喺{lastCard}{lastEvent}嗰筆帳，我仲幫你留住喺紅皮冊入面啊。」",
      indebted: "「哎呀，我嘅熟客！上次喺{lastCard}{lastEvent}，今日應該係嚟傾下期條款定係加碼？」"
    },
    crossLines: {
      friendly: "「哈哈，你仲肯返嚟搵舊拍檔？前世喺{lastCard}{lastEvent}，呢筆人情我一路留到今世。」",
      wary: "「換咗副皮囊又想嚟路口行一轉？前世喺{lastCard}{lastEvent}，今次開價前最好諗清楚先。」",
      hostile: "「冷笑乜？你當紅皮帳冊會隨你死一次就清零？前世喺{lastCard}，你{lastEvent}——今世仲敢當無事發生？」",
      indebted: "「前世你{lastEvent}，我差啲唔記得自己原來仲欠個人情。講啦，今世想套咩料？」"
    }
  },
  general: {
    name: "鐵面將軍",
    lines: {
      friendly: "「營火仲熱。上次喺{lastCard}{lastEvent}，喺呢場無休止嘅戰局入面，你算係難得嘅同袍。」",
      wary: "「今世第 {count} 次撞見你嘅劍氣。上次喺{lastCard}{lastEvent}，你條路究竟偏向邊面軍旗？」",
      hostile: "「鐵面下面睇得分明。上次喺{lastCard}{lastEvent}，我把劍未算忘記嗰筆帳。」",
      indebted: "「上次喺{lastCard}{lastEvent}，你救落嘅唔止一條兵命。」"
    },
    crossLines: {
      friendly: "「我唔會認錯並肩守過牆頭嘅眼神。前世喺{lastCard}{lastEvent}，今場重演嘅仗，仲肯唔肯再陪我打？」",
      wary: "「換咗個年紀、換咗把劍，行路嘅停頓卻一模一樣。前世喺{lastCard}{lastEvent}，你究竟記唔記得呢條戰線？」",
      hostile: "「前世喺{lastCard}，你曾經{lastEvent}！就算霧氣抹走其他人記憶，我鐵面下面嘅傷疤仲替你記實。」",
      indebted: "「前世欠你一條性命（{lastEvent}）。今世如果城門失守，我替你擋最後一陣。」"
    }
  },
  inquisitor: {
    name: "白塔審判庭長",
    lines: {
      friendly: "「天平難得平穩一息。上次喺{lastCard}{lastEvent}，你算係少數明白秩序重量嘅旅人。」",
      wary: "「第 {count} 次被帶到天平面前。上次喺{lastCard}{lastEvent}，審判庭嘅卷宗仲未合上。」",
      hostile: "「異端嘅名字寫咗一次就洗唔甩。上次喺{lastCard}{lastEvent}，今次唔再容你走脫。」",
      indebted: "「上次喺{lastCard}{lastEvent}，算我破例替你壓住咗一頁控罪。」"
    },
    crossLines: {
      friendly: "「白塔檔案只記罪名，卻記唔住你點解又準時返嚟。前世喺{lastCard}{lastEvent}，今日我破例聽你講多一句。」",
      wary: "「前世喺{lastCard}{lastEvent}，呢次換副身軀又走入審判席？你到底係異數，定係織機故意留低嘅考題？」",
      hostile: "「前世喺{lastCard}，你{lastEvent}——就算過咗一次輪迴，異端卷宗依然用最濃嘅黑墨刻住你。」",
      indebted: "「前世你守住過天平未倒（{lastEvent}），今世我唔會第一時間鎖死你雙手。」"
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

export function classifyPastLifeEcho({ endingId = "", causeCode = "", finalAge = 0, karma = 0 } = {}) {
  const eid = String(endingId || "E01");
  const code = String(causeCode || "");
  if (code === "power_100") {
    return { archetype: "權能反噬的狂王", deathPhrase: "因為權能爆頂引來神忌與天下圍剿", coreImprint: "tyrant_overthrown" };
  }
  if (code === "power_0") {
    return { archetype: "失勢殞落的殘影", deathPhrase: "因為權能耗盡而在亂世暗巷橫死", coreImprint: "betrayed_shadow" };
  }
  if (code === "karma_pos_100") {
    return { archetype: "高業力殉道者", deathPhrase: "因為業力過盛而被狂熱秩序奉上祭壇", coreImprint: "spark_legacy" };
  }
  if (code === "karma_neg_100" || eid === "E05") {
    return {
      archetype: "深淵墮落者",
      deathPhrase: eid === "E05" ? "因為血契到期而被深淵鎖鏈拖入永夜" : "因為業力沉底徹底墮入深淵失去自我",
      coreImprint: "demon_debt_claimed"
    };
  }
  if (code === "mind_100") {
    return { archetype: "直視真相的消融者", deathPhrase: "因為意識滿溢看透禁忌而被深界吞噬", coreImprint: "time_looped" };
  }
  if (code === "mind_0" || eid === "E08" || eid === "E09" || eid === "E11") {
    return {
      archetype: "碎神迷失的亡魂",
      deathPhrase: eid === "E09" ? "因為聆聽古神低語過久而意識同化" : "因為心智耗盡而在虛空中崩解",
      coreImprint: "devoured_mirror"
    };
  }
  if (code === "threat_100" || eid === "E03" || eid === "E04" || eid === "E07" || eid === "E10") {
    if (eid === "E04") {
      return { archetype: "血座孤王的殘魂", deathPhrase: "因為殺機爆發而在王座前遭近衛圍殺", coreImprint: "tyrant_overthrown" };
    }
    if (eid === "E07") {
      return { archetype: "火刑架上的異端", deathPhrase: "因為與白塔審判庭為敵到底而步上火刑", coreImprint: "killed_demon" };
    }
    if (eid === "E10") {
      return { archetype: "銀矛貫心的不朽者", deathPhrase: "因為永生之軀被弒神者白銀長矛貫穿", coreImprint: "killed_by_godslayer" };
    }
    return { archetype: "暗刃伏屍的亡魂", deathPhrase: "因為殺機四伏而在雨夜暗巷遭仇家圍剿", coreImprint: "betrayed_shadow" };
  }
  if (eid === "E06") {
    return { archetype: "觸怒銀龍的貪徒", deathPhrase: "因為觸碰古龍逆鱗而被龍焰吞沒", coreImprint: "saved_dragon" };
  }
  if (code === "age_limit" || eid === "E01" || eid === "E02") {
    return {
      archetype: "油盡燈枯的長者",
      deathPhrase: "因為壽元耗盡而在黃昏裡悄然謝幕",
      coreImprint: Number(karma) >= 20 ? "golden_king" : "time_looped"
    };
  }
  const epicMap = {
    E12: { archetype: "見證星滅的孤旅者", deathPhrase: "一路行至宇宙熄滅盡頭才化作微塵", coreImprint: "was_immortal" },
    E13: { archetype: "黃金盛世的舊王", deathPhrase: "在鐘樓禮讚中完成盛世才隱入輪迴", coreImprint: "golden_king" },
    E14: { archetype: "深淵王座的舊主", deathPhrase: "踏平舊深淵後仍逃不過重啟之局", coreImprint: "killed_demon" },
    E15: { archetype: "破曉登神的舊星", deathPhrase: "以聖劍斬開永夜後選擇再試一世", coreImprint: "spark_legacy" },
    E16: { archetype: "高維星海的觀者", deathPhrase: "捨棄凡軀飛昇後又回望人間岔路", coreImprint: "time_looped" },
    E17: { archetype: "時間閉環的另一端", deathPhrase: "在鏡面湖裂隙將自己摺進無盡圓環", coreImprint: "time_looped" },
    E18: { archetype: "散盡星火的先知", deathPhrase: "把不朽微光分予萬民後沉入長夜", coreImprint: "spark_legacy" },
    E19: { archetype: "點燃新世的燼火", deathPhrase: "喺熱寂最後一秒點燃自己重開宇宙", coreImprint: "spark_legacy" },
    E20: { archetype: "寫下法則的舊影", deathPhrase: "合上造物主空白書頁後重新降臨", coreImprint: "devoured_mirror" }
  };
  if (epicMap[eid]) return epicMap[eid];
  return {
    archetype: finalAge >= 65 ? "油盡燈枯的長者" : "暗刃伏屍的亡魂",
    deathPhrase: "喺上一場未竟嘅選擇中落幕",
    coreImprint: "devoured_mirror"
  };
}

function getStatLabelZh(key) {
  return { consciousness: "意識", power: "權能", karma: "業力", threat: "殺機" }[key] || "權能";
}

function pickHighestStat(stats = {}) {
  const candidates = [
    { key: "consciousness", value: Number(stats.consciousness) || 0, raw: Number(stats.consciousness) || 0 },
    { key: "power", value: Number(stats.power) || 0, raw: Number(stats.power) || 0 },
    { key: "karma", value: Math.abs(Number(stats.karma) || 0), raw: Number(stats.karma) || 0 },
    { key: "threat", value: Number(stats.threat) || 0, raw: Number(stats.threat) || 0 }
  ];
  candidates.sort((a, b) => b.value - a.value);
  const top = candidates[0] || { key: "power", raw: 0 };
  return {
    highestStatKey: top.key,
    highestStatLabel: getStatLabelZh(top.key),
    highestStatValue: top.raw
  };
}

function normalizeEchoRecord(raw) {
  if (!raw || typeof raw !== "object") return null;
  const runNumber = Math.max(1, Number(raw.runNumber) || 1);
  const finalAge = Math.max(0, Number(raw.finalAge) || 0);
  const endingId = String(raw.endingId || "E01");
  const causeCode = String(raw.causeCode || "");
  const fallback = classifyPastLifeEcho({ endingId, causeCode, finalAge });
  const key = ["consciousness", "power", "karma", "threat"].includes(raw.highestStatKey)
    ? raw.highestStatKey
    : "power";
  const coreImprint = IMPRINTS_BY_ID[raw.coreImprint] ? raw.coreImprint : fallback.coreImprint;
  return {
    runNumber,
    finalAge,
    isImmortal: Boolean(raw.isImmortal),
    endingId,
    endingTitle: String(raw.endingTitle || (ENDINGS_BY_ID[endingId] && ENDINGS_BY_ID[endingId].title) || "未竟終局").slice(0, 48),
    causeCode,
    archetype: String(raw.archetype || fallback.archetype).slice(0, 28),
    deathPhrase: String(raw.deathPhrase || fallback.deathPhrase).slice(0, 64),
    highestStatKey: key,
    highestStatLabel: String(raw.highestStatLabel || getStatLabelZh(key)).slice(0, 8),
    highestStatValue: Number(raw.highestStatValue) || 0,
    coreTag: String(raw.coreTag || "").slice(0, 24),
    coreImprint,
    originName: String(raw.originName || "無名凡人").slice(0, 28),
    titleName: String(raw.titleName || "").slice(0, 28),
    createdAt: Math.max(0, Number(raw.createdAt) || Date.now())
  };
}

function synthesizeEchoFromArchive(rec) {
  if (!rec || typeof rec !== "object") return null;
  const snap = rec.finalSnapshot && typeof rec.finalSnapshot === "object" ? rec.finalSnapshot : {};
  const highest = pickHighestStat({
    consciousness: snap.consciousness ?? 60,
    power: snap.power ?? 50,
    karma: snap.karma ?? 0,
    threat: snap.threat ?? 30
  });
  const tags = toArray(rec.tags).map(String);
  const coreTag = tags.find((t) => !NEGATIVE_TAGS.includes(t)) || tags[0] || "";
  const endingId = String(rec.endingId || "E01");
  const cls = classifyPastLifeEcho({ endingId, causeCode: "", finalAge: Number(rec.finalAge) || 0, karma: Number(snap.karma) || 0 });
  return normalizeEchoRecord({
    runNumber: rec.runNumber || 1,
    finalAge: rec.finalAge || 0,
    isImmortal: Boolean(rec.isImmortal),
    endingId,
    endingTitle: rec.endingTitle || "",
    causeCode: "",
    archetype: cls.archetype,
    deathPhrase: cls.deathPhrase,
    ...highest,
    coreTag,
    coreImprint: cls.coreImprint,
    originName: rec.originName || "無名凡人",
    titleName: "",
    createdAt: rec.endedAt || Date.now()
  });
}

export function buildPastLifeEcho(run, meta, ending, causeCode = "", unlockedTitles = []) {
  const safeEnding = ending || ENDINGS_BY_ID.E01;
  const cls = classifyPastLifeEcho({
    endingId: safeEnding.id,
    causeCode,
    finalAge: run.age,
    karma: run.stats ? run.stats.karma : 0
  });
  const highest = pickHighestStat(run.stats || {});
  const tags = Array.isArray(run.tags) ? run.tags : [];
  const coreTag = tags.find((t) => !NEGATIVE_TAGS.includes(t)) || tags[0] || "";
  const equipped = meta.equippedTitleId && TITLES_BY_ID[meta.equippedTitleId] ? TITLES_BY_ID[meta.equippedTitleId].name : "";
  const latestTitle = Array.isArray(unlockedTitles) && unlockedTitles[0] ? unlockedTitles[0].name : "";
  return normalizeEchoRecord({
    runNumber: meta.totalRuns || 1,
    finalAge: run.age || 0,
    isImmortal: Boolean(run.isImmortal),
    endingId: safeEnding.id,
    endingTitle: safeEnding.title,
    causeCode: causeCode || "",
    archetype: cls.archetype,
    deathPhrase: cls.deathPhrase,
    ...highest,
    coreTag,
    coreImprint: cls.coreImprint,
    originName: run.originName || "無名凡人",
    titleName: latestTitle || equipped || "",
    createdAt: Date.now()
  });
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
    discoveredSynergies: [],
    selectedDestinyId: "",
    lastRunCards: [],
    lastRunTags: [],
    lastEndingId: "",
    lastEndingName: "",
    cardHistory: {},
    imprints: [],
    npcMemory: createDefaultNpcMemory(),
    truthFragments: [],
    deathTypes: [],
    counters: {
      dreamAuctionBids: 0,
      mysteryPotionsDrunk: 0,
      selfEchoSlain: 0
    },
    archive: [],
    pastLivesArchive: [],
    pastEchoes: [],
    selfSlayRecords: [],
    truthClues: [],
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
  let pastEchoes = toArray(raw.pastEchoes)
    .map((entry) => normalizeEchoRecord(entry))
    .filter(Boolean)
    .slice(0, 3);
  if (pastEchoes.length === 0 && (pastLivesArchive.length > 0 || archive.length > 0)) {
    const src = pastLivesArchive.length > 0 ? pastLivesArchive : archive;
    pastEchoes = src.slice(0, 3).map((rec) => synthesizeEchoFromArchive(rec)).filter(Boolean);
  }
  const selfSlayRecords = toArray(raw.selfSlayRecords)
    .filter((entry) => entry && typeof entry === "object")
    .slice(0, 10)
    .map((entry) => ({
      runNumber: Math.max(1, Number(entry.runNumber) || 1),
      targetRunNumber: Math.max(0, Number(entry.targetRunNumber) || 0),
      targetArchetype: String(entry.targetArchetype || "前世殘影").slice(0, 28),
      targetAge: Math.max(0, Number(entry.targetAge) || 0),
      step: Math.max(1, Number(entry.step) || 1),
      defeatedAt: Math.max(0, Number(entry.defeatedAt) || Date.now())
    }));
  const truthClues = [...new Set(toArray(raw.truthClues).map((s) => String(s || "").trim()).filter(Boolean))].slice(0, 6);
  const truthFragments = [
    ...new Set(toArray(raw.truthFragments).map(String).filter((id) => Boolean(TRUTH_FRAGMENTS_BY_ID[id])))
  ];
  const unlockedDestinies = [
    ...new Set(toArray(raw.unlockedDestinies).map(String).filter((id) => Boolean(DESTINIES_BY_ID[id])))
  ];
  const discoveredSynergies = [
    ...new Set(toArray(raw.discoveredSynergies).map(String).filter((id) => Boolean(RELIC_SYNERGIES_BY_ID[id])))
  ];
  const imprints = [...new Set(toArray(raw.imprints).map(String))];
  const rawNpcMem = raw.npcMemory && typeof raw.npcMemory === "object" ? raw.npcMemory : {};
  const npcMemory = { ...rawNpcMem };
  SOUL_CHARACTERS.forEach((c) => {
    npcMemory[c.id] = normalizeSoulMemoryEntry(rawNpcMem[c.id], c.id, imprints, truthFragments);
  });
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
    discoveredSynergies,
    selectedDestinyId,
    lastRunCards: [...new Set(toArray(raw.lastRunCards).map(String))],
    lastRunTags: [...new Set(toArray(raw.lastRunTags).map(String))],
    lastEndingId: String(raw.lastEndingId || ""),
    lastEndingName: String(raw.lastEndingName || ""),
    cardHistory,
    imprints,
    npcMemory,
    truthFragments,
    deathTypes: [...new Set(toArray(raw.deathTypes).map(String))],
    counters: {
      dreamAuctionBids: Math.max(0, Number(counters.dreamAuctionBids) || 0),
      mysteryPotionsDrunk: Math.max(0, Number(counters.mysteryPotionsDrunk) || 0),
      selfEchoSlain: Math.max(0, Number(counters.selfEchoSlain) || 0)
    },
    archive,
    pastLivesArchive,
    pastEchoes,
    selfSlayRecords,
    truthClues,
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
    fateBurnsLeft: raw.fateBurnsLeft === undefined ? (raw.active ? 2 : 0) : clamp(Number(raw.fateBurnsLeft) || 0, 0, 3),
    fateBurnsUsed: Math.max(0, Number(raw.fateBurnsUsed) || 0),
    fateInsightCardId: String(raw.fateInsightCardId || ""),
    causalCardsTriggered: Math.max(0, Number(raw.causalCardsTriggered) || 0),
    ageReversedTotal: Math.max(0, Number(raw.ageReversedTotal) || 0),
    immortalSteps: Math.max(0, Number(raw.immortalSteps) || 0),
    npcRelations,
    flags: raw.flags && typeof raw.flags === "object" ? { ...raw.flags } : {},
    log,
    endingId: String(raw.endingId || "")
  };
  if (normalized.flags.eyeFreeInsightActs !== undefined) {
    normalized.flags.eyeFreeInsightActs = [...new Set(toArray(normalized.flags.eyeFreeInsightActs).map(String))];
  }
  if (normalized.flags.activeSynergies !== undefined) {
    normalized.flags.activeSynergies = [
      ...new Set(toArray(normalized.flags.activeSynergies).map(String).filter((id) => Boolean(RELIC_SYNERGIES_BY_ID[id])))
    ];
  }
  if (normalized.flags.synergyChoicesUsed !== undefined) {
    normalized.flags.synergyChoicesUsed = [...new Set(toArray(normalized.flags.synergyChoicesUsed).map(String))];
  }
  if (normalized.flags.synergyShieldsUsed !== undefined) {
    normalized.flags.synergyShieldsUsed = [...new Set(toArray(normalized.flags.synergyShieldsUsed).map(String))];
  }
  if (normalized.active || normalized.status === "ended") {
    syncTravelerIdentity(normalized);
  }
  return normalized;
}

function getRelicActBucket(run) {
  if (!run) return "act1";
  if (run.isImmortal || (Number(run.step) || 1) >= 13) return "act3";
  if ((Number(run.step) || 1) >= 6) return "act2";
  return "act1";
}

export function getMaxFateBurns(run) {
  const tags = Array.isArray(run?.tags) ? run.tags : [];
  return tags.includes("#自由意志") || Boolean(run?.flags?.freeWillBurnBonusGranted) ? 3 : 2;
}

function ensureFreeWillBurnBonus(run) {
  if (!run || !Array.isArray(run.tags) || !run.tags.includes("#自由意志")) return null;
  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  if (run.flags.freeWillBurnBonusGranted) return null;
  run.flags.freeWillBurnBonusGranted = true;
  run.fateBurnsLeft = clamp((Number(run.fateBurnsLeft) || 0) + 1, 0, 3);
  return { tag: "#自由意志", tone: "astral", text: "自由意志覺醒：本世逆命燃燒上限 +1 次" };
}

export function evaluateRelicSynergies(run, meta) {
  if (!run || typeof run !== "object") return [];
  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  const tags = Array.isArray(run.tags) ? run.tags : [];
  const active = [...new Set(toArray(run.flags.activeSynergies).map(String).filter((id) => Boolean(RELIC_SYNERGIES_BY_ID[id])))];
  if (meta && !Array.isArray(meta.discoveredSynergies)) {
    meta.discoveredSynergies = [];
  }
  const newlyActivated = [];
  RELIC_SYNERGIES.forEach((syn) => {
    if (syn.tags.every((t) => tags.includes(t)) && !active.includes(syn.id)) {
      active.push(syn.id);
      if (meta && !meta.discoveredSynergies.includes(syn.id)) {
        meta.discoveredSynergies.push(syn.id);
      }
      newlyActivated.push({ ...syn });
    }
  });
  run.flags.activeSynergies = active;
  return newlyActivated;
}

export function getActiveRelics(run) {
  const tags = Array.isArray(run?.tags) ? run.tags : [];
  const spentStar = Boolean(run?.flags?.starSparkSpent);
  return tags
    .filter((t) => Boolean(FATE_RELICS_BY_TAG[t]))
    .map((t) => ({
      ...FATE_RELICS_BY_TAG[t],
      spent: t === "#星辰火種" ? spentStar : false
    }));
}

export function getActiveSynergies(run) {
  const ids = [...new Set(toArray(run?.flags?.activeSynergies).map(String))];
  const usedChoices = toArray(run?.flags?.synergyChoicesUsed).map(String);
  const usedShields = toArray(run?.flags?.synergyShieldsUsed).map(String);
  return ids
    .map((id) => RELIC_SYNERGIES_BY_ID[id])
    .filter(Boolean)
    .map((syn) => ({
      ...syn,
      choiceUsed: usedChoices.includes(syn.id),
      shieldUsed: usedShields.includes(syn.id)
    }));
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

export function canTriggerTrueFinale(run, meta) {
  if (!run || !meta) return false;
  const runNumber = Math.max(Number(run.flags && run.flags.runNumber) || 0, (Number(meta.totalRuns) || 0) + 1);
  if ((Number(meta.totalRuns) || 0) < 2 && runNumber < 3) return false;
  const fragCount = Array.isArray(meta.truthFragments) ? meta.truthFragments.length : 0;
  if (fragCount < 3) return false;
  const step = Number(run.step) || 1;
  const immSteps = Number(run.immortalSteps) || 0;
  return step >= 14 || (Boolean(run.isImmortal) && immSteps >= 4);
}

export function isCardBlockedByAct(card, run, fromQueue = false, meta = null) {
  if (!card || !run) return false;
  if (card.id === "C135" || card.isTrueFinale) {
    return !canTriggerTrueFinale(run, meta);
  }
  if (card.pool === "TRUTH") {
    const step = Number(run.step) || 1;
    if (run.isImmortal) return false;
    if (card.soulTier === 3) return step < 8;
    if (card.soulTier === 2) return step < 5;
    return false;
  }
  if (card.id === "C126") {
    if (!run.flags || !run.flags.activeRivalEcho) return true;
    const step = Number(run.step) || 1;
    if (!run.isImmortal && step < 6) return true;
    return false;
  }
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

// ---------- 窺視天機：純升跌方向預告（絕不洩露具體數字） ----------
export function previewChoiceDirections(choice, cardView) {
  const seen = {
    age: new Set(),
    mind: new Set(),
    power: new Set(),
    karma: new Set(),
    threat: new Set()
  };
  const mark = (key, dir) => {
    if (seen[key]) seen[key].add(dir);
  };
  const scanEffects = (fx) => {
    if (!fx || typeof fx !== "object") return;
    if (fx.setImmortal) mark("age", "up");
    if (fx.revertToMortal) mark("age", "down");
    const ageDelta = Number(fx.ageDelta) || 0;
    const maxAgeDelta = Number(fx.maxAgeDelta) || 0;
    if (ageDelta < 0 || maxAgeDelta > 0) mark("age", "up");
    if (ageDelta > 0 || maxAgeDelta < 0) mark("age", "down");

    const map = [
      ["mind", fx.consciousness],
      ["power", fx.power],
      ["karma", fx.karma],
      ["threat", fx.threat]
    ];
    map.forEach(([key, raw]) => {
      const v = Number(raw) || 0;
      if (v > 0) mark(key, "up");
      else if (v < 0) mark(key, "down");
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

  const out = {};
  Object.entries(seen).forEach(([k, set]) => {
    if (set.size === 0) out[k] = "none";
    else if (set.size > 1) out[k] = "mixed";
    else out[k] = [...set][0];
  });
  return out;
}

// ---------- 逆命燃燒（每世限用 2 次，#自由意志 +1 次：焚牌改命 / 窺視天機） ----------
export function getFateBurnStatus(run) {
  const visible = Boolean(
    run &&
      run.active &&
      run.status === "playing" &&
      !run.pendingOutcome &&
      !run.pendingFateFlip &&
      !run.pendingEnding
  );
  const maxCharges = getMaxFateBurns(run);
  const chargesLeft = Math.max(0, Number(run?.fateBurnsLeft ?? 0));
  const mind = Number(run?.stats?.consciousness) || 0;
  const age = Number(run?.age) || 0;
  const maxAge = Number(run?.maxAge) || 0;
  const ageOk = Boolean(run?.isImmortal) || age + 5 < maxAge;
  const insightActiveHere = Boolean(run?.fateInsightCardId && run.fateInsightCardId === run.currentCardId);
  const hasEye = Array.isArray(run?.tags) && run.tags.includes("#預知之眼");
  const actBucket = getRelicActBucket(run);
  const usedEyeActs = toArray(run?.flags?.eyeFreeInsightActs).map(String);
  const eyeFreeInsightAvailable = Boolean(hasEye && !usedEyeActs.includes(actBucket));
  const insightMindCost = eyeFreeInsightAvailable ? 0 : 10;

  const canTearCard = visible && chargesLeft > 0 && mind >= 9 && ageOk;
  const canPeekCard = visible && chargesLeft > 0 && (eyeFreeInsightAvailable || mind >= 11) && !insightActiveHere;
  const canOpen = visible && (canTearCard || canPeekCard);

  let tearBlockReason = "";
  if (chargesLeft <= 0) tearBlockReason = "本世次數已用盡";
  else if (mind < 9) tearBlockReason = "意識不足（需至少 9 點，保留 1 點理智）";
  else if (!ageOk) tearBlockReason = "壽元不足（燃燒 5 年將立即老死）";

  let peekBlockReason = "";
  if (chargesLeft <= 0) peekBlockReason = "本世次數已用盡";
  else if (insightActiveHere) peekBlockReason = "此張命運卡已窺破天機";
  else if (!eyeFreeInsightAvailable && mind < 11) peekBlockReason = "意識不足（需至少 11 點，保留 1 點理智）";

  let lockReason = "";
  if (!canOpen) {
    if (chargesLeft <= 0) lockReason = "已用盡";
    else if (insightActiveHere && mind < 9) lockReason = "本局已開天機・意識不足";
    else if (insightActiveHere && !ageOk) lockReason = "本局已開天機・壽元不足";
    else if (mind < 9 && !ageOk) lockReason = "意識與壽元不足";
    else if (mind < 9) lockReason = "意識不足";
    else if (!ageOk && !eyeFreeInsightAvailable && mind < 11) lockReason = "壽元與意識不足";
    else lockReason = "無法燃燒";
  }

  return {
    visible,
    maxCharges,
    chargesLeft,
    mind,
    age,
    maxAge,
    ageOk,
    insightActiveHere,
    eyeFreeInsightAvailable,
    insightMindCost,
    canTearCard,
    canPeekCard,
    canOpen,
    lockReason,
    tearBlockReason,
    peekBlockReason
  };
}

export function executeFateBurnTear(run, meta, cardsAll, cardsById, rng = Math.random) {
  const status = getFateBurnStatus(run);
  if (!status.canTearCard) {
    return { ok: false, reason: status.tearBlockReason || "UNAVAILABLE" };
  }
  const prevCardId = run.currentCardId;
  const prevCard = cardsById[prevCardId];
  const prevTitle = (prevCard && prevCard.title) || prevCardId || "未知命運卡";

  run.fateBurnsLeft = Math.max(0, status.chargesLeft - 1);
  run.fateBurnsUsed = (Number(run.fateBurnsUsed) || 0) + 1;
  const beforeMind = run.stats.consciousness;
  run.stats.consciousness = clamp(beforeMind - 8, 1, 100);
  const actualMindDelta = run.stats.consciousness - beforeMind;
  run.age = (Number(run.age) || 0) + 5;
  if (run.age > (Number(meta.maxAgeReached) || 0)) meta.maxAgeReached = run.age;

  run.fateInsightCardId = "";
  run.currentStepChoices = [];
  run.pendingOutcome = null;
  run.pendingFateFlip = null;
  run.lastDrawWasAmbush = false;

  if (!Array.isArray(run.log)) run.log = [];
  run.log.push({
    step: run.step,
    age: run.age,
    cardId: prevCardId,
    title: `逆命燃燒 · 撕毀《${prevTitle}》`,
    choices: ["焚牌改命（撕毀此卡）"],
    summary: `燃燒 ${Math.abs(actualMindDelta)} 點意識與 5 年壽元，強行焚毀眼前命運卡並改抽新局。`,
    statDeltas: { consciousness: actualMindDelta },
    ageDelta: 5,
    maxAgeDelta: 0,
    addedTags: [],
    removedTags: [],
    isFateBurn: true
  });
  if (run.log.length > 60) run.log = run.log.slice(-60);

  // 原卡已位於 seenCards，抽卡保證不撞回剛撕毀的卡片且不推進 step
  const nextCard = drawNextCard(run, meta, cardsAll, cardsById, rng);
  return {
    ok: true,
    burnedCardId: prevCardId,
    burnedCardTitle: prevTitle,
    nextCard,
    chargesLeft: run.fateBurnsLeft,
    mindDelta: actualMindDelta,
    ageDelta: 5
  };
}

export function executeFateBurnInsight(run) {
  const status = getFateBurnStatus(run);
  if (!status.canPeekCard) {
    return { ok: false, reason: status.peekBlockReason || "UNAVAILABLE" };
  }
  run.fateBurnsLeft = Math.max(0, status.chargesLeft - 1);
  run.fateBurnsUsed = (Number(run.fateBurnsUsed) || 0) + 1;
  const beforeMind = run.stats.consciousness;
  let actualMindDelta = 0;
  let eyeFreeUsed = false;
  const relicEvents = [];

  if (status.eyeFreeInsightAvailable) {
    eyeFreeUsed = true;
    if (!run.flags || typeof run.flags !== "object") run.flags = {};
    const acts = [...new Set(toArray(run.flags.eyeFreeInsightActs).map(String))];
    const bucket = getRelicActBucket(run);
    if (!acts.includes(bucket)) acts.push(bucket);
    run.flags.eyeFreeInsightActs = acts;
    relicEvents.push({
      tag: "#預知之眼",
      tone: "astral",
      text: "預知之眼亮起：本幕首次窺視天機免耗意識"
    });
  } else {
    run.stats.consciousness = clamp(beforeMind - status.insightMindCost, 1, 100);
    actualMindDelta = run.stats.consciousness - beforeMind;
  }

  run.fateInsightCardId = run.currentCardId;
  return {
    ok: true,
    cardId: run.currentCardId,
    chargesLeft: run.fateBurnsLeft,
    mindDelta: actualMindDelta,
    eyeFreeUsed,
    relicEvents
  };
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
  if (typeof cond.minTruthFragments === "number") {
    const fCount = Array.isArray(meta.truthFragments) ? meta.truthFragments.length : 0;
    if (fCount < cond.minTruthFragments) return false;
  }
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
  const echo = run && run.flags && run.flags.activeRivalEcho ? run.flags.activeRivalEcho : null;
  const echoStatLine = echo
    ? `最高「${echo.highestStatLabel || "權能"}」${echo.highestStatKey === "karma" && echo.highestStatValue > 0 ? `+${echo.highestStatValue}` : echo.highestStatValue}`
    : "";
  const frags = Array.isArray(meta && meta.truthFragments) ? meta.truthFragments : [];
  const fragEchoes = frags
    .map((id) => (TRUTH_FRAGMENTS_BY_ID[id] ? TRUTH_FRAGMENTS_BY_ID[id].shortTitle : ""))
    .filter(Boolean)
    .join("、");
  return String(text)
    .replace(/\{age\}/g, String(run.age || 0))
    .replace(/\{maxAge\}/g, run.isImmortal ? "無窮" : String(run.maxAge || 0))
    .replace(/\{nickname\}/g, meta.nickname || "旅人")
    .replace(/\{lastEndingName\}/g, meta.lastEndingName || "上一場未竟之夢")
    .replace(/\{totalRuns\}/g, String((meta.totalRuns || 0) + 1))
    .replace(/\{truthFragmentsCount\}/g, String(frags.length))
    .replace(/\{truthFragmentEchoes\}/g, fragEchoes || "殘缺星音")
    .replace(/\{echoRunLabel\}/g, echo ? (echo.runNumber === (Number(meta.totalRuns) || 0) ? "上一世" : `第 ${echo.runNumber} 世`) : "上一世")
    .replace(/\{echoAge\}/g, echo ? String(echo.finalAge || 0) : "0")
    .replace(/\{echoArchetype\}/g, echo ? String(echo.archetype || "前世殘影") : "前世殘影")
    .replace(/\{echoDeathPhrase\}/g, echo ? String(echo.deathPhrase || "喺未竟之局中落幕") : "喺未竟之局中落幕")
    .replace(/\{echoStatLine\}/g, echoStatLine)
    .replace(/\{echoCoreTag\}/g, echo && echo.coreTag ? echo.coreTag : "無名之痕")
    .replace(/\{echoOrigin\}/g, echo ? String(echo.originName || "無名凡人") : "無名凡人")
    .replace(/\{echoEndingTitle\}/g, echo ? String(echo.endingTitle || "未竟終局") : "未竟終局");
}

const NPC_BETRAYAL_EVENTS = {
  saintess: {
    c40_slay: "親手斬殺被附身嘅聖女",
    c40_d_lie: "欺瞞聖堂並背棄誓約",
    c71_steal: "奪走聖女最後遺物"
  },
  demon: {
    c35_tower: "將惡魔之子出賣俾白塔審判庭",
    c31_rip: "偷撕血契免責條款反咬一口",
    c32_cheat: "喺深淵骰局出千算計",
    c32_expose: "當眾掀翻賭桌揭發作弊",
    c40_slay: "喺聖堂斬斷惡魔寄體",
    c40_d_lie: "對深淵口頭失信欺瞞",
    c43_assassinate: "喺惡魔議會暗殺主戰派魔爵",
    c91_f_all: "揮刃劈斷討債鎖鏈正面反抗",
    c91_f_flee: "硬撐破窗逃脫賴帳",
    c111_slay_god: "高舉聖劍斬向深淵本源",
    c111_u_all: "強奪熔岩王座篡位"
  },
  general: {
    c20_trap: "設局反噬鐵面將軍",
    c20_report: "向朝廷告發兵變密謀"
  },
  inquisitor: {
    c61_free_angel: "劫走白塔封禁嘅被囚存在",
    c67_expose: "喺金色長廊揭破審判庭偽善",
    c67_e_public: "公開撕裂白塔威信"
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
  saintess: new Set(["c71_escort", "c71_e_spark", "c71_e_burial", "c71_free", "c127_b_guard", "c127_s_seal", "c128_t_record", "c128_t_share_burden"]),
  demon: new Set(["c35_teach", "c35_h_cloak", "c35_h_decoy", "c43_dirt", "c43_ab_quiet", "c129_s_trade", "c130_slash_chain", "c130_v_burn_page"]),
  general: new Set(["c20_ally", "c20_a_spare", "c20_a_all", "c63_d_spare", "c63_awaken", "c63_sneak", "c131_m_mark", "c132_o_memorial"]),
  inquisitor: new Set(["c67_saint", "c124_submit", "c133_sc_pledge", "c134_o_take_mantle"]),
  assassin: new Set(["c23_a_talk", "c24_hide_ally", "c24_bribe", "c28_ally", "c28_g_recruit", "c64_st_guild"]),
  bard: new Set(["c3_share", "c75_mend"]),
  godslayer: new Set(["c106_convert", "c106_buy"])
};

const NPC_GRUDGE_FLAGS = {
  saintess: "betrayedSaintess",
  demon: "betrayedDemon",
  general: "betrayedGeneral",
  inquisitor: "betrayedInquisitor",
  assassin: "betrayedShadow",
  bard: "betrayedBard",
  godslayer: "betrayedGodslayer"
};

function resolveSoulCrossStance(mem) {
  if (!mem) return "wary";
  if (mem.betrayed) return "hostile";
  if (mem.defeated && !mem.allied && !mem.saved) return "hostile";
  if (mem.saved) return "indebted";
  if (mem.allied) return "friendly";
  return "wary";
}

function buildNpcReunion(card, run, meta = null) {
  const npcId = card && (CORE_NPC_CARD_MAP[card.id] || SOUL_CHAR_CARD_MAP[card.id]);
  if (!npcId || !run) return null;
  const info = CORE_NPC_INFO[npcId];
  if (!info) return null;

  const sameLifeRel = run.npcRelations && run.npcRelations[npcId] ? run.npcRelations[npcId] : null;
  // 同一段剛互動完唔好即刻於結果畫面誤顯重逢
  if (sameLifeRel && Number(sameLifeRel.lastStep) > 0 && Number(sameLifeRel.lastStep) === Number(run.step)) {
    return null;
  }

  const isSoulChar = Boolean(SOUL_CHARACTERS_BY_ID[npcId]);
  const crossMem = isSoulChar && meta && meta.npcMemory && meta.npcMemory[npcId] ? meta.npcMemory[npcId] : null;
  const runNum = Math.max(Number(run.flags && run.flags.runNumber) || 0, (meta ? Number(meta.totalRuns) || 0 : 0) + 1);
  const hasSameLife = Boolean(sameLifeRel && (Number(sameLifeRel.met) || 0) >= 1);
  const hasCrossLife = Boolean(
    crossMem &&
      (Number(crossMem.encounters) || 0) >= 1 &&
      ((Number(crossMem.lastRunMet) || 0) < runNum || Number(crossMem.lastRunMet) === 0)
  );

  if (!hasSameLife && !hasCrossLife) return null;

  const grudgeFlag = NPC_GRUDGE_FLAGS[npcId];
  const betrayedCross = Boolean(crossMem && crossMem.betrayed);
  const betrayedSame = Boolean(sameLifeRel && (sameLifeRel.betrayed || (run.flags && grudgeFlag && run.flags[grudgeFlag])));
  const hasGrudge = betrayedCross || betrayedSame;

  // 若跨世曾經背叛（或今世尚未見過但前世有因果），優先觸發跨世記憶對白，嚴格杜絕穿幫
  const useCross = !hasSameLife || (betrayedCross && !betrayedSame && Boolean(info.crossLines));
  const tier = crossMem ? Math.max(0, Math.min(3, Number(crossMem.tier) || 0)) : 0;

  let stance = "wary";
  if (hasGrudge) {
    stance = "hostile";
  } else if (useCross && crossMem) {
    stance = resolveSoulCrossStance(crossMem);
  } else if (sameLifeRel && info.lines[sameLifeRel.stance]) {
    stance = sameLifeRel.stance;
  }

  const lastCard = useCross && crossMem
    ? (crossMem.lastCardTitle || (sameLifeRel && sameLifeRel.lastCardTitle) || "前世嘅岔路")
    : ((sameLifeRel && sameLifeRel.lastCardTitle) || "早前嘅岔路");
  const lastEvent = hasGrudge
    ? ((betrayedSame && sameLifeRel && sameLifeRel.betrayalNote) || (crossMem && crossMem.betrayalReason) || "曾背棄承諾與舊約")
    : useCross && crossMem
      ? (crossMem.lastAction || "留低過一段未了因果")
      : ((sameLifeRel && sameLifeRel.lastEvent) || "留低過一段未完對話");
  const count = (sameLifeRel ? Number(sameLifeRel.met) || 0 : 0) + 1;

  const templateMap = useCross && info.crossLines ? info.crossLines : info.lines;
  const line = (templateMap[stance] || templateMap.wary || info.lines.wary)
    .replace(/\{lastCard\}/g, lastCard)
    .replace(/\{lastEvent\}/g, lastEvent)
    .replace(/\{count\}/g, String(count));

  return {
    npcId,
    npcName: info.name,
    count,
    stance,
    stanceLabel: STANCE_LABELS[stance] || "戒備",
    isCrossLife: Boolean(useCross && hasCrossLife),
    tier,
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

  if (npcId === "saintess") {
    if (isExplicitFriendly || karmaDelta >= 14) {
      return { stance: "friendly", lastEvent: "喺風雪聖堂守住一縷微光" };
    }
    if (threatDelta >= 14 || karmaDelta <= -14) {
      return { stance: "hostile", lastEvent: "喺聖鐘下強硬對峙" };
    }
    return { stance: "wary", lastEvent: "探問忘憶鐘聲背後之謎" };
  }

  if (npcId === "general") {
    if (isExplicitFriendly) {
      return { stance: "friendly", lastEvent: "於邊境殘營並肩留約" };
    }
    if (threatDelta >= 14) {
      return { stance: "hostile", lastEvent: "於軍陣之前拔刃相向" };
    }
    return { stance: "wary", lastEvent: "核對重複戰線嘅痕跡" };
  }

  if (npcId === "inquisitor") {
    if (isExplicitFriendly) {
      return { stance: "friendly", lastEvent: "喺天平面前達成短暫默契" };
    }
    if (threatDelta >= 14 || added.includes("#白塔公敵")) {
      return { stance: "hostile", lastEvent: "衝撞審判庭禁忌卷宗" };
    }
    return { stance: "wary", lastEvent: "直面心靈天平審訊" };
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
    isRivalEcho: Boolean(card.isRivalEcho),
    mutationNote: "",
    relicInsight: "",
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

  // 秘術感知：於秘術與異界事件顯現深層視界
  if (Array.isArray(run?.tags) && run.tags.includes("#秘術感知") && ["C", "E", "F", "G"].includes(card.pool)) {
    view.relicInsight = "秘術感知共鳴：符文與異象的縫隙在你眼中隱約顯形，此局檢定更易看破破綻。";
  }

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

  // 第三幕隱藏遺物共鳴專屬高張力抉擇（保持一般選項外觀，絕不選前劇透）
  const isAct3View = Boolean(run?.isImmortal || (Number(run?.step) || 1) >= 13);
  if (isAct3View && card.pool !== "SPECIAL" && view.nodes.start && Array.isArray(view.nodes.start.choices)) {
    const activeSyns = toArray(run?.flags?.activeSynergies).map(String);
    const usedSynChoices = toArray(run?.flags?.synergyChoicesUsed).map(String);
    const synId = activeSyns.find((id) => !usedSynChoices.includes(id) && RELIC_SYNERGIES_BY_ID[id]?.act3Choice);
    if (synId && view.nodes.start.choices.length <= 3) {
      const chSpec = RELIC_SYNERGIES_BY_ID[synId].act3Choice;
      if (!view.nodes.start.choices.some((c) => c.id === chSpec.id)) {
        view.nodes.start.choices.push({
          ...chSpec,
          outcome: chSpec.outcome ? { ...chSpec.outcome, effects: { ...(chSpec.outcome.effects || {}) } } : undefined,
          _isSynergyChoice: true
        });
      }
    }
  }

  // 四位核心靈魂角色跨世記憶＋既有 NPC 同世重逢對白
  const reunion = buildNpcReunion(card, run, meta);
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
  run.fateBurnsLeft = 2;
  run.fateBurnsUsed = 0;
  run.fateInsightCardId = "";
  run.stats = { ...chosenOrigin.stats };
  run.tags = [...chosenOrigin.tags];
  run.flags = chosenOrigin.flags ? { ...chosenOrigin.flags } : {};
  const priorRuns = Number(meta && meta.totalRuns) || 0;
  const fragsNow = Array.isArray(meta && meta.truthFragments) ? meta.truthFragments : [];
  run.flags.runNumber = priorRuns + 1;
  run.flags.truthFragmentsAtStart = fragsNow.length;
  ensureFreeWillBurnBonus(run);
  evaluateRelicSynergies(run, meta);
  run.log = [
    {
      step: 0,
      age: run.age,
      title: isBlank ? `迷霧甦醒：${chosenOrigin.name}` : `前世宿命轉生：${chosenOrigin.name}`,
      summary: chosenOrigin.summary
    }
  ];

  // 第 2 世起且存在前世殘影時，於第二幕／第三幕關鍵節點必定安排 1 次《鏡中殘影：前世的審判》
  if (
    priorRuns >= 1 &&
    Array.isArray(meta.pastEchoes) &&
    meta.pastEchoes.length > 0 &&
    cardsById &&
    cardsById.C126
  ) {
    const pickIdx =
      meta.pastEchoes.length > 1 && rng() >= 0.7
        ? 1 + Math.floor(rng() * (meta.pastEchoes.length - 1))
        : 0;
    const chosenEcho = meta.pastEchoes[pickIdx] || meta.pastEchoes[0];
    run.flags.activeRivalEcho = { ...chosenEcho };
    run.delayedQueue.push({
      cardId: "C126",
      dueStep: randomInt(6, 11, rng),
      priority: 260
    });
  }

  // 第 2 世起，按四大核心角色跨世記憶層級排入最多 2 張真相深層卡（T3 優先於 T2）
  if (priorRuns >= 1 && meta && meta.npcMemory && cardsById) {
    const soulCandidates = [];
    SOUL_CHARACTERS.forEach((ch) => {
      const mem = meta.npcMemory[ch.id] || {};
      const tier = Math.max(0, Math.min(3, Number(mem.tier) || 0));
      const encounters = Math.max(0, Number(mem.encounters) || 0);
      const hasFrag = fragsNow.includes(ch.fragmentId);
      if (hasFrag) return;
      if (tier === 2 && ch.tierCards && ch.tierCards[3] && cardsById[ch.tierCards[3]]) {
        soulCandidates.push({
          charId: ch.id,
          cardId: ch.tierCards[3],
          tier: 3,
          dueStep: randomInt(8, 12, rng),
          priority: 215
        });
      } else if ((tier === 1 || encounters >= 1) && tier < 2 && ch.tierCards && ch.tierCards[2] && cardsById[ch.tierCards[2]]) {
        soulCandidates.push({
          charId: ch.id,
          cardId: ch.tierCards[2],
          tier: 2,
          dueStep: randomInt(5, 9, rng),
          priority: 195
        });
      }
    });
    soulCandidates
      .sort((a, b) => b.tier - a.tier || (rng() - 0.5))
      .slice(0, 2)
      .forEach((item) => {
        if (!run.delayedQueue.some((q) => q.cardId === item.cardId)) {
          run.delayedQueue.push({
            cardId: item.cardId,
            dueStep: item.dueStep,
            priority: item.priority
          });
        }
      });
  }

  // 第 3 世起且已集齊至少 3 塊輪迴真相碎片 → 排入終極匯流事件《意識之源：織機盡頭》（C135）
  if (priorRuns >= 2 && fragsNow.length >= 3 && cardsById && cardsById.C135) {
    run.delayedQueue.push({
      cardId: "C135",
      dueStep: 14,
      priority: 320
    });
  }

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
      if (isCardBlockedByAct(card, run, true, meta)) return false;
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
        if (isCardBlockedByAct(card, run, false, meta)) return;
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

        // 樹大招風 & 極端業力／高殺機針對加權（含 #王權血脈 提前招忌 & #自由意志 降低單線鎖定）
        const curPower = Number(run.stats.power) || 0;
        const hasRoyalBlood = (run.tags || []).includes("#王權血脈");
        const hasFreeWill = (run.tags || []).includes("#自由意志");
        const isFactionHunterCard = LIGHT_HUNTER_CARDS.has(card.id) || DARK_HUNTER_CARDS.has(card.id) || TALL_POPPY_CARDS.has(card.id);
        if (curPower >= 85 && TALL_POPPY_CARDS.has(card.id)) {
          w *= 2.2;
        } else if (hasRoyalBlood && curPower >= 78 && TALL_POPPY_CARDS.has(card.id)) {
          w *= 1.65;
        }
        if ((Number(run.stats.threat) || 0) >= 72 && (["C091", "C092", "C094", "C098"].includes(card.id) || TALL_POPPY_CARDS.has(card.id))) {
          w *= 2.5;
        }
        if ((Number(run.stats.karma) || 0) >= 60 && DARK_HUNTER_CARDS.has(card.id)) {
          w *= 2.1;
        } else if ((Number(run.stats.karma) || 0) <= -55 && LIGHT_HUNTER_CARDS.has(card.id)) {
          w *= 2.1;
        }
        if (hasFreeWill && isFactionHunterCard) {
          w *= 0.7;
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
          !isCardBlockedByAct(c, run, false, meta)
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
  run.fateInsightCardId = "";
  uniquePush(run.seenCards, picked.id);
  meta.cardHistory[picked.id] = (Number(meta.cardHistory[picked.id]) || 0) + 1;
  if (picked.isCausal) {
    run.causalCardsTriggered = (Number(run.causalCardsTriggered) || 0) + 1;
  }
  return picked;
}

export function computeCheckChance(check, run, meta, cardView = null) {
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
    // 命運遺物檢定偏移
    if (
      run.tags.includes("#王權血脈") &&
      cardView &&
      (cardView.pool === "B" || ["C016", "C029", "C067", "C094", "C108"].includes(cardView.id))
    ) {
      chance += 0.1;
    }
    if (
      run.tags.includes("#秘術感知") &&
      ((cardView && ["C", "E", "F", "G"].includes(cardView.pool)) || check.stat === "consciousness")
    ) {
      chance += 0.09;
    }
    if (
      run.tags.includes("#白塔公敵") &&
      (check.stat === "power" || (cardView && ["C061", "C063", "C069", "C094", "C124"].includes(cardView.id)))
    ) {
      chance += 0.09;
    }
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
  let trumpTriggered = choice.isTrumpCard ? choice.trumpMeta : null;
  if (choice.synergyId && RELIC_SYNERGIES_BY_ID[choice.synergyId]) {
    const syn = RELIC_SYNERGIES_BY_ID[choice.synergyId];
    trumpTriggered = {
      type: syn.tone === "crimson" ? "blade" : "star",
      title: `遺物共鳴 · ${syn.name}`,
      source: `synergy:${syn.id}`
    };
  }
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
    const chance = computeCheckChance(choice.outcomeCheck, run, meta, view);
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
    grant("T06", "見證至少 20 條命運終局");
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
  const relicEvents = [];
  const hadDemonContract = run.tags.includes("#惡魔契約");
  const hasMortalHeart = run.tags.includes("#凡人本心");
  const hasStarSparkActive = run.tags.includes("#星辰火種") && !(run.flags && run.flags.starSparkSpent);
  const hasEye = run.tags.includes("#預知之眼");
  const hasRoyal = run.tags.includes("#王權血脈");
  const hasFreeWill = run.tags.includes("#自由意志");
  const hasArcane = run.tags.includes("#秘術感知");
  const hasWhiteTowerFoe = run.tags.includes("#白塔公敵");
  const hasPharaoh = run.tags.includes("#法老印記");
  const clearingDemonNow = Array.isArray(fx.removeTags) && fx.removeTags.includes("#惡魔契約");
  const isFactionShelterCard = Boolean(
    cardView && (cardView.pool === "B" || ["C061", "C063", "C067", "C068", "C069", "C093", "C094"].includes(cardView.id))
  );
  const isMindThreatCard = Boolean(
    cardView && (cardView.pool === "C" || cardView.pool === "F" || CORRUPTION_RESIST_CARDS.has(cardView.id))
  );
  let clearedDemonContract = false;
  let becameImmortal = false;
  let sound = outcome.sound || "choice";
  let trumpTriggered = opts && opts.trumpTriggered ? { ...opts.trumpTriggered } : null;

  // 1. 數值變化（含 #凡人本心 與八大雙刃劍命運遺物規則偏移）
  ["consciousness", "power", "karma", "threat"].forEach((k) => {
    let delta = Number(fx[k]) || 0;
    if (k === "consciousness" && delta < 0 && hasMortalHeart && isMindThreatCard) {
      delta = Math.ceil(delta / 2);
      notes.push("凡人本心護住心神，精神侵蝕大幅減輕");
    }
    if (k === "consciousness" && delta < 0 && hasEye && isMindThreatCard) {
      delta = Math.min(delta - 2, Math.round(delta * 1.35));
      relicEvents.push({
        tag: "#預知之眼",
        tone: "danger",
        priority: 2,
        text: "預知之眼直視異象，精神衝擊加重"
      });
    }
    if (k === "power" && delta > 0) {
      if (hadDemonContract) {
        delta = Math.max(delta + 2, Math.round(delta * 1.3));
        relicEvents.push({
          tag: "#惡魔契約",
          tone: "danger",
          priority: 2,
          text: "猩紅血契沸騰，權能增幅擴大"
        });
      }
      if (hasWhiteTowerFoe) {
        delta += 2;
        relicEvents.push({
          tag: "#白塔公敵",
          tone: "danger",
          priority: 1,
          text: "異端戰意激盪，權能斬獲提升"
        });
      }
      if (hasPharaoh) {
        delta += 3;
        relicEvents.push({
          tag: "#法老印記",
          tone: "gold",
          priority: 2,
          text: "法老咒紋加持，權能攫取放大"
        });
      }
    }
    if (k === "karma" && delta !== 0) {
      if (hasRoyal) {
        delta = delta > 0 ? Math.max(delta + 1, Math.round(delta * 1.3)) : Math.min(delta - 1, Math.round(delta * 1.3));
        relicEvents.push({
          tag: "#王權血脈",
          tone: "gold",
          priority: 2,
          text: "王權血脈放大因果迴響（業力 ×1.3）"
        });
      }
      if (hasWhiteTowerFoe && delta > 0) {
        delta = Math.max(1, Math.floor(delta * 0.5));
        relicEvents.push({
          tag: "#白塔公敵",
          tone: "danger",
          priority: 2,
          text: "白塔懸賞纏身，正業力難以積累"
        });
      }
      if (hasFreeWill && isFactionShelterCard && delta >= 8) {
        delta = Math.max(4, Math.floor(delta * 0.65));
        relicEvents.push({
          tag: "#自由意志",
          tone: "astral",
          priority: 1,
          text: "孤身不受陣營庇護，勢力善意減弱"
        });
      }
    }
    if (k === "threat" && delta !== 0) {
      if (hadDemonContract && !clearingDemonNow && delta < 0) {
        delta = Math.ceil(delta * 0.4);
        relicEvents.push({
          tag: "#惡魔契約",
          tone: "danger",
          priority: 2,
          text: "猩紅血契纏身，殺機極難自然消退"
        });
      }
      if (hasFreeWill && isFactionShelterCard && delta < 0) {
        delta = Math.ceil(delta * 0.65);
        relicEvents.push({
          tag: "#自由意志",
          tone: "astral",
          priority: 1,
          text: "孤身獨行難得庇護，敵意緩解幅度減弱"
        });
      }
      if (hasStarSparkActive && delta > 0) {
        delta += 2;
        relicEvents.push({
          tag: "#星辰火種",
          tone: "astral",
          priority: 1,
          text: "星火餘光引人矚目，殺機額外上升"
        });
      }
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

  // 2b. 每段持續遺物侵蝕（#秘術感知 與 #法老印記，終局卡不額外觸發）
  if (!fx.ending) {
    if (hasArcane) {
      if (run.stats.consciousness > 22) {
        const beforeM = run.stats.consciousness;
        run.stats.consciousness = clamp(beforeM - 2, 0, 100);
        statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - beforeM);
        relicEvents.push({
          tag: "#秘術感知",
          tone: "arcane",
          priority: 1,
          text: "秘術反噬：禁忌感知微幅侵蝕心智（意識 -2）"
        });
      } else if (!run.isImmortal) {
        run.age += 1;
        relicEvents.push({
          tag: "#秘術感知",
          tone: "arcane",
          priority: 1,
          text: "秘術反噬：禁忌之力轉而侵蝕凡軀光陰（+1 年）"
        });
      }
    }
    if (hasPharaoh) {
      if (!run.isImmortal) {
        run.age += 2;
      }
      const beforeT = run.stats.threat;
      run.stats.threat = clamp(beforeT + 2, 0, 100);
      statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - beforeT);
      relicEvents.push({
        tag: "#法老印記",
        tone: "danger",
        priority: 2,
        text: "法老印記反噬：黃沙詛咒加速老化並牽動殺機"
      });
    }
  }
  let ageDeltaTotal = run.age - prevAge;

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

  // 4b. #自由意志 燃燒上限 +1、共鳴抉擇消耗與隱藏雙遺物共鳴覺醒
  if (!run.flags || typeof run.flags !== "object") run.flags = {};
  const freeWillEvt = ensureFreeWillBurnBonus(run);
  if (freeWillEvt) {
    relicEvents.push({ ...freeWillEvt, priority: 3 });
    notes.push(freeWillEvt.text);
  }
  if (fx.consumeSynergyChoice && typeof fx.consumeSynergyChoice === "string") {
    const usedChoices = [...new Set(toArray(run.flags.synergyChoicesUsed).map(String))];
    if (!usedChoices.includes(fx.consumeSynergyChoice)) {
      usedChoices.push(fx.consumeSynergyChoice);
    }
    run.flags.synergyChoicesUsed = usedChoices;
    const synObj = RELIC_SYNERGIES_BY_ID[fx.consumeSynergyChoice];
    relicEvents.push({
      synergyId: fx.consumeSynergyChoice,
      tone: synObj ? synObj.tone : "gold",
      priority: 4,
      text: `共鳴抉擇「${synObj ? synObj.name : "遺物共鳴"}」發動`
    });
  }
  const newlyActivatedSynergies = evaluateRelicSynergies(run, meta);
  newlyActivatedSynergies.forEach((syn) => {
    notes.push(`隱藏遺物共鳴覺醒：「${syn.name}」（${syn.tags.join(" ＋ ")}）`);
    relicEvents.push({
      synergyId: syn.id,
      tone: syn.tone,
      priority: 4,
      text: `隱藏共鳴「${syn.name}」覺醒！`
    });
  });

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

  // 5b. 前世殘影宿敵專屬效果（吞噬殘影／斬斷宿命／與前世和解）
  const activeEcho = run.flags && run.flags.activeRivalEcho ? run.flags.activeRivalEcho : null;
  if (fx.inheritEchoPower) {
    if (activeEcho && activeEcho.highestStatKey === "consciousness") {
      const beforeM = run.stats.consciousness;
      run.stats.consciousness = clamp(beforeM + 10, 0, 100);
      statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - beforeM);
    } else {
      const beforeP = run.stats.power;
      run.stats.power = clamp(beforeP + 6, 0, 100);
      statDeltas.power = (statDeltas.power || 0) + (run.stats.power - beforeP);
    }
    const candidateImps = [
      activeEcho && activeEcho.coreImprint,
      "devoured_mirror",
      "time_looped",
      "spark_legacy",
      "saved_dragon",
      "golden_king",
      "killed_demon"
    ].filter((id) => id && IMPRINTS_BY_ID[id]);
    const inheritedImp = candidateImps.find((id) => !meta.imprints.includes(id));
    if (inheritedImp) {
      meta.imprints.push(inheritedImp);
      addedImprints.push(inheritedImp);
      notes.push(`吞噬殘影：繼承前世印記「${IMPRINTS_BY_ID[inheritedImp].name}」`);
    } else {
      const beforeP2 = run.stats.power;
      run.stats.power = clamp(beforeP2 + 6, 0, 100);
      statDeltas.power = (statDeltas.power || 0) + (run.stats.power - beforeP2);
      notes.push("已集齊全部印記，前世殘影化為純粹力量");
    }
    if (
      activeEcho &&
      activeEcho.coreTag &&
      !NEGATIVE_TAGS.includes(activeEcho.coreTag) &&
      !run.tags.includes(activeEcho.coreTag)
    ) {
      run.tags.push(activeEcho.coreTag);
      addedTags.push(activeEcho.coreTag);
      notes.push(`奪回前世特質 ${activeEcho.coreTag}`);
    }
    const freeWillAfterEcho = ensureFreeWillBurnBonus(run);
    if (freeWillAfterEcho) {
      relicEvents.push({ ...freeWillAfterEcho, priority: 3 });
      notes.push(freeWillAfterEcho.text);
    }
    const echoSyns = evaluateRelicSynergies(run, meta);
    echoSyns.forEach((syn) => {
      newlyActivatedSynergies.push(syn);
      notes.push(`隱藏遺物共鳴覺醒：「${syn.name}」（${syn.tags.join(" ＋ ")}）`);
      relicEvents.push({
        synergyId: syn.id,
        tone: syn.tone,
        priority: 4,
        text: `隱藏共鳴「${syn.name}」覺醒！`
      });
    });
  }
  if (fx.stabilizeStats) {
    const beforeM = run.stats.consciousness;
    const shiftM = clamp(Math.round((52 - beforeM) * 0.55), -22, 22);
    if (shiftM !== 0) {
      run.stats.consciousness = clamp(beforeM + shiftM, 0, 100);
      statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - beforeM);
    }
    const beforeK = run.stats.karma;
    const shiftK = clamp(Math.round((0 - beforeK) * 0.55), -34, 34);
    if (shiftK !== 0) {
      run.stats.karma = clamp(beforeK + shiftK, -100, 100);
      statDeltas.karma = (statDeltas.karma || 0) + (run.stats.karma - beforeK);
    }
    notes.push("斬碎執念：失衡的意識與業力已大幅回穩");
  }
  if (fx.recordSelfSlay) {
    run.flags.selfSlainThisRun = true;
    if (!Array.isArray(meta.selfSlayRecords)) meta.selfSlayRecords = [];
    meta.selfSlayRecords.unshift({
      runNumber: (Number(meta.totalRuns) || 0) + 1,
      targetRunNumber: activeEcho ? Number(activeEcho.runNumber) || 0 : 0,
      targetArchetype: activeEcho ? String(activeEcho.archetype || "前世殘影") : "前世殘影",
      targetAge: activeEcho ? Number(activeEcho.finalAge) || 0 : 0,
      step: run.step,
      defeatedAt: Date.now()
    });
    if (meta.selfSlayRecords.length > 10) meta.selfSlayRecords = meta.selfSlayRecords.slice(0, 10);
    if (!meta.counters || typeof meta.counters !== "object") meta.counters = {};
    meta.counters.selfEchoSlain = (Number(meta.counters.selfEchoSlain) || 0) + 1;
    notes.push("獲得跨世紀錄「弒我破局」：親手斬碎前世執念，將銘刻於前世檔案館！");
  }
  if (fx.reconcileBalance) {
    const beforeM = run.stats.consciousness;
    const shiftM = clamp(Math.round((52 - beforeM) * 0.28), -8, 8);
    if (shiftM !== 0) {
      run.stats.consciousness = clamp(beforeM + shiftM, 0, 100);
      statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - beforeM);
    }
    const beforeK = run.stats.karma;
    const shiftK = clamp(Math.round((0 - beforeK) * 0.35), -12, 12);
    if (shiftK !== 0) {
      run.stats.karma = clamp(beforeK + shiftK, -100, 100);
      statDeltas.karma = (statDeltas.karma || 0) + (run.stats.karma - beforeK);
    }
  }
  if (fx.grantTruthClue && Array.isArray(REINCARNATION_TRUTH_CLUES) && REINCARNATION_TRUTH_CLUES.length > 0) {
    if (!Array.isArray(meta.truthClues)) meta.truthClues = [];
    const nextClue =
      REINCARNATION_TRUTH_CLUES.find((c) => !meta.truthClues.includes(c)) ||
      REINCARNATION_TRUTH_CLUES[(Number(meta.totalRuns) || 0) % REINCARNATION_TRUTH_CLUES.length];
    if (!meta.truthClues.includes(nextClue)) {
      meta.truthClues.push(nextClue);
      if (meta.truthClues.length > 6) meta.truthClues = meta.truthClues.slice(-6);
    }
    notes.push(`輪迴真相線索：${nextClue}`);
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

  // 7. 記錄核心 NPC 今世關係 + 四大靈魂角色跨世記憶 + 輪迴真相碎片
  const npcId = cardView && CORE_NPC_CARD_MAP[cardView.id];
  const cardIdNow = (opts && opts.cardId) || (cardView && cardView.id) || "";
  const choiceIdNow = String((opts && opts.choiceId) || "");
  let lastNpcUpd = null;
  if (npcId) {
    if (!run.npcRelations || typeof run.npcRelations !== "object") run.npcRelations = {};
    const prev = run.npcRelations[npcId] || { met: 0, stance: "wary", lastEvent: "", lastCardTitle: "", lastStep: 0, betrayed: false, betrayalNote: "" };
    const upd = computeNpcUpdate(npcId, fx, {
      addedTags,
      addedImprints,
      clearedDemonContract,
      cardId: cardIdNow,
      choiceId: choiceIdNow,
      prevRel: prev,
      flags: run.flags
    });
    lastNpcUpd = upd;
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

  // 7b. 四大靈魂角色跨世記憶（meta.npcMemory）
  const affectedSoulIds = new Set();
  const primarySoulId = (cardView && SOUL_CHAR_CARD_MAP[cardView.id]) || (fx.soulProgress && fx.soulProgress.charId) || "";
  if (primarySoulId && SOUL_CHARACTERS_BY_ID[primarySoulId]) {
    affectedSoulIds.add(primarySoulId);
  }
  // 跨角色記仇檢查：例如喺 C040 斬殺或欺瞞惡魔寄體時同步更新惡魔跨世記憶
  if (choiceIdNow && SOUL_CHOICE_ATTITUDES.demon && SOUL_CHOICE_ATTITUDES.demon[choiceIdNow]) {
    affectedSoulIds.add("demon");
  }
  if (affectedSoulIds.size > 0 && meta) {
    if (!meta.npcMemory || typeof meta.npcMemory !== "object") meta.npcMemory = createDefaultNpcMemory();
    if (!Array.isArray(meta.truthFragments)) meta.truthFragments = [];
    const runNumNow = Math.max(Number(run.flags && run.flags.runNumber) || 0, (Number(meta.totalRuns) || 0) + 1);
    affectedSoulIds.forEach((cid) => {
      const mem = normalizeSoulMemoryEntry(meta.npcMemory[cid], cid, meta.imprints || [], meta.truthFragments || []);
      const choiceSpec = (SOUL_CHOICE_ATTITUDES[cid] && choiceIdNow) ? SOUL_CHOICE_ATTITUDES[cid][choiceIdNow] : null;
      const progSpec = fx.soulProgress && fx.soulProgress.charId === cid ? fx.soulProgress : null;
      const updForChar = cid === npcId ? lastNpcUpd : null;

      mem.encounters = (Number(mem.encounters) || 0) + 1;
      mem.lastRunMet = runNumNow;
      mem.lastCardTitle = (cardView && (cardView.title || cardView.id)) || mem.lastCardTitle || "";

      const resolvedAtt = (progSpec && progSpec.attitude) || (choiceSpec && choiceSpec.attitude) || "";
      const resolvedNote = (choiceSpec && choiceSpec.note) || (updForChar && updForChar.lastEvent) || "";

      if (resolvedAtt === "betrayed" || (updForChar && updForChar.betrayed)) {
        mem.betrayed = true;
        mem.betrayalReason = (choiceSpec && choiceSpec.note) || (updForChar && updForChar.betrayalNote) || mem.betrayalReason || "前世曾背棄舊約";
        uniquePush(mem.attitudes, "betrayed");
      }
      if (resolvedAtt === "saved") {
        mem.saved = true;
        uniquePush(mem.attitudes, "saved");
      }
      if (resolvedAtt === "allied" || (updForChar && updForChar.stance === "friendly" && !mem.betrayed)) {
        mem.allied = true;
        uniquePush(mem.attitudes, "allied");
      }
      if (resolvedAtt === "defeated") {
        mem.defeated = true;
        uniquePush(mem.attitudes, "defeated");
      }
      if (resolvedAtt === "secret") {
        mem.secretTouched = true;
        uniquePush(mem.attitudes, "secret");
      }
      if (resolvedNote) {
        mem.lastAction = resolvedNote;
      }

      if (progSpec && Number(progSpec.toTier) > mem.tier) {
        mem.tier = Math.min(3, Math.floor(Number(progSpec.toTier)));
      } else if (mem.tier === 0) {
        mem.tier = 1;
      }
      mem.attitudes = mem.attitudes.slice(0, 8);
      meta.npcMemory[cid] = mem;
    });
  }

  // 7c. 輪迴真相碎片收錄（永久寫入 meta.truthFragments）
  const newlyUnlockedFragments = [];
  if (fx.grantTruthFragment && TRUTH_FRAGMENTS_BY_ID[fx.grantTruthFragment] && meta) {
    if (!Array.isArray(meta.truthFragments)) meta.truthFragments = [];
    const frag = TRUTH_FRAGMENTS_BY_ID[fx.grantTruthFragment];
    if (!meta.truthFragments.includes(frag.id)) {
      meta.truthFragments.push(frag.id);
      newlyUnlockedFragments.push(frag);
      notes.push(`輪迴真相碎片收錄：「${frag.title}」已刻入前世檔案館真相星盤！`);
    }
    if (!meta.npcMemory || typeof meta.npcMemory !== "object") meta.npcMemory = createDefaultNpcMemory();
    const cMem = normalizeSoulMemoryEntry(meta.npcMemory[frag.charId], frag.charId, meta.imprints || [], meta.truthFragments);
    cMem.tier = 3;
    cMem.secretTouched = true;
    uniquePush(cMem.attitudes, "secret");
    cMem.encounters = Math.max(1, cMem.encounters);
    meta.npcMemory[frag.charId] = cMem;

    const runNumCheck = Math.max(Number(run.flags && run.flags.runNumber) || 0, (Number(meta.totalRuns) || 0) + 1);
    if (
      ((Number(meta.totalRuns) || 0) >= 2 || runNumCheck >= 3) &&
      meta.truthFragments.length >= 3 &&
      !run.seenCards.includes("C135") &&
      !run.delayedQueue.some((q) => q.cardId === "C135")
    ) {
      run.delayedQueue.push({
        cardId: "C135",
        dueStep: Math.max(14, (Number(run.step) || 1) + 2),
        priority: 320
      });
      notes.push("星盤碎片劇烈共鳴，第三幕盡頭將浮現意識之源……");
    }
  }

  // 8. 樹大招風（#王權血脈 提前至 78）與神忌／力量反噬
  let endingId = fx.ending || "";
  let causeCode = endingId ? "explicit_card" : "";
  let tallPoppyTriggered = false;
  let powerOverloadFatal = false;
  const hasRoyalNow = run.tags.includes("#王權血脈");
  if (!endingId && run.stats.power >= 85) {
    tallPoppyTriggered = true;
    const backlash = hasRoyalNow ? randomInt(7, 11, rng) : randomInt(5, 9, rng);
    const prevT = run.stats.threat;
    run.stats.threat = clamp(prevT + backlash, 0, 100);
    statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
    notes.push(`樹大招風：權能震懾各方引來忌憚，殺機額外 +${backlash}`);
    if (hasRoyalNow) {
      relicEvents.push({
        tag: "#王權血脈",
        tone: "danger",
        priority: 3,
        text: `王權血脈鋒芒難掩，招來額外忌憚（殺機 +${backlash}）`
      });
    }
  } else if (!endingId && hasRoyalNow && run.stats.power >= 78) {
    tallPoppyTriggered = true;
    const backlash = randomInt(4, 7, rng);
    const prevT = run.stats.threat;
    run.stats.threat = clamp(prevT + backlash, 0, 100);
    statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
    notes.push(`王權鋒芒：舊朝血脈難以掩藏，殺機額外 +${backlash}`);
    relicEvents.push({
      tag: "#王權血脈",
      tone: "danger",
      priority: 3,
      text: `王權血脈鋒芒難掩，提前引來忌憚（殺機 +${backlash}）`
    });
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

  // 10. 檢查雙向走鋼絲結局、#星辰火種擋劫與第三幕共鳴生存籌碼
  const isAct3 = Boolean(run.isImmortal || (Number(run.step) || 1) >= 13);
  const activeSyns = toArray(run.flags.activeSynergies).map(String);
  const usedShields = [...new Set(toArray(run.flags.synergyShieldsUsed).map(String))];
  const useSynergyShield = (id) => {
    if (!usedShields.includes(id)) usedShields.push(id);
    run.flags.synergyShieldsUsed = usedShields;
  };

  if (!endingId) {
    if (powerOverloadFatal) {
      if (isAct3 && activeSyns.includes("blood_crown") && !usedShields.includes("blood_crown")) {
        useSynergyShield("blood_crown");
        run.stats.power = 78;
        run.flags.powerOverloadSteps = 0;
        const prevM = run.stats.consciousness;
        const prevK = run.stats.karma;
        run.stats.consciousness = clamp(prevM - 10, 1, 99);
        run.stats.karma = clamp(prevK - 12, -99, 99);
        statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - prevM);
        statDeltas.karma = (statDeltas.karma || 0) + (run.stats.karma - prevK);
        powerOverloadFatal = false;
        trumpTriggered = { type: "crown", title: "染血冠冕・強壓神忌", source: "synergy:blood_crown" };
        notes.push("共鳴「染血冠冕」發動：強行壓下神忌反噬，但理智與業力受損！");
        relicEvents.push({
          synergyId: "blood_crown",
          tone: "crimson",
          priority: 5,
          text: "共鳴「染血冠冕」強行壓下神忌反噬！"
        });
      } else {
        causeCode = "power_100";
        endingId = run.isImmortal
          ? "E10"
          : run.tags.includes("#王權血脈")
            ? "E04"
            : run.tags.includes("#白塔公敵")
              ? "E07"
              : "E03";
      }
    }

    if (!endingId && run.stats.threat >= 100) {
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
      } else if (isAct3 && activeSyns.includes("dawn_lone_star") && !usedShields.includes("dawn_lone_star")) {
        useSynergyShield("dawn_lone_star");
        run.stats.threat = 72;
        const prevP = run.stats.power;
        run.stats.power = clamp(prevP - 10, 1, 99);
        statDeltas.power = (statDeltas.power || 0) + (run.stats.power - prevP);
        const curM = run.stats.consciousness;
        const nudge = curM < 50 ? Math.min(10, 50 - curM) : -Math.min(10, curM - 50);
        run.stats.consciousness = clamp(curM + nudge, 1, 99);
        statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - curM);
        trumpTriggered = { type: "star", title: "破曉孤星・共鳴破圍", source: "synergy:dawn_lone_star" };
        notes.push("共鳴「破曉孤星」覺醒護主：逼退致命圍剿並回穩心神，鋒芒略損！");
        relicEvents.push({
          synergyId: "dawn_lone_star",
          tone: "gold",
          priority: 5,
          text: "共鳴「破曉孤星」替你抵禦致命圍剿！"
        });
      } else if (isAct3 && activeSyns.includes("heretic_pharaoh") && !usedShields.includes("heretic_pharaoh")) {
        useSynergyShield("heretic_pharaoh");
        run.stats.threat = 74;
        const prevK = run.stats.karma;
        run.stats.karma = clamp(prevK - 10, -99, 99);
        statDeltas.karma = (statDeltas.karma || 0) + (run.stats.karma - prevK);
        if (!run.isImmortal) {
          run.maxAge = clamp(run.maxAge - 5, Math.max(35, run.age + 2), 98);
        }
        trumpTriggered = { type: "blade", title: "禁忌法老・黃沙反噬", source: "synergy:heretic_pharaoh" };
        notes.push("共鳴「禁忌法老」喚起古咒沙暴反噬追兵，業力與壽限受損！");
        relicEvents.push({
          synergyId: "heretic_pharaoh",
          tone: "crimson",
          priority: 5,
          text: "共鳴「禁忌法老」捲起沙暴硬抗圍剿！"
        });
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
    }

    if (!endingId && (run.stats.consciousness <= 0 || run.stats.consciousness >= 100)) {
      const wasHigh = run.stats.consciousness >= 100;
      if (run.tags.includes("#星辰火種") && !run.flags.starSparkSpent) {
        run.flags.starSparkSpent = true;
        run.stats.consciousness = wasHigh ? 74 : 26;
        const prevP = run.stats.power;
        run.stats.power = clamp(prevP - 6, 1, 99);
        statDeltas.power = (statDeltas.power || 0) + (run.stats.power - prevP);
        if (!run.isImmortal && run.age + 3 < run.maxAge) {
          run.age += 3;
        }
        trumpTriggered = { type: "star", title: "星辰火種・碎裂擋劫", source: "#星辰火種" };
        notes.push("星辰火種碎裂熄滅，強行將你的意識拉回安全邊緣！");
        relicEvents.push({
          tag: "#星辰火種",
          tone: "astral",
          priority: 5,
          text: "星辰火種碎裂，替你擋下一劫"
        });
      } else if (isAct3 && activeSyns.includes("abyss_prophet") && !usedShields.includes("abyss_prophet")) {
        useSynergyShield("abyss_prophet");
        run.stats.consciousness = wasHigh ? 66 : 34;
        const prevT = run.stats.threat;
        run.stats.threat = clamp(prevT + 10, 0, 99);
        statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
        if (!run.isImmortal && run.age + 4 < run.maxAge) {
          run.age += 4;
        }
        trumpTriggered = { type: "star", title: "深淵先知・錨定神智", source: "synergy:abyss_prophet" };
        notes.push("共鳴「深淵先知」錨定神智，免於意識異變——代價係殺機與歲月流失！");
        relicEvents.push({
          synergyId: "abyss_prophet",
          tone: "astral",
          priority: 5,
          text: "共鳴「深淵先知」強行錨定神智！"
        });
      } else if (wasHigh) {
        causeCode = "mind_100";
        endingId = "E09";
      } else {
        causeCode = "mind_0";
        if (run.isImmortal) {
          endingId = run.tags.includes("#古神低語") ? "E09" : "E11";
        } else if (run.tags.includes("#古神低語")) {
          endingId = "E09";
        } else {
          endingId = "E08";
        }
      }
    }

    if (!endingId && run.stats.power <= 0) {
      if (isAct3 && activeSyns.includes("heretic_pharaoh") && !usedShields.includes("heretic_pharaoh")) {
        useSynergyShield("heretic_pharaoh");
        run.stats.power = 32;
        const prevK = run.stats.karma;
        run.stats.karma = clamp(prevK - 10, -99, 99);
        statDeltas.karma = (statDeltas.karma || 0) + (run.stats.karma - prevK);
        trumpTriggered = { type: "blade", title: "禁忌法老・古咒續力", source: "synergy:heretic_pharaoh" };
        notes.push("共鳴「禁忌法老」以古墓紅心強行續力，避免力竭喪命！");
        relicEvents.push({
          synergyId: "heretic_pharaoh",
          tone: "crimson",
          priority: 5,
          text: "共鳴「禁忌法老」以古咒強行續力！"
        });
      } else {
        causeCode = "power_0";
        endingId = "E03";
      }
    }

    if (!endingId && (run.stats.karma >= 100 || run.stats.karma <= -100)) {
      const wasHighK = run.stats.karma >= 100;
      if (isAct3 && activeSyns.includes("exiled_heretic") && !usedShields.includes("exiled_heretic")) {
        useSynergyShield("exiled_heretic");
        run.stats.karma = wasHighK ? 68 : -68;
        const prevT = run.stats.threat;
        const prevM = run.stats.consciousness;
        run.stats.threat = clamp(prevT + 14, 0, 99);
        run.stats.consciousness = clamp(prevM - 8, 1, 99);
        statDeltas.threat = (statDeltas.threat || 0) + (run.stats.threat - prevT);
        statDeltas.consciousness = (statDeltas.consciousness || 0) + (run.stats.consciousness - prevM);
        trumpTriggered = { type: "crown", title: "逆教孤王・傲骨拒獻", source: "synergy:exiled_heretic" };
        notes.push("共鳴「逆教孤王」拒絕極端獻祭與墮落，強行穩住因果——代價係殺機急升！");
        relicEvents.push({
          synergyId: "exiled_heretic",
          tone: "gold",
          priority: 5,
          text: "共鳴「逆教孤王」穩住極端業力！"
        });
      } else if (wasHighK) {
        causeCode = "karma_pos_100";
        endingId = "E07";
      } else {
        causeCode = "karma_neg_100";
        endingId = "E05";
      }
    }

    if (!endingId && !run.isImmortal && run.age >= run.maxAge) {
      causeCode = "age_limit";
      endingId = run.stats.karma >= 20 ? "E01" : "E02";
    }
  }

  // 重新同步年歲／壽限總變動與最高壽元紀錄
  ageDeltaTotal = run.age - prevAge;
  actualMaxAgeDelta = run.maxAge - prevMaxAge;
  if (run.age > meta.maxAgeReached) {
    meta.maxAgeReached = run.age;
  }

  // 精簡並去重遺物回饋（最多保留 4 條，高優先度護盾與共鳴排最前）
  const dedupedRelicMap = new Map();
  relicEvents.forEach((ev) => {
    if (!ev || !ev.text) return;
    const prev = dedupedRelicMap.get(ev.text);
    if (!prev || (ev.priority || 0) > (prev.priority || 0)) {
      dedupedRelicMap.set(ev.text, ev);
    }
  });
  const finalRelicEvents = [...dedupedRelicMap.values()]
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))
    .slice(0, 4)
    .map(({ tag, synergyId, tone, text }) => ({
      ...(tag ? { tag } : {}),
      ...(synergyId ? { synergyId } : {}),
      tone: tone || "gold",
      text
    }));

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
    const explicitReason = fx.endingReason ? interpolateText(fx.endingReason, run, meta) : "";
    const cause = describeEndingCause(endingId, run, {
      causeCode,
      tallPoppyTriggered,
      cardTitle: cardView ? cardView.title : "",
      explicitReason
    });
    sound =
      endingObj.trueEndVariant === "claim_loom"
        ? "true_claim"
        : endingObj.trueEndVariant === "burn_loom"
          ? "true_burn"
          : (endingObj.deathType === "epic" ? "immortal" : "death");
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
      relicEvents: finalRelicEvents,
      newlyActivatedSynergies: newlyActivatedSynergies.map((s) => s.id),
      newlyUnlockedFragments: newlyUnlockedFragments.map((f) => f.id),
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
      relicEvents: finalRelicEvents,
      newlyActivatedSynergies: newlyActivatedSynergies.map((s) => s.id),
      newlyUnlockedFragments: newlyUnlockedFragments.map((f) => f.id),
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
    relicEvents: finalRelicEvents,
    newlyActivatedSynergies,
    newlyUnlockedFragments,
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
  if (ctx.explicitReason) {
    return {
      warningText: `你喺${cardTitle}作出嘅最終抉擇，已經叩開真相終局${label}……`,
      causeSummary: ctx.explicitReason
    };
  }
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

  // 記錄「前世殘影」（最多保留最近 3 世，供後續輪迴《鏡中殘影：前世的審判》宿敵登場）
  if (!Array.isArray(meta.pastEchoes)) meta.pastEchoes = [];
  const echoRec = buildPastLifeEcho(run, meta, ending, opts.causeCode || "", unlockedTitles);
  if (echoRec) {
    meta.pastEchoes.unshift(echoRec);
    if (meta.pastEchoes.length > 3) meta.pastEchoes = meta.pastEchoes.slice(0, 3);
  }

  return { ending, unlockedTitles, unlockedDestinies, analysis, echo: echoRec };
}

export function rollMidRoadAmbush(run, meta, cardsById, rng = Math.random) {
  if (!run || !run.active || run.status !== "playing") return null;
  const step = Number(run.step) || 0;
  const lastAmbush = Number(run.flags && run.flags.lastAmbushStep) || 0;
  const threat = Number(run.stats.threat) || 0;
  const highThreat = threat >= 50;
  const royalTallPoppy = Array.isArray(run.tags) && run.tags.includes("#王權血脈") && (Number(run.stats.power) || 0) >= 78;
  const tallPoppy = (Number(run.stats.power) || 0) >= 82 || royalTallPoppy;
  const hasWhiteTowerFoe = Array.isArray(run.tags) && run.tags.includes("#白塔公敵");
  // 兩次突襲之間至少間隔 3 段正常路程（step - lastAmbush >= 4）
  if (step < 4 || (!highThreat && !tallPoppy) || (lastAmbush > 0 && step - lastAmbush < 4)) {
    return null;
  }

  let chance = 0.38;
  if (threat >= 68) chance += 0.18;
  if (threat >= 82) chance += 0.22;
  if (tallPoppy && highThreat) chance += 0.08;
  if (hasWhiteTowerFoe) chance += 0.08;
  chance = Math.min(hasWhiteTowerFoe ? 0.82 : 0.78, chance);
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
    if (id === "C124" && (hasWhiteTowerFoe || run.stats.karma <= -40)) w += hasWhiteTowerFoe ? 22 : 16;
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
  run.fateInsightCardId = "";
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
  run.fateInsightCardId = "";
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
    return !isCardBlockedByAct(card, run, true, meta);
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

// ---------- 四大核心角色跨世記憶與真相星盤摘要 ----------
export function getSoulCharacterSummary(meta) {
  const m = meta && typeof meta === "object" ? meta : createDefaultMeta();
  const imprints = Array.isArray(m.imprints) ? m.imprints : [];
  const truthFragments = Array.isArray(m.truthFragments) ? m.truthFragments : [];
  const rawNpcMem = m.npcMemory && typeof m.npcMemory === "object" ? m.npcMemory : {};

  return SOUL_CHARACTERS.map((charDef) => {
    const memory = normalizeSoulMemoryEntry(rawNpcMem[charDef.id], charDef.id, imprints, truthFragments);
    const fragment = TRUTH_FRAGMENTS_BY_ID[charDef.fragmentId] || null;
    const hasFragment = truthFragments.includes(charDef.fragmentId);
    const stance = memory.encounters > 0 ? resolveSoulCrossStance(memory) : "neutral";
    return {
      ...charDef,
      memory,
      fragment,
      hasFragment,
      stance,
      stanceLabel: STANCE_LABELS[stance] || "初遇"
    };
  });
}
