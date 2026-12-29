/* ==========================================================================
   《意識之途：無盡命運》 — 第一人稱沉浸視角主控制器
   v20261229g：
     - 大作化第四階段升級：實體卡牌物理滑動手感（Reigns 級左右拖曳、傾斜阻尼、浮水印標籤、預告圓點連動、回彈與觸覺微震）× 商業級雙軌音檔與實錄 SFX 支援系統（附靜默降級與獨立音量滑桿）× 畫面張力微震／暗角閃爍與減少動態效果開關
     - 大作化第三階段升級：四大核心靈魂角色跨世記憶 × 輪迴真相碎片與「真相星盤」 × 終極隱藏真結局 E21–E22
     - 大作化第二階段升級：雙刃劍命運遺物構築系統 × 5 組隱藏雙遺物共鳴 × 第三幕破局抉擇與生存籌碼
     - 大作化第一階段升級：前世殘影宿敵《鏡中殘影：前世的審判》× 逆命燃燒（焚牌改命／窺視天機）
     - 《Reigns》式雙向走鋼絲平衡：四維極端歸零／爆滿皆具致命風險、取消免費午餐與拉大抉擇代價
     - 選項懸停／長按圓點預告（中性大小圓點；窺視天機時顯示克制升跌箭頭）＋ 瀕危暗紅／幽藍呼吸邊緣
     - 稱號與前世宿命提高門檻貴精不貴多，並於結算畫面與稱號牆顯示具體「獲得原因」
     - 暗黑奇幻低頻擬音系統（羊皮紙摩擦、古木輕拍、幽霧大提琴、心跳低鳴與古老暗銅鐘）
   ========================================================================== */

import {
  MORTAL_BLANK_ORIGIN,
  DESTINIES,
  DESTINIES_BY_ID,
  TAG_META,
  FATE_RELICS_BY_TAG,
  RELIC_SYNERGIES,
  RELIC_SYNERGIES_BY_ID,
  IMPRINTS,
  IMPRINTS_BY_ID,
  TITLES,
  TITLES_BY_ID,
  ENDINGS,
  ENDINGS_BY_ID,
  SOUL_CHARACTERS,
  TRUTH_FRAGMENTS,
  TRUTH_FRAGMENTS_BY_ID
} from "./data-meta.js?v=20261229g";
import { CARDS_ALL, CARDS_BY_ID } from "./cards/index.js?v=20261229g";
import {
  allocateUniqueSaveCode,
  copyTextCompat,
  downloadCloudSave,
  fetchLeaderboard,
  generateSaveCode,
  loadCachedLeaderboard,
  loadLocal,
  maskSaveCode,
  normalizeSaveCode,
  saveLocal,
  syncLeaderboard,
  uploadCloudSave
} from "./cloud.js?v=20261229g";
import { audio } from "./audio.js?v=20261229g";
import { ParticleField } from "./particles.js?v=20261229g";
import { SCENES, resolveCardVisual } from "./visuals.js?v=20261229g";
import {
  svgIcon,
  getOriginIcon,
  getTitleIcon,
  getEndingIcon,
  getImprintIcon
} from "./icons.js?v=20261229g";
import {
  advanceAfterOutcome,
  chooseOption,
  commitPendingEnding,
  confirmFateFlip,
  createDefaultMeta,
  createIdleRun,
  determineVisualTheme,
  evaluateDangerState,
  evaluateDestinies,
  evaluateRelicSynergies,
  executeFateBurnInsight,
  executeFateBurnTear,
  getActiveSynergies,
  getCurrentAct,
  getFateBurnStatus,
  getFateFlipChoice,
  getMaxFateBurns,
  getSoulCharacterSummary,
  normalizeMeta,
  normalizeRun,
  peekFateFlip,
  pickFateFlip,
  previewChoiceDirections,
  previewChoiceImpacts,
  rerollFateFlip,
  resolveCardView,
  startNewRun,
  syncTravelerIdentity
} from "./engine.js?v=20261229g";

const $ = (id) => document.getElementById(id);
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const TRAVEL_MS = 1480;
const AMBUSH_CUT_AT_MS = 660;
const AMBUSH_HOLD_MS = 780;
const TRUMP_FX_MS = 840;
const AWAKENING_MS = 2100;
const DESTINY_RITUAL_MS = 1450;

const FATE_TIER_LABELS = {
  great: "大吉奇遇",
  mid: "中等收穫",
  peril: "驚險代價"
};
const TUTORIAL_LOCAL_KEY = "consciousness-odyssey_tutorialDone";
const REDUCED_MOTION_LOCAL_KEY = "consciousness-odyssey_reducedMotion";

const ICON_SOUND_ON = svgIcon("soundOn", 16);
const ICON_SOUND_OFF = svgIcon("soundOff", 16);

const state = {
  saveCode: "",
  meta: createDefaultMeta(),
  run: createIdleRun(),
  titleTab: "全部",
  archiveTab: "destinies",
  lbSort: "endings",
  lbList: [],
  syncTimer: null,
  syncBusy: false,
  syncPending: false,
  syncPendingLb: false,
  nodeDepth: 1,
  lastAddedImprints: [],
  lastUnlockedTitles: [],
  lastUnlockedDestinies: [],
  lastUnlockedFragments: [],
  lastActivatedSynergies: [],
  activePlate: "a",
  activeSceneId: "",
  activeEntityKey: "",
  traveling: false,
  burningFate: false,
  swipeChoices: [],
  swipeCommitting: false,
  choiceCommitting: false,
  impactTimer: null,
  swipeCommitTimer: null,
  swipeSpringTimer: null,
  reducedMotion: false,
  travelTimer: null,
  travelFadeTimer: null,
  ambushTimer: null,
  fateBurnTimer: null,
  fateRevealTimer: null,
  trumpTimer: null,
  relicFeedbackTimer: null,
  synergyBannerTimer: null,
  fragmentBannerTimer: null,
  fragmentBannerQueue: [],
  fragmentBannerActive: false,
  synergyQueue: [],
  synergyShowing: false,
  destinyQueue: [],
  destinyShowing: false,
  launching: false,
  activeInfoAnchor: null,
  activeInfoPinned: false
};

const particles = new ParticleField($("bg-particles"));

// ---------- 輔助 ----------
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatKarma(val) {
  const n = Number(val) || 0;
  return n > 0 ? `+${n}` : String(n);
}

const STAT_DELTA_LABELS = {
  consciousness: "意識",
  power: "權能",
  karma: "業力",
  threat: "殺機"
};

function renderCompactDeltasHtml(entry) {
  const parts = [];
  if (entry.ageDelta) {
    parts.push(`<span class="delta-chip ${entry.ageDelta < 0 ? "is-pos" : ""}">年歲 ${entry.ageDelta > 0 ? "+" : ""}${entry.ageDelta}</span>`);
  }
  if (entry.maxAgeDelta) {
    parts.push(`<span class="delta-chip ${entry.maxAgeDelta > 0 ? "is-pos" : "is-neg"}">壽限 ${entry.maxAgeDelta > 0 ? "+" : ""}${entry.maxAgeDelta}</span>`);
  }
  Object.entries(entry.statDeltas || {}).forEach(([k, v]) => {
    if (!v) return;
    const good = k === "threat" ? v < 0 : v > 0;
    parts.push(`<span class="delta-chip ${good ? "is-pos" : "is-neg"}">${escapeHtml(STAT_DELTA_LABELS[k] || k)} ${v > 0 ? "+" : ""}${v}</span>`);
  });
  (entry.addedTags || []).forEach((t) => {
    parts.push(`<span class="delta-chip is-tag">+ ${escapeHtml(t)}</span>`);
  });
  (entry.removedTags || []).forEach((t) => {
    parts.push(`<span class="delta-chip">− ${escapeHtml(t)}</span>`);
  });
  return parts.join("");
}

function getInfoHelpPayload(key) {
  const r = state.run;
  switch (key) {
    case "stat_age":
      return {
        title: "壽元（光陰）",
        body: "凡軀在世間流轉的光陰。每踏出一步，歲月便會悄然推進；當光陰所剩無幾之時，命運往往不再容人喘息。"
      };
    case "stat_mind":
      return {
        title: "意識（心智）",
        body: "維繫自我與理智的微光。面對難以言喻的異象時，它會替你守住心神；若微光漸漸黯淡，眼前的世界恐怕會變得不再可信。"
      };
    case "stat_power":
      return {
        title: "權能（鋒芒）",
        body: "你所掌握的力量與威勢。鋒芒愈盛，越能撬動常人難以觸及的局勢——只是過於耀眼的光芒，難免會引來暗處的目光。"
      };
    case "stat_karma":
      return {
        title: "業力（因果）",
        body: "世間對你所作所為的無聲迴響。偏於明淨或沉於幽暗，都會在不知不覺間，改變旁人看你的眼神與前路的氣息。"
      };
    case "stat_threat":
      return {
        title: "殺機（暗湧）",
        body: "潛伏在身後的寒意與敵意。當這股氣息愈積愈濃，平靜的長夜或許很快就會被打破。"
      };
    case "badge_act": {
      const actInfo = getCurrentAct(r);
      const actDescMap = {
        act1: "初入迷霧的起點：你正一步步摸索世間脈絡，留下的選擇將成為往後的伏筆。",
        act2: "暗湧漸起之時：過往種下的因果開始在暗處交織，前路將不再平靜。",
        act3: "命運收束之際：所有累積的迴響正朝你聚攏，終局的帷幕緩緩拉開。",
        immortal_warmup: "漫長歲月的新篇：你已跨越凡塵光陰，靜看世事更迭與遠方的暗影。",
        immortal_climax: "長夜將至之刻：跨越世代的因果正匯聚於眼前，真正的考驗近在咫尺。"
      };
      return {
        title: actInfo.label || "當前幕次",
        body: actDescMap[actInfo.key] || "標示你此刻身處的旅程篇章。"
      };
    }
    case "badge_tension": {
      const parts = [];
      const hasRoyal = Array.isArray(r.tags) && r.tags.includes("#王權血脈");
      if ((Number(r.stats.power) || 0) >= 100) {
        parts.push("神忌反噬：鋒芒已滿溢至凡軀難載之境，隨時引來滅頂迴響。");
      } else if ((Number(r.stats.power) || 0) >= 85 || (hasRoyal && (Number(r.stats.power) || 0) >= 78)) {
        parts.push("樹大招風：你的名聲與鋒芒已引起暗處注意。");
      }
      if ((Number(r.stats.karma) || 0) >= 60) {
        parts.push("暗影窺伺：過於明淨的光，往往會招來陰影中的凝視。");
      } else if ((Number(r.stats.karma) || 0) <= -55) {
        parts.push("聖光通緝：沉於幽暗的足跡，已被某些目光悄然記下。");
      }
      return {
        title: "警戒狀態",
        body: parts.join(" ") || "四周暫時風平浪靜。"
      };
    }
    case "badge_causal": {
      const cnt = Number(r.causalCardsTriggered) || 0;
      return {
        title: `因果連鎖（${cnt}）`,
        body: "過往抉擇在今世激起的暗中迴響，你的足跡正悄然改寫前路。"
      };
    }
    default:
      return null;
  }
}

const canHoverFine = () => {
  try {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return false;
  }
};

function hideInfoPopover() {
  const pop = $("info-popover");
  if (pop) pop.classList.add("hidden");
  state.activeInfoAnchor = null;
  state.activeInfoPinned = false;
}

function buildRelicPopoverPayload(tag, run) {
  const relic = FATE_RELICS_BY_TAG[tag];
  if (!relic) {
    const info = TAG_META[tag];
    return {
      title: tag,
      body: (info && info.desc) || "你喺呢一世留低嘅命運狀態，可能暗中影響後續對話與抉擇。"
    };
  }
  const title = tag === "#惡魔契約"
    ? "命運遺物 · 猩紅血契（#惡魔契約）"
    : `命運遺物 · ${relic.name}`;
  let statusText = "狀態：被動規則生效中";
  if (tag === "#星辰火種") {
    statusText = run?.flags?.starSparkSpent
      ? "狀態：已熄滅（本世已擋下一劫）"
      : "狀態：微光燃燒中（尚可擋劫 1 次）";
  } else if (tag === "#預知之眼") {
    const fb = getFateBurnStatus(run);
    statusText = fb.eyeFreeInsightAvailable
      ? "本幕首次「窺視天機」：免耗意識"
      : "本幕免費窺視天機：已動用";
  } else if (tag === "#自由意志") {
    statusText = `本世逆命燃燒上限：${getMaxFateBurns(run)} 次`;
  }
  return {
    title,
    body: "",
    epithet: relic.epithet,
    boon: relic.boon,
    bane: relic.bane,
    statusText
  };
}

function buildSynergyPopoverPayload(synId, run) {
  const syn = RELIC_SYNERGIES_BY_ID[synId];
  if (!syn) return null;
  const isAct3 = Boolean(run?.isImmortal || (Number(run?.step) || 1) >= 13);
  const usedChoices = Array.isArray(run?.flags?.synergyChoicesUsed) ? run.flags.synergyChoicesUsed : [];
  const usedShields = Array.isArray(run?.flags?.synergyShieldsUsed) ? run.flags.synergyShieldsUsed : [];
  const choiceUsed = usedChoices.includes(synId);
  const shieldUsed = usedShields.includes(synId);
  let statusText = "狀態：第三幕共鳴待機中";
  if (isAct3) {
    statusText = `第三幕抉擇：${choiceUsed ? "已動用" : "可觸發"} · 保命籌碼：${shieldUsed ? "已消耗" : "待機中"}`;
  }
  return {
    title: `隱藏共鳴 · ${syn.name}`,
    body: syn.effectDesc,
    epithet: syn.epithet,
    boon: `共鳴印記：${syn.tags.join(" ＋ ")}`,
    bane: "",
    statusText
  };
}

function showInfoPopover(anchorEl, titleOrPayload, bodyArg = "") {
  const pop = $("info-popover");
  const tEl = $("info-popover-title");
  const bEl = $("info-popover-body");
  const dEl = $("info-popover-details");
  if (!pop || !anchorEl || !titleOrPayload) return;

  const isObj = typeof titleOrPayload === "object";
  const title = isObj ? titleOrPayload.title : String(titleOrPayload);
  const body = isObj ? (titleOrPayload.body || "") : String(bodyArg || "");
  if (!title) return;

  tEl.textContent = title;
  bEl.textContent = body;
  bEl.classList.toggle("hidden", !body);

  if (dEl) {
    const hasDetails = isObj && Boolean(titleOrPayload.epithet || titleOrPayload.boon || titleOrPayload.bane || titleOrPayload.statusText);
    if (hasDetails) {
      const parts = [];
      if (titleOrPayload.epithet) parts.push(`<div class="pop-epithet">「${escapeHtml(titleOrPayload.epithet)}」</div>`);
      if (titleOrPayload.boon) parts.push(`<div class="pop-rule-row is-boon">＋ ${escapeHtml(titleOrPayload.boon)}</div>`);
      if (titleOrPayload.bane) parts.push(`<div class="pop-rule-row is-bane">－ ${escapeHtml(titleOrPayload.bane)}</div>`);
      if (titleOrPayload.statusText) parts.push(`<div class="pop-status-pill">${escapeHtml(titleOrPayload.statusText)}</div>`);
      dEl.innerHTML = parts.join("");
      dEl.classList.remove("hidden");
    } else {
      dEl.innerHTML = "";
      dEl.classList.add("hidden");
    }
  }

  pop.classList.remove("hidden");
  state.activeInfoAnchor = anchorEl;

  // 先放進視窗量測實際寬高，再夾緊於視窗範圍內
  pop.style.left = "8px";
  pop.style.top = "8px";
  const aRect = anchorEl.getBoundingClientRect();
  const pRect = pop.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let left = aRect.left + aRect.width / 2 - pRect.width / 2;
  left = Math.max(8, Math.min(left, vw - pRect.width - 8));

  let top = aRect.bottom + 8;
  if (top + pRect.height > vh - 8) {
    top = Math.max(8, aRect.top - pRect.height - 8);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
}

function bindInfoTrigger(el, getPayload) {
  if (!el || typeof getPayload !== "function") return;
  el.addEventListener("mouseenter", () => {
    if (!canHoverFine() || state.activeInfoPinned) return;
    const p = getPayload();
    if (p) {
      showInfoPopover(el, p);
      state.activeInfoPinned = false;
    }
  });
  el.addEventListener("mouseleave", () => {
    if (!canHoverFine()) return;
    if (state.activeInfoAnchor === el && !state.activeInfoPinned) hideInfoPopover();
  });
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    const p = getPayload();
    if (!p) return;
    const pop = $("info-popover");
    const isSamePinned = state.activeInfoAnchor === el && state.activeInfoPinned && pop && !pop.classList.contains("hidden");
    if (isSamePinned) {
      hideInfoPopover();
    } else {
      showInfoPopover(el, p);
      state.activeInfoPinned = true;
    }
  });
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      const p = getPayload();
      if (p) {
        showInfoPopover(el, p);
        state.activeInfoPinned = true;
      }
    } else if (e.key === "Escape") {
      hideInfoPopover();
    }
  });
}

function clearRelicFeedback() {
  if (state.relicFeedbackTimer) {
    clearTimeout(state.relicFeedbackTimer);
    state.relicFeedbackTimer = null;
  }
  const bar = $("relic-feedback-bar");
  if (bar) {
    bar.classList.add("hidden");
    bar.innerHTML = "";
  }
}

function triggerRelicFeedback(events, { playSound = true } = {}) {
  if (!Array.isArray(events) || events.length === 0) return;
  const shown = events.slice(0, 2);
  if (playSound) {
    audio.playRelicPulse(shown[0].tone || "astral");
  }
  const tagsBar = $("active-tags-bar");
  if (tagsBar) {
    events.forEach((ev) => {
      let target = null;
      if (ev.synergyId) {
        target = tagsBar.querySelector(`.synergy-chip[data-synergy-id="${CSS.escape(ev.synergyId)}"]`);
      } else if (ev.tag) {
        target = tagsBar.querySelector(`.relic-chip[data-relic-tag="${CSS.escape(ev.tag)}"]`);
      }
      if (target) {
        target.classList.remove("is-relic-pulse");
        void target.offsetWidth;
        target.classList.add("is-relic-pulse");
        setTimeout(() => target.classList.remove("is-relic-pulse"), 1400);
      }
    });
  }
  const bar = $("relic-feedback-bar");
  if (!bar) return;
  bar.innerHTML = shown
    .map((ev) => {
      const icoName = ev.synergyId
        ? (RELIC_SYNERGIES_BY_ID[ev.synergyId]?.icon || "star")
        : (FATE_RELICS_BY_TAG[ev.tag]?.icon || "spark");
      return `<div class="relic-feedback-row tone-${escapeHtml(ev.tone || "gold")}">${svgIcon(icoName, 12, "icon-gold")}<span>${escapeHtml(ev.text)}</span></div>`;
    })
    .join("");
  bar.classList.remove("hidden");
  if (state.relicFeedbackTimer) clearTimeout(state.relicFeedbackTimer);
  state.relicFeedbackTimer = setTimeout(() => {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    state.relicFeedbackTimer = null;
  }, 4200);
}

function clearSynergyBanners() {
  if (state.synergyBannerTimer) {
    clearTimeout(state.synergyBannerTimer);
    state.synergyBannerTimer = null;
  }
  state.synergyQueue = [];
  state.synergyShowing = false;
  const ov = $("synergy-awaken-overlay");
  if (ov) ov.classList.add("hidden");
}

function processNextSynergyBanner() {
  if (state.synergyShowing || state.synergyQueue.length === 0) return;
  const syn = state.synergyQueue.shift();
  const ov = $("synergy-awaken-overlay");
  if (!ov || !syn) return;
  state.synergyShowing = true;
  ov.setAttribute("data-tone", syn.tone || "gold");
  const ico = $("synergy-awaken-icon");
  const nameEl = $("synergy-awaken-name");
  const subEl = $("synergy-awaken-sub");
  if (ico) ico.innerHTML = svgIcon(syn.icon || "star", 18, "icon-gold");
  if (nameEl) nameEl.textContent = syn.name;
  if (subEl) subEl.textContent = `${syn.tags.join(" ＋ ")} ・ ${syn.epithet || "第三幕將喚醒專屬抉擇與籌碼"}`;
  ov.classList.add("hidden");
  void ov.offsetWidth;
  ov.classList.remove("hidden");
  audio.playSynergyAwaken(syn.tone || "gold");
  state.synergyBannerTimer = setTimeout(() => {
    ov.classList.add("hidden");
    state.synergyShowing = false;
    state.synergyBannerTimer = null;
    processNextSynergyBanner();
  }, 2400);
}

function enqueueSynergyAwakenBanner(syn) {
  if (!syn || !syn.id) return;
  state.synergyQueue.push(syn);
  processNextSynergyBanner();
}

function hydrateStaticIcons() {
  document.querySelectorAll("[data-svg-icon]").forEach((el) => {
    const key = el.getAttribute("data-svg-icon");
    if (!key) return;
    const size = el.closest("h3") ? 17 : el.closest(".btn-journey") ? 18 : el.closest(".menu-chip") ? 13 : 14;
    el.innerHTML = svgIcon(key, size, el.closest(".menu-chip") || el.closest(".btn-journey") ? "" : "icon-gold");
  });
}

function preloadImage(src, timeoutMs = 850) {
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(done, timeoutMs);
    const img = new Image();
    img.onload = () => {
      clearTimeout(timer);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(done);
      } else {
        done();
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      done();
    };
    img.src = src;
  });
}

function showToast(text, duration = 2400) {
  const wrap = $("toast-container");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), duration);
}

function dismissBanner(el) {
  if (!el || !el.parentNode || el.dataset.closing === "1") return;
  el.dataset.closing = "1";
  el.classList.add("is-leaving");
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 280);
}

function showTitleUnlockBanner(titleObj) {
  if (!titleObj) return;
  const wrap = $("title-banner-container");
  if (!wrap) return;
  audio.playTitleUnlock();

  const el = document.createElement("div");
  el.className = "title-banner";
  el.setAttribute("role", "status");
  const reasonLine = titleObj.reason
    ? `<div class="title-banner-reason" style="font-size:11px;opacity:0.86;margin-top:2px;color:#f3e6c8;">${escapeHtml(titleObj.reason)}</div>`
    : "";
  el.innerHTML = `
    <div class="title-banner-left">
      <span class="title-banner-icon">${getTitleIcon(titleObj.id, 18, "icon-gold")}</span>
      <div class="title-banner-copy">
        <div class="title-banner-kicker">解鎖永久稱號！</div>
        <div class="title-banner-name">${escapeHtml(titleObj.name)}</div>
        ${reasonLine}
      </div>
    </div>`;

  const actions = document.createElement("div");
  actions.className = "title-banner-actions";

  const eqBtn = document.createElement("button");
  eqBtn.type = "button";
  eqBtn.className = "btn btn-sm btn-primary";
  eqBtn.textContent = "裝備";
  eqBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    state.meta.equippedTitleId = titleObj.id;
    persistAll(true);
    renderHome();
    renderTitlesModal();
    showToast(`已裝備稱號「${titleObj.name}」`);
    dismissBanner(el);
  });

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "title-banner-close";
  closeBtn.setAttribute("aria-label", "關閉提示");
  closeBtn.innerHTML = svgIcon("close", 13);
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dismissBanner(el);
  });

  actions.appendChild(eqBtn);
  actions.appendChild(closeBtn);
  el.appendChild(actions);
  el.addEventListener("click", () => dismissBanner(el));

  wrap.appendChild(el);
  setTimeout(() => dismissBanner(el), 2550);
}

// ---------- 前世宿命覺醒流金儀式 ----------
function enqueueDestinyUnlockRitual(destinyObj) {
  if (!destinyObj) return;
  state.destinyQueue.push(destinyObj);
  if (!state.destinyShowing) runNextDestinyRitual();
}

function runNextDestinyRitual() {
  const overlay = $("destiny-unlock-overlay");
  if (!overlay || state.destinyQueue.length === 0) {
    state.destinyShowing = false;
    return;
  }
  state.destinyShowing = true;
  const d = state.destinyQueue.shift();
  const iconEl = $("destiny-unlock-icon");
  const nameEl = $("destiny-unlock-name");
  const cardEl = overlay.querySelector(".destiny-unlock-card");
  if (iconEl) iconEl.innerHTML = getOriginIcon(d.id, 24);
  if (nameEl) nameEl.textContent = d.name;

  overlay.classList.add("hidden");
  if (cardEl) cardEl.classList.remove("is-active");
  void overlay.offsetWidth;
  overlay.classList.remove("hidden");
  if (cardEl) cardEl.classList.add("is-active");
  audio.playDestinyUnlock();

  setTimeout(() => {
    overlay.classList.add("hidden");
    if (cardEl) cardEl.classList.remove("is-active");
    setTimeout(runNextDestinyRitual, 140);
  }, DESTINY_RITUAL_MS);
}

// ---------- 輪迴真相碎片收錄儀式 ----------
function enqueueTruthFragmentBanner(fragObj) {
  if (!fragObj) return;
  state.fragmentBannerQueue.push(fragObj);
  if (!state.fragmentBannerActive) runNextTruthFragmentBanner();
}

function runNextTruthFragmentBanner() {
  const overlay = $("fragment-unlock-overlay");
  if (!overlay || state.fragmentBannerQueue.length === 0) {
    state.fragmentBannerActive = false;
    return;
  }
  state.fragmentBannerActive = true;
  const f = state.fragmentBannerQueue.shift();
  overlay.setAttribute("data-tone", f.tone || "cyan");
  const iconEl = $("fragment-unlock-icon");
  const nameEl = $("fragment-unlock-name");
  const subEl = $("fragment-unlock-sub");
  if (iconEl) iconEl.innerHTML = svgIcon(f.icon || "star", 20);
  if (nameEl) nameEl.textContent = f.title || "真相碎片";
  if (subEl) subEl.textContent = "前世檔案館「真相星盤」已解鎖新證詞";

  overlay.classList.add("hidden");
  void overlay.offsetWidth;
  overlay.classList.remove("hidden");
  audio.playTruthFragment();

  if (state.fragmentBannerTimer) clearTimeout(state.fragmentBannerTimer);
  state.fragmentBannerTimer = setTimeout(() => {
    overlay.classList.add("hidden");
    setTimeout(runNextTruthFragmentBanner, 180);
  }, 2400);
}

// ---------- 第 0 幕：迷霧甦醒開場過場 ----------
function playAwakeningCutscene(destinyId) {
  const overlay = $("awakening-overlay");
  const titleEl = $("awakening-title");
  const textEl = $("awakening-text");
  if (!overlay) return Promise.resolve();
  syncBgmMood("mist");

  const isBlank = !destinyId || destinyId === "mortal_blank";
  const dObj = !isBlank ? DESTINIES_BY_ID[destinyId] : null;
  if (titleEl) {
    titleEl.textContent = isBlank ? "第 0 幕 · 迷霧甦醒" : `第 0 幕 · 宿命重燃（${dObj ? dObj.name : ""}）`;
  }
  if (textEl) {
    textEl.textContent = isBlank
      ? "你喺迷霧中醒來，唔記得自己叫咩名、從何而來，只得一段無比清醒嘅自我意識。腳下係一條伸向未知奇幻世界嘅石路……"
      : `沉睡於輪迴深處嘅「${dObj ? dObj.name : "前世宿命"}」忽然甦醒。舊日嘅榮光同代價一齊湧入胸口——呢一世，你帶著記憶再踏上石路……`;
  }

  overlay.classList.remove("hidden", "is-leaving");
  void overlay.offsetWidth;

  return new Promise((resolve) => {
    const startTs = Date.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      overlay.removeEventListener("click", onClick);
      clearTimeout(timer);
      overlay.classList.add("is-leaving");
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.classList.remove("is-leaving");
        resolve();
      }, 360);
    };
    const onClick = () => {
      if (Date.now() - startTs < 500) return;
      finish();
    };
    overlay.addEventListener("click", onClick);
    const timer = setTimeout(finish, AWAKENING_MS);
  });
}

// ---------- 第 0 幕：迷霧引路互動式教學 ----------
function safeGetLocal(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getTutorialLocalKey(saveCode = state.saveCode) {
  const code = String(saveCode || "").trim().toUpperCase();
  return code ? `${TUTORIAL_LOCAL_KEY}_${code}` : TUTORIAL_LOCAL_KEY;
}

function isTutorialCompleted() {
  if (!state.meta) return false;
  if ((Number(state.meta.totalRuns) || 0) > 0) return true;
  if (Boolean(state.meta.tutorialCompleted)) return true;
  return safeGetLocal(getTutorialLocalKey(state.saveCode)) === "1";
}

function markTutorialCompleted() {
  if (state.meta) state.meta.tutorialCompleted = true;
  try {
    window.localStorage.setItem(getTutorialLocalKey(state.saveCode), "1");
  } catch {
    // ignore storage quota / privacy mode errors
  }
  persistAll(false);
}

function setTutPreviewStats(vals) {
  const ageText = $("tut-age-text");
  const ageFill = $("tut-age-fill");
  const mindText = $("tut-mind-text");
  const mindFill = $("tut-mind-fill");
  const powerText = $("tut-power-text");
  const powerFill = $("tut-power-fill");
  const karmaText = $("tut-karma-text");
  const karmaFill = $("tut-karma-fill");
  const threatText = $("tut-threat-text");
  const threatFill = $("tut-threat-fill");

  if (ageText) ageText.textContent = `${vals.age} / ${vals.maxAge}`;
  if (ageFill) ageFill.style.width = `${Math.max(0, Math.min(100, (vals.age / Math.max(1, vals.maxAge)) * 100)).toFixed(1)}%`;
  if (mindText) mindText.textContent = String(vals.mind);
  if (mindFill) mindFill.style.width = `${Math.max(0, Math.min(100, vals.mind))}%`;
  if (powerText) powerText.textContent = String(vals.power);
  if (powerFill) powerFill.style.width = `${Math.max(0, Math.min(100, vals.power))}%`;
  if (karmaText) karmaText.textContent = formatKarma(vals.karma);
  if (karmaFill) {
    if (vals.karma >= 0) {
      karmaFill.classList.remove("is-neg");
      karmaFill.style.left = "50%";
      karmaFill.style.width = `${Math.min(100, vals.karma) / 2}%`;
    } else {
      karmaFill.classList.add("is-neg");
      karmaFill.style.left = `${50 + Math.max(-100, vals.karma) / 2}%`;
      karmaFill.style.width = `${Math.min(100, Math.abs(vals.karma)) / 2}%`;
    }
  }
  if (threatText) threatText.textContent = String(vals.threat);
  if (threatFill) threatFill.style.width = `${Math.max(0, Math.min(100, vals.threat))}%`;
}

function setTutDeltas(deltas = {}) {
  const keys = ["age", "mind", "power", "karma", "threat"];
  for (const k of keys) {
    const item = $(`tut-stat-${k}`);
    const badge = $(`tut-${k}-delta`);
    if (item) item.classList.remove("is-changed");
    if (!badge) continue;
    const v = Number(deltas[k]) || 0;
    badge.classList.remove("is-pos", "is-neg", "is-gold");
    if (!v) {
      badge.textContent = "";
      badge.classList.add("hidden");
      continue;
    }
    badge.textContent = v > 0 ? `+${v}` : String(v);
    if (k === "power" && v > 0) {
      badge.classList.add("is-gold");
    } else if (k === "threat") {
      badge.classList.add(v < 0 ? "is-pos" : "is-neg");
    } else {
      badge.classList.add(v > 0 ? "is-pos" : "is-neg");
    }
    badge.classList.remove("hidden");
    if (item) {
      void item.offsetWidth;
      item.classList.add("is-changed");
    }
  }
}

let activeTutorialCleanup = null;

function playInteractiveTutorial({ previewOnly = false } = {}) {
  const overlay = $("tutorial-overlay");
  if (!overlay) return Promise.resolve();
  syncBgmMood("mist");
  if (typeof activeTutorialCleanup === "function") {
    activeTutorialCleanup(false);
  }

  const shell = overlay.querySelector(".tutorial-shell");
  const setTutorialScrollLock = (locked) => {
    document.documentElement.classList.toggle("is-tutorial-open", locked);
    document.body.classList.toggle("is-tutorial-open", locked);
  };
  const resetTutorialScroll = () => {
    overlay.scrollTop = 0;
    overlay.scrollLeft = 0;
    if (shell) {
      shell.scrollTop = 0;
      shell.scrollLeft = 0;
    }
  };

  const stepPill = $("tut-step-pill");
  const statsBox = $("tut-stats-preview");
  const choicesWrap = $("tut-choices");
  const bubble = $("tut-stat-bubble");
  const step1 = $("tut-step-1");
  const step2 = $("tut-step-2");
  const t1 = $("btn-tut-trial-1");
  const t2 = $("btn-tut-trial-2");
  const toStep2Btn = $("btn-tut-to-step2");
  const reviewBtn = $("btn-tut-review");
  const finishBtn = $("btn-tut-finish");
  const skipBtn = $("btn-tutorial-skip");

  const baseStats = { age: 20, maxAge: 80, mind: 56, power: 46, karma: 0, threat: 18 };
  const clearBubble = () => {
    if (!bubble) return;
    bubble.innerHTML = "";
    bubble.classList.add("hidden");
  };
  const resetToStep1 = () => {
    setTutPreviewStats(baseStats);
    setTutDeltas({});
    if (stepPill) stepPill.textContent = "1 / 2";
    if (step1) step1.classList.remove("hidden");
    if (step2) step2.classList.add("hidden");
    if (skipBtn) skipBtn.classList.remove("hidden");
    clearBubble();
    if (statsBox) statsBox.classList.remove("is-tut-pulse");
    if (choicesWrap) choicesWrap.classList.remove("has-pick");
    if (t1) t1.classList.remove("is-picked");
    if (t2) t2.classList.remove("is-picked");
    if (toStep2Btn) toStep2Btn.classList.add("hidden");
    resetTutorialScroll();
  };

  resetToStep1();
  if (reviewBtn) reviewBtn.textContent = "← 返回迷霧試煉";
  if (finishBtn) {
    finishBtn.textContent = previewOnly ? "返回遊戲 →" : "踏入今世 →";
  }
  setTutorialScrollLock(true);
  overlay.classList.remove("hidden", "is-leaving");
  resetTutorialScroll();

  return new Promise((resolve) => {
    let closed = false;

    const onTrial = (which) => {
      audio.unlock();
      audio.playChoice();
      if (choicesWrap) choicesWrap.classList.add("has-pick");
      if (t1) t1.classList.toggle("is-picked", which === 1);
      if (t2) t2.classList.toggle("is-picked", which === 2);

      // 每次切換均由初始基準值套用絕對結果，避免重複疊加
      setTutPreviewStats(baseStats);
      if (which === 1) {
        setTutPreviewStats({ age: 20, maxAge: 80, mind: 68, power: 36, karma: 14, threat: 18 });
        setTutDeltas({ mind: 12, power: -10, karma: 14 });
      } else {
        setTutPreviewStats({ age: 20, maxAge: 80, mind: 44, power: 62, karma: 0, threat: 32 });
        setTutDeltas({ mind: -12, power: 16, threat: 14 });
      }

      if (statsBox) {
        statsBox.classList.remove("is-tut-pulse");
        void statsBox.offsetWidth;
        statsBox.classList.add("is-tut-pulse");
      }
      if (bubble) {
        bubble.innerHTML = which === 1
          ? '<div class="tut-bubble-deltas">星砂回應：<span class="tut-kw is-pos">意識 +12</span><span class="tut-kw is-pos">業力 +14</span><span class="tut-kw is-neg">權能 -10</span></div><p class="tut-bubble-note">微小的抉擇已悄悄撥動命運的天秤。<span class="tut-kw is-soft">數值高低</span>之間藏著無聲的<span class="tut-kw is-gold">代價與機緣</span>，往後的因果，<span class="nowrap">留待你親身去體會。</span></p>'
          : '<div class="tut-bubble-deltas">斷劍回應：<span class="tut-kw is-gold">權能 +16</span><span class="tut-kw is-neg">意識 -12</span><span class="tut-kw is-neg">殺機 +14</span></div><p class="tut-bubble-note">微小的抉擇已悄悄撥動命運的天秤。<span class="tut-kw is-soft">數值高低</span>之間藏著無聲的<span class="tut-kw is-gold">代價與機緣</span>，往後的因果，<span class="nowrap">留待你親身去體會。</span></p>';
        bubble.classList.remove("hidden");
      }
      if (toStep2Btn) toStep2Btn.classList.remove("hidden");
    };

    const onTrial1 = () => onTrial(1);
    const onTrial2 = () => onTrial(2);
    const onToStep2 = () => {
      audio.playBranch();
      clearBubble();
      setTutDeltas({});
      if (statsBox) statsBox.classList.remove("is-tut-pulse");
      if (stepPill) stepPill.textContent = "2 / 2";
      if (skipBtn) skipBtn.classList.add("hidden");
      if (step1) step1.classList.add("hidden");
      if (step2) step2.classList.remove("hidden");
      resetTutorialScroll();
    };
    const onReview = () => {
      audio.playChoice();
      resetToStep1();
    };
    const onDone = () => finish(true);
    const onSkip = () => finish(true);

    const detach = () => {
      if (t1) t1.removeEventListener("click", onTrial1);
      if (t2) t2.removeEventListener("click", onTrial2);
      if (toStep2Btn) toStep2Btn.removeEventListener("click", onToStep2);
      if (reviewBtn) reviewBtn.removeEventListener("click", onReview);
      if (finishBtn) finishBtn.removeEventListener("click", onDone);
      if (skipBtn) skipBtn.removeEventListener("click", onSkip);
      if (activeTutorialCleanup === finish) activeTutorialCleanup = null;
    };

    const finish = (markDone = true) => {
      if (closed) return;
      closed = true;
      detach();
      if (markDone && !previewOnly) {
        markTutorialCompleted();
      }
      if (!markDone) {
        setTutorialScrollLock(false);
        overlay.classList.add("hidden");
        overlay.classList.remove("is-leaving");
        clearBubble();
        setTutDeltas({});
        resolve();
        return;
      }
      audio.playCardFlip();
      overlay.classList.add("is-leaving");
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.classList.remove("is-leaving");
        setTutorialScrollLock(false);
        clearBubble();
        setTutDeltas({});
        resolve();
      }, 260);
    };

    activeTutorialCleanup = finish;
    if (t1) t1.addEventListener("click", onTrial1);
    if (t2) t2.addEventListener("click", onTrial2);
    if (toStep2Btn) toStep2Btn.addEventListener("click", onToStep2);
    if (reviewBtn) reviewBtn.addEventListener("click", onReview);
    if (finishBtn) finishBtn.addEventListener("click", onDone);
    if (skipBtn) skipBtn.addEventListener("click", onSkip);
  });
}

function formatSyncTime(ts) {
  if (!ts) return "尚未同步";
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, "0");
  return `上次同步 ${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function setSyncStatus(mode, label) {
  const el = $("sync-indicator");
  if (!el) return;
  el.className = `sync-indicator is-${mode}`;
  el.textContent = label;
}

function setCloudModalMsg(text, tone = "") {
  const el = $("cloud-status-msg");
  if (!el) return;
  if (!text) {
    el.className = "cloud-status-msg hidden";
    el.textContent = "";
    return;
  }
  el.className = `cloud-status-msg ${tone ? `is-${tone}` : ""}`;
  el.textContent = text;
}

function syncAudioButtons() {
  const muted = audio.isMuted();
  const topBtn = $("btn-audio");
  const modBtn = $("btn-modal-audio");
  if (topBtn) {
    topBtn.innerHTML = muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    topBtn.title = muted ? "開啟音效" : "靜音";
  }
  if (modBtn) {
    modBtn.innerHTML = `${muted ? ICON_SOUND_OFF : ICON_SOUND_ON}<span>${muted ? "音效：靜音" : "音效：開啟"}</span>`;
  }
  const bgmPct = Math.round((audio.getBgmVolume ? audio.getBgmVolume() : 0.45) * 100);
  const sfxPct = Math.round((audio.getSfxVolume ? audio.getSfxVolume() : 0.78) * 100);
  const bgmSlider = $("slider-bgm-vol");
  const bgmVal = $("bgm-vol-val");
  const sfxSlider = $("slider-sfx-vol");
  const sfxVal = $("sfx-vol-val");
  const audioBox = $("settings-audio-box");
  if (bgmSlider && document.activeElement !== bgmSlider) bgmSlider.value = String(bgmPct);
  if (bgmVal) bgmVal.textContent = `${bgmPct}%`;
  if (sfxSlider && document.activeElement !== sfxSlider) sfxSlider.value = String(sfxPct);
  if (sfxVal) sfxVal.textContent = `${sfxPct}%`;
  if (audioBox) audioBox.classList.toggle("is-muted", muted);

  const reducedToggle = $("toggle-reduced-motion");
  if (reducedToggle) reducedToggle.checked = isReducedMotion();
}

function loadReducedMotionPref() {
  const stored = safeGetLocal(REDUCED_MOTION_LOCAL_KEY);
  if (stored === "1") return true;
  if (stored === "0") return false;
  try {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch {
    return false;
  }
}

function isReducedMotion() {
  return Boolean(state.reducedMotion);
}

function setReducedMotion(flag, { persist = true } = {}) {
  const enabled = Boolean(flag);
  state.reducedMotion = enabled;
  document.body.dataset.reducedMotion = enabled ? "true" : "false";
  if (particles && typeof particles.setReducedMotion === "function") {
    particles.setReducedMotion(enabled);
  }
  const toggle = $("toggle-reduced-motion");
  if (toggle) toggle.checked = enabled;
  if (persist) {
    try {
      window.localStorage.setItem(REDUCED_MOTION_LOCAL_KEY, enabled ? "1" : "0");
    } catch {
      /* 忽略儲存例外 */
    }
  }
}

function triggerHaptic(pattern = 12) {
  if (isReducedMotion()) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    /* 部分瀏覽器不支援震動 API */
  }
}

function syncBgmMood(overrideMood = "") {
  if (!audio || typeof audio.setBgmMood !== "function") return;
  if (overrideMood === "mist" || overrideMood === "tension") {
    audio.setBgmMood(overrideMood);
    return;
  }
  const mode = document.body.getAttribute("data-mode");
  if (mode === "play" && state.run && state.run.active) {
    const act = getCurrentAct(state.run);
    const danger = evaluateDangerState(state.run);
    const tension = Boolean(state.run.isImmortal || act >= 2 || danger.anyDanger);
    audio.setBgmMood(tension ? "tension" : "mist");
  } else {
    audio.setBgmMood("mist");
  }
}

function triggerImpactJuice(kind = "heavy_hit", { skipShake = false } = {}) {
  const flash = $("impact-flash-overlay");
  const reduced = isReducedMotion();
  if (state.impactTimer) {
    clearTimeout(state.impactTimer);
    state.impactTimer = null;
  }
  document.body.classList.remove("is-impact-shake");
  if (flash) {
    flash.classList.remove("is-heavy-hit", "is-danger-pulse");
    void flash.offsetWidth;
  }
  if (reduced) return;

  if (!skipShake && kind === "heavy_hit") {
    void document.body.offsetWidth;
    document.body.classList.add("is-impact-shake");
    triggerHaptic([14, 24, 18]);
  } else if (kind === "danger_pulse") {
    triggerHaptic(10);
  }
  if (flash) {
    flash.classList.add(kind === "danger_pulse" ? "is-danger-pulse" : "is-heavy-hit");
  }
  state.impactTimer = setTimeout(() => {
    document.body.classList.remove("is-impact-shake");
    if (flash) flash.classList.remove("is-heavy-hit", "is-danger-pulse");
    state.impactTimer = null;
  }, 440);
}

function setSwipeMoodVignette(mood = "none", alpha = 0) {
  const el = $("swipe-mood-vignette");
  if (!el) return;
  el.setAttribute("data-mood", mood || "none");
  el.style.setProperty("--swipe-mood-alpha", String(Math.max(0, Math.min(1, Number(alpha) || 0))));
}

function clearSwipeChoiceHighlights() {
  document.querySelectorAll("#choices-list .choice-btn").forEach((b) => {
    b.classList.remove("is-swipe-target", "is-swipe-dim");
  });
}

function resetCardSwipeVisuals({ immediate = false } = {}) {
  if (state.swipeCommitTimer) {
    clearTimeout(state.swipeCommitTimer);
    state.swipeCommitTimer = null;
  }
  if (state.swipeSpringTimer) {
    clearTimeout(state.swipeSpringTimer);
    state.swipeSpringTimer = null;
  }
  state.swipeCommitting = false;

  const cardEl = $("event-card");
  const stampEl = $("card-swipe-stamp");
  if (cardEl) {
    cardEl.classList.remove(
      "is-dragging",
      "is-spring-back",
      "is-swipe-commit-left",
      "is-swipe-commit-right"
    );
    cardEl.removeAttribute("data-swipe-side");
    cardEl.style.removeProperty("--swipe-x");
    cardEl.style.removeProperty("--swipe-y");
    cardEl.style.removeProperty("--swipe-rot");
    if (immediate) {
      void cardEl.offsetWidth;
    }
  }
  if (stampEl) {
    stampEl.classList.add("hidden");
    stampEl.classList.remove("is-left", "is-right", "is-commit-ready");
    stampEl.style.removeProperty("--swipe-stamp-opacity");
  }
  clearSwipeChoiceHighlights();
  setSwipeMoodVignette("none", 0);
}

function bindCardSwipePhysics() {
  const cardEl = $("event-card");
  const stampEl = $("card-swipe-stamp");
  const dirEl = $("card-swipe-dir");
  const labelEl = $("card-swipe-label");
  if (!cardEl || cardEl.dataset.swipeBound === "1") return;
  cardEl.dataset.swipeBound = "1";

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let lastDx = 0;
  let axis = ""; // "" | "x" | "y"
  let dragging = false;
  let activeSide = ""; // "" | "left" | "right"

  const getCommitThreshold = () => {
    const w = cardEl.offsetWidth || 320;
    return Math.min(104, Math.max(72, Math.round(w * 0.24)));
  };

  const canStartSwipe = (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return false;
    if (state.traveling || state.burningFate || state.swipeCommitting || state.choiceCommitting) return false;
    if (!state.run || !state.run.active || state.run.pendingOutcome || state.run.pendingFateFlip) return false;
    if (!state.swipeChoices || state.swipeChoices.length !== 2) return false;
    if (!cardEl.classList.contains("is-swipeable")) return false;
    const target = ev.target;
    if (target && typeof target.closest === "function") {
      if (target.closest("button, a, input, label, select, textarea, summary, .choice-btn, .tag-chip, .relic-chip, .synergy-chip")) {
        return false;
      }
    }
    return true;
  };

  const finishDragReset = (withSpring = true) => {
    pointerId = null;
    axis = "";
    dragging = false;
    activeSide = "";
    lastDx = 0;

    cardEl.classList.remove("is-dragging");
    cardEl.removeAttribute("data-swipe-side");
    cardEl.style.removeProperty("--swipe-x");
    cardEl.style.removeProperty("--swipe-y");
    cardEl.style.removeProperty("--swipe-rot");

    if (stampEl) {
      stampEl.classList.add("hidden");
      stampEl.classList.remove("is-left", "is-right", "is-commit-ready");
      stampEl.style.removeProperty("--swipe-stamp-opacity");
    }
    clearSwipeChoiceHighlights();
    clearChoicePreviewDots();
    setSwipeMoodVignette("none", 0);

    if (withSpring && !isReducedMotion()) {
      cardEl.classList.add("is-spring-back");
      if (state.swipeSpringTimer) clearTimeout(state.swipeSpringTimer);
      state.swipeSpringTimer = setTimeout(() => {
        cardEl.classList.remove("is-spring-back");
        state.swipeSpringTimer = null;
      }, 400);
    } else {
      cardEl.classList.remove("is-spring-back");
    }
  };

  cardEl.addEventListener("pointerdown", (ev) => {
    if (!canStartSwipe(ev)) return;
    if (state.swipeSpringTimer) {
      clearTimeout(state.swipeSpringTimer);
      state.swipeSpringTimer = null;
    }
    pointerId = ev.pointerId;
    startX = ev.clientX;
    startY = ev.clientY;
    lastDx = 0;
    axis = "";
    dragging = false;
    activeSide = "";
  });

  cardEl.addEventListener("pointermove", (ev) => {
    if (pointerId === null || ev.pointerId !== pointerId) return;
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    lastDx = dx;

    if (!axis) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        axis = "y";
        pointerId = null;
        return;
      }
      axis = "x";
      dragging = true;
      cardEl.classList.remove("is-spring-back");
      cardEl.classList.add("is-dragging");
      try {
        cardEl.setPointerCapture(ev.pointerId);
      } catch {
        /* 忽略 pointer capture 不支援情況 */
      }
    }
    if (axis !== "x") return;

    const absDx = Math.abs(dx);
    const dampedX = Math.sign(dx) * (absDx <= 150 ? absDx * 0.88 : 132 + (absDx - 150) * 0.28);
    const dampedY = Math.max(-22, Math.min(28, dy * 0.22 + absDx * 0.04));
    const rotDeg = Math.max(-14, Math.min(14, dx * 0.072));
    cardEl.style.setProperty("--swipe-x", `${dampedX.toFixed(1)}px`);
    cardEl.style.setProperty("--swipe-y", `${dampedY.toFixed(1)}px`);
    cardEl.style.setProperty("--swipe-rot", `${rotDeg.toFixed(2)}deg`);

    const commitThreshold = getCommitThreshold();
    const previewThreshold = 22;

    if (absDx >= previewThreshold) {
      const side = dx < 0 ? "left" : "right";
      const targetIdx = side === "left" ? 0 : 1;
      const otherIdx = side === "left" ? 1 : 0;
      const target = state.swipeChoices[targetIdx];
      const other = state.swipeChoices[otherIdx];
      const ready = absDx >= commitThreshold;
      const mood = side === "left" ? "astral" : "crimson";
      const ratio = Math.min(1, (absDx - 14) / Math.max(40, commitThreshold - 14));

      cardEl.setAttribute("data-swipe-side", side);
      setSwipeMoodVignette(mood, ratio * 0.88);

      if (stampEl && dirEl && labelEl && target) {
        stampEl.classList.remove("hidden");
        stampEl.classList.toggle("is-left", side === "left");
        stampEl.classList.toggle("is-right", side === "right");
        stampEl.classList.toggle("is-commit-ready", ready);
        stampEl.style.setProperty("--swipe-stamp-opacity", String(Math.min(1, (absDx - 14) / 48).toFixed(2)));
        dirEl.textContent = side === "left" ? "← 選項 I" : "選項 II →";
        labelEl.textContent = target.choice.label || "";
      }

      if (side !== activeSide) {
        activeSide = side;
        if (target && target.btnEl) {
          target.btnEl.classList.add("is-swipe-target");
          target.btnEl.classList.remove("is-swipe-dim");
        }
        if (other && other.btnEl) {
          other.btnEl.classList.add("is-swipe-dim");
          other.btnEl.classList.remove("is-swipe-target");
        }
        if (target) {
          showChoicePreviewDots(target.impacts, target.directions);
          audio.playHover();
        }
      }
    } else if (activeSide) {
      activeSide = "";
      cardEl.removeAttribute("data-swipe-side");
      if (stampEl) {
        stampEl.classList.add("hidden");
        stampEl.classList.remove("is-left", "is-right", "is-commit-ready");
        stampEl.style.removeProperty("--swipe-stamp-opacity");
      }
      clearSwipeChoiceHighlights();
      clearChoicePreviewDots();
      setSwipeMoodVignette("none", 0);
    }
  });

  const handleRelease = (ev, cancelled = false) => {
    if (pointerId === null || ev.pointerId !== pointerId) return;
    const wasDragging = dragging;
    const side = activeSide;
    const dx = lastDx;

    try {
      if (cardEl.hasPointerCapture && cardEl.hasPointerCapture(ev.pointerId)) {
        cardEl.releasePointerCapture(ev.pointerId);
      }
    } catch {
      /* 忽略 */
    }

    if (!wasDragging) {
      pointerId = null;
      axis = "";
      return;
    }

    const commitThreshold = getCommitThreshold();
    if (!cancelled && side && Math.abs(dx) >= commitThreshold && state.swipeChoices.length === 2) {
      const target = state.swipeChoices[side === "left" ? 0 : 1];
      pointerId = null;
      axis = "";
      dragging = false;
      activeSide = "";
      lastDx = 0;

      state.swipeCommitting = true;
      cardEl.classList.remove("is-dragging", "is-spring-back");
      cardEl.style.removeProperty("--swipe-x");
      cardEl.style.removeProperty("--swipe-y");
      cardEl.style.removeProperty("--swipe-rot");
      cardEl.classList.add(side === "left" ? "is-swipe-commit-left" : "is-swipe-commit-right");
      clearChoicePreviewDots();
      triggerHaptic(14);

      const waitMs = isReducedMotion() ? 90 : 220;
      state.swipeCommitTimer = setTimeout(() => {
        state.swipeCommitTimer = null;
        state.swipeCommitting = false;
        if (stampEl) {
          stampEl.classList.add("hidden");
          stampEl.classList.remove("is-left", "is-right", "is-commit-ready");
          stampEl.style.removeProperty("--swipe-stamp-opacity");
        }
        clearSwipeChoiceHighlights();
        setSwipeMoodVignette("none", 0);
        if (target && target.choice) {
          handleChoice(target.choice.id);
        }
      }, waitMs);
      return;
    }

    finishDragReset(true);
  };

  cardEl.addEventListener("pointerup", (ev) => handleRelease(ev, false));
  cardEl.addEventListener("pointercancel", (ev) => handleRelease(ev, true));
}

function applyTheme() {
  const theme = determineVisualTheme(state.run);
  document.body.setAttribute("data-theme", theme);
  particles.setTheme(theme);

  const eraPill = $("era-pill");
  if (eraPill) {
    if (state.run.active && state.run.isImmortal) {
      eraPill.innerHTML = `${svgIcon("infinity", 13)}<span>永生紀元</span>`;
    } else if (theme === "danger") {
      eraPill.textContent = "殺機警戒";
    } else if (theme === "demon") {
      eraPill.textContent = "血契深淵";
    } else {
      eraPill.textContent = "凡人紀元";
    }
  }
}

// ---------- 第一人稱動態場景與生物渲染 ----------
function setSceneBackdrop(sceneObj, { variant = "", weather = "", instant = false } = {}) {
  if (!sceneObj) return;
  const world = $("pov-world");
  if (world) {
    world.setAttribute("data-scene-variant", variant || "");
  }
  particles.setWeather(weather || sceneObj.weather || "stardust");
  if (state.activeSceneId === sceneObj.id) return;
  state.activeSceneId = sceneObj.id;

  const imgA = $("scene-img-a");
  const imgB = $("scene-img-b");
  const incoming = state.activePlate === "a" ? imgB : imgA;
  const outgoing = state.activePlate === "a" ? imgA : imgB;
  state.activePlate = state.activePlate === "a" ? "b" : "a";

  if (instant && world) {
    world.classList.add("is-instant-cut");
    incoming.src = sceneObj.image;
    incoming.classList.add("is-active");
    outgoing.classList.remove("is-active");
    void world.offsetWidth;
    requestAnimationFrame(() => world.classList.remove("is-instant-cut"));
    return;
  }

  incoming.src = sceneObj.image;
  incoming.classList.add("is-active");
  outgoing.classList.remove("is-active");
}

function renderEntityStage(entity, { playSound = false, reunion = null } = {}) {
  const stage = $("pov-entity-stage");
  const portrait = $("entity-portrait");
  const crest = $("entity-presence-crest");
  const nameEl = $("entity-name");
  const subEl = $("entity-subtitle");
  const reunionPill = $("entity-reunion-pill");
  if (!stage) return;

  if (!entity) {
    stage.classList.add("hidden");
    stage.classList.remove("is-presence-only", "is-react-hit", "is-react-glow");
    if (portrait) {
      portrait.onload = null;
      portrait.onerror = null;
      portrait.removeAttribute("src");
      portrait.alt = "";
      portrait.classList.add("hidden");
    }
    if (crest) {
      crest.classList.add("hidden");
      crest.innerHTML = "";
    }
    if (nameEl) nameEl.textContent = "";
    if (subEl) subEl.textContent = "";
    if (reunionPill) {
      reunionPill.className = "entity-reunion-pill hidden";
      reunionPill.textContent = "";
    }
    state.activeEntityKey = "";
    return;
  }

  const reunionKey = reunion ? `${reunion.count}:${reunion.stance}` : "none";
  const key = `${entity.id}:${entity.aura || "silver"}:${entity.hasArt ? "art" : "presence"}:${reunionKey}`;
  const changed = key !== state.activeEntityKey;
  state.activeEntityKey = key;

  const applyMeta = () => {
    stage.setAttribute("data-aura", entity.aura || "silver");
    nameEl.textContent = entity.name || "";
    subEl.textContent = entity.subtitle || "";
    if (reunionPill) {
      if (reunion && reunion.count >= 2) {
        reunionPill.className = `entity-reunion-pill is-${reunion.stance || "wary"}`;
        reunionPill.textContent = `第 ${reunion.count} 次重逢 · ${reunion.stanceLabel || "戒備"}`;
      } else {
        reunionPill.className = "entity-reunion-pill hidden";
        reunionPill.textContent = "";
      }
    }
  };

  const revealStage = () => {
    if (changed) {
      stage.classList.remove("hidden", "is-react-hit", "is-react-glow");
      void stage.offsetWidth;
      if (playSound) audio.playEntityAppear(entity.aura || "silver");
    } else {
      stage.classList.remove("hidden");
    }
  };

  const fallbackPresence = () => {
    if (state.activeEntityKey !== key) return;
    portrait.onload = null;
    portrait.onerror = null;
    stage.classList.add("is-presence-only");
    portrait.classList.add("hidden");
    portrait.removeAttribute("src");
    portrait.alt = "";
    if (crest) {
      crest.innerHTML = svgIcon("spark", 20, "icon-gold");
      crest.classList.remove("hidden");
    }
    applyMeta();
    revealStage();
  };

  if (entity.hasArt && entity.image) {
    const currentSrcAttr = portrait.getAttribute("src") || "";
    const alreadyReady = currentSrcAttr === entity.image && portrait.complete && portrait.naturalWidth > 0;
    if (alreadyReady) {
      portrait.onload = null;
      portrait.onerror = fallbackPresence;
      stage.classList.remove("is-presence-only");
      if (crest) {
        crest.classList.add("hidden");
        crest.innerHTML = "";
      }
      portrait.alt = entity.name || "";
      portrait.classList.remove("hidden");
      applyMeta();
      revealStage();
    } else {
      // 切換新人物時先收起舊圖同舊名牌，待新立繪就緒再同步現身，杜絕名不副圖
      stage.classList.add("hidden");
      stage.classList.remove("is-presence-only");
      if (crest) {
        crest.classList.add("hidden");
        crest.innerHTML = "";
      }
      portrait.classList.add("hidden");
      portrait.onload = () => {
        if (state.activeEntityKey !== key) return;
        portrait.onload = null;
        portrait.alt = entity.name || "";
        portrait.classList.remove("hidden");
        applyMeta();
        revealStage();
      };
      portrait.onerror = fallbackPresence;
      portrait.src = entity.image;
    }
  } else {
    fallbackPresence();
  }
}

function triggerEntityReaction(kind) {
  const stage = $("pov-entity-stage");
  if (!stage || stage.classList.contains("hidden")) return;
  stage.classList.remove("is-react-hit", "is-react-glow");
  void stage.offsetWidth;
  stage.classList.add(kind === "hit" ? "is-react-hit" : "is-react-glow");
}

function playTrumpSpectacle(trump) {
  if (!trump) return;
  const overlay = $("trump-fx-overlay");
  const iconEl = $("trump-fx-icon");
  const titleEl = $("trump-fx-title");
  if (!overlay) return;

  if (state.trumpTimer) clearTimeout(state.trumpTimer);
  const type = trump.type || "crown";
  const icoMap = {
    blade: "sword",
    dragon: "dragon",
    shadow: "blade",
    star: "spark",
    time: "hourglass",
    crown: "crown"
  };

  overlay.setAttribute("data-trump-type", type);
  if (iconEl) iconEl.innerHTML = svgIcon(icoMap[type] || "spark", 22, "icon-gold");
  if (titleEl) titleEl.textContent = trump.title || "底牌呼應・局勢逆轉";

  overlay.classList.add("hidden");
  void overlay.offsetWidth;
  overlay.classList.remove("hidden");

  audio.playTrumpCard(type);

  state.trumpTimer = setTimeout(() => {
    overlay.classList.add("hidden");
  }, TRUMP_FX_MS);
}

function playTravelTransition(targetVisual, onComplete, opts = {}) {
  const isAmbush = Boolean(opts && opts.isAmbush);
  const ambushTitle = (opts && opts.ambushTitle) || "半路突襲！警戒！";
  const exitFadeMs = opts && opts.skipExitFade ? 0 : 220;
  if (state.travelTimer) clearTimeout(state.travelTimer);
  if (state.travelFadeTimer) clearTimeout(state.travelFadeTimer);
  if (state.ambushTimer) clearTimeout(state.ambushTimer);
  state.traveling = true;
  document.body.classList.remove("is-ambush-hit");
  document.body.classList.add("is-traveling");
  particles.setTraveling(true);

  const overlay = $("travel-overlay");
  const lineEl = $("travel-line");
  const ambOv = $("ambush-fx-overlay");
  const ambTitle = $("ambush-fx-title");
  const ambSub = $("ambush-fx-sub");
  const entStage = $("pov-entity-stage");
  if (ambOv) ambOv.classList.add("hidden");
  if (overlay) overlay.classList.add("hidden");

  if (lineEl) {
    lineEl.textContent = isAmbush
      ? "腳步聲迴盪於幽暗石路，四周忽然靜得異常……"
      : ((targetVisual && targetVisual.scene && targetVisual.scene.travelLine) || "意識循著微光向前行去……");
  }

  if (targetVisual && targetVisual.scene) {
    preloadImage(targetVisual.scene.image, 900);
    if (targetVisual.entity && targetVisual.entity.hasArt && targetVisual.entity.image) {
      preloadImage(targetVisual.entity.image, 900);
    }
    if (!isAmbush) {
      setSceneBackdrop(targetVisual.scene, {
        variant: targetVisual.variant || "",
        weather: targetVisual.weather || ""
      });
    }
  }

  const startMiddle = () => {
    renderEntityStage(null);
    if (entStage) entStage.classList.remove("is-fading-out");
    if (overlay) overlay.classList.remove("hidden");
    audio.playFootsteps();

    if (isAmbush) {
      state.travelTimer = setTimeout(() => {
        if (overlay) overlay.classList.add("hidden");
        document.body.classList.add("is-ambush-hit");
        if (ambTitle) ambTitle.textContent = `半路突襲：${ambushTitle}`;
        if (ambSub) ambSub.textContent = "殺意突如其來，行進被強行打斷——";
        if (ambOv) {
          ambOv.classList.add("hidden");
          void ambOv.offsetWidth;
          ambOv.classList.remove("hidden");
        }
        if (targetVisual && targetVisual.scene) {
          setSceneBackdrop(targetVisual.scene, {
            variant: targetVisual.variant || "",
            weather: targetVisual.weather || "bloodmoon",
            instant: true
          });
        }
        audio.setBgmMood("tension");
        audio.playAmbushAlert();
        triggerImpactJuice("heavy_hit");

        state.ambushTimer = setTimeout(() => {
          state.traveling = false;
          document.body.classList.remove("is-traveling", "is-ambush-hit");
          particles.setTraveling(false);
          if (ambOv) ambOv.classList.add("hidden");
          if (typeof onComplete === "function") onComplete();
        }, AMBUSH_HOLD_MS);
      }, AMBUSH_CUT_AT_MS);
      return;
    }

    state.travelTimer = setTimeout(() => {
      state.traveling = false;
      document.body.classList.remove("is-traveling");
      particles.setTraveling(false);
      if (overlay) overlay.classList.add("hidden");
      if (typeof onComplete === "function") onComplete();
    }, Math.max(800, TRAVEL_MS - exitFadeMs));
  };

  if (exitFadeMs > 0) {
    if (entStage && !entStage.classList.contains("hidden")) {
      entStage.classList.add("is-fading-out");
    }
    state.travelFadeTimer = setTimeout(() => {
      state.travelFadeTimer = null;
      startMiddle();
    }, exitFadeMs);
  } else {
    startMiddle();
  }
}

// ---------- 持久化與雲端同步（含隊列防丟失機制） ----------
function reconcileDestinies({ notify = false, sync = false } = {}) {
  const newly = evaluateDestinies(state.run, state.meta);
  if (newly.length > 0) {
    newly.forEach((d) => {
      state.lastUnlockedDestinies.push(d);
      if (notify) enqueueDestinyUnlockRitual(d);
    });
    saveLocal(state.saveCode, state.run, state.meta);
    renderHome();
    if (sync) persistAll(false, { immediate: true });
  }
  return newly;
}

function persistAll(includeLeaderboard = false, { immediate = false } = {}) {
  saveLocal(state.saveCode, state.run, state.meta);
  if (state.syncTimer) clearTimeout(state.syncTimer);
  setSyncStatus("syncing", "● 同步中");
  if (immediate) {
    state.syncTimer = null;
    doCloudUpload(false, includeLeaderboard);
  } else {
    state.syncTimer = setTimeout(() => {
      doCloudUpload(false, includeLeaderboard);
    }, 220);
  }
}

async function doCloudUpload(showMessage = false, includeLeaderboard = false) {
  if (!state.saveCode) return false;
  if (state.syncBusy) {
    state.syncPending = true;
    if (includeLeaderboard) state.syncPendingLb = true;
    return false;
  }
  state.syncBusy = true;
  const upBtn = $("btn-cloud-upload");
  const prevHtml = upBtn ? upBtn.innerHTML : "";
  if (upBtn && showMessage) {
    upBtn.disabled = true;
    upBtn.textContent = "同步中…";
  }
  setSyncStatus("syncing", "● 同步中");
  if (showMessage) setCloudModalMsg("正在同步至 Firebase 雲端…");

  try {
    const res = await uploadCloudSave(state.saveCode, state.run, state.meta);
    if (res.ok) {
      state.meta.cloudLastSyncedAt = res.updatedAt;
      saveLocal(state.saveCode, state.run, state.meta);
      if (includeLeaderboard) {
        await syncLeaderboard(state.saveCode, state.meta);
      }
      setSyncStatus("online", "● 雲端已同步");
      const syncTimeEl = $("modal-sync-time");
      if (syncTimeEl) syncTimeEl.textContent = formatSyncTime(res.updatedAt);
      if (showMessage) setCloudModalMsg(`已成功同步至存檔碼 ${state.saveCode}！`, "ok");
      return true;
    }
    setSyncStatus("error", "● 離線備援");
    if (showMessage) setCloudModalMsg("無法連線雲端，進度已安全保留於本機瀏覽器。", "err");
    return false;
  } finally {
    state.syncBusy = false;
    if (upBtn && showMessage) {
      upBtn.disabled = false;
      upBtn.innerHTML = prevHtml || `${svgIcon("cloud", 14)}<span>立即上傳雲端</span>`;
    }
    if (state.syncPending) {
      const pendingLb = state.syncPendingLb;
      state.syncPending = false;
      state.syncPendingLb = false;
      setTimeout(() => doCloudUpload(false, pendingLb), 120);
    }
  }
}

// ---------- 《Reigns》懸停／長按圓點預告控制（窺視天機時顯示克制升跌箭頭） ----------
const PREVIEW_DOT_KEYS = ["age", "mind", "power", "karma", "threat"];

function clearChoicePreviewDots() {
  PREVIEW_DOT_KEYS.forEach((k) => {
    const dot = $(`preview-dot-${k}`);
    if (!dot) return;
    dot.classList.remove("is-small", "is-large", "is-dir-up", "is-dir-down", "is-dir-mixed");
    dot.textContent = "";
  });
}

function showChoicePreviewDots(impacts, directions = null) {
  clearChoicePreviewDots();
  if (!impacts || typeof impacts !== "object") return;
  PREVIEW_DOT_KEYS.forEach((k) => {
    const dot = $(`preview-dot-${k}`);
    if (!dot) return;
    const mag = impacts[k];
    const dir = directions && typeof directions === "object" ? directions[k] : "none";
    if (mag === "large") dot.classList.add("is-large");
    else if (mag === "small") dot.classList.add("is-small");

    if (dir === "up") {
      dot.classList.add("is-dir-up");
      dot.textContent = "▲";
    } else if (dir === "down") {
      dot.classList.add("is-dir-down");
      dot.textContent = "▼";
    } else if (dir === "mixed") {
      dot.classList.add("is-dir-mixed");
      dot.textContent = "↕";
    }
  });
}

function renderFateBurnBar() {
  const bar = $("fate-burn-bar");
  const btn = $("btn-fate-burn");
  const label = $("fate-burn-label");
  const insightPill = $("fate-insight-pill");
  const cardEl = $("event-card");
  if (!bar || !btn || !label) return;

  const status = getFateBurnStatus(state.run);
  if (!status.visible) {
    bar.classList.add("hidden");
    if (insightPill) insightPill.classList.add("hidden");
    if (cardEl) cardEl.classList.remove("is-insight-active");
    return;
  }

  bar.classList.remove("hidden");
  if (insightPill) insightPill.classList.toggle("hidden", !status.insightActiveHere);
  if (cardEl) cardEl.classList.toggle("is-insight-active", status.insightActiveHere);

  if (status.canOpen) {
    btn.disabled = false;
    btn.classList.remove("is-locked");
    label.textContent = `逆命燃燒（剩餘 ${status.chargesLeft} 次）`;
    btn.title = "消耗意識與壽元，強行改寫當前命運卡";
  } else {
    btn.disabled = true;
    btn.classList.add("is-locked");
    const shortReason = status.chargesLeft <= 0 ? "已用盡" : (status.lockReason || "無法使用");
    label.textContent = `逆命燃燒（${shortReason}）`;
    btn.title = shortReason;
  }
}

function openFateBurnModal() {
  const status = getFateBurnStatus(state.run);
  if (!status.visible || !status.canOpen) {
    if (status.lockReason) showToast(`逆命燃燒：${status.lockReason}`);
    return;
  }
  const metaEl = $("fate-burn-modal-meta");
  if (metaEl) {
    const ageStr = state.run.isImmortal ? `${status.age} 歲 / 永生` : `${status.age} / ${status.maxAge}`;
    metaEl.textContent = `剩餘 ${status.chargesLeft} 次 · 意識 ${status.mind} · 壽元 ${ageStr}`;
  }
  const introEl = $("fate-burn-modal-intro");
  if (introEl) {
    const bonusNote = status.maxCharges > 2 ? "（自由意志加持）" : "";
    introEl.textContent = `強行干涉命運軌跡必須付出沉重代價（每世限用 ${status.maxCharges} 次${bonusNote}）。請揀選要燃燒嘅手段：`;
  }
  const tearBtn = $("btn-burn-tear");
  const tearHint = $("burn-tear-hint");
  if (tearBtn) tearBtn.disabled = !status.canTearCard;
  if (tearHint) {
    tearHint.classList.toggle("hidden", status.canTearCard);
    tearHint.textContent = status.canTearCard ? "" : status.tearBlockReason;
  }
  const insightBtn = $("btn-burn-insight");
  const insightCost = $("burn-insight-cost");
  const insightHint = $("burn-insight-hint");
  if (insightBtn) insightBtn.disabled = !status.canPeekCard;
  if (insightCost) {
    if (status.eyeFreeInsightAvailable) {
      insightCost.textContent = "代價：意識 0（預知之眼・本幕首次免費）";
      insightCost.classList.add("is-free-cost");
    } else {
      insightCost.textContent = "代價：意識 -10";
      insightCost.classList.remove("is-free-cost");
    }
  }
  if (insightHint) {
    insightHint.classList.toggle("hidden", status.canPeekCard);
    insightHint.textContent = status.canPeekCard ? "" : status.peekBlockReason;
  }
  openModal("modal-fate-burn");
}

// ---------- 畫面切換 ----------
function showView(viewName) {
  hideInfoPopover();
  clearChoicePreviewDots();
  if (viewName !== "play") {
    clearRelicFeedback();
    resetCardSwipeVisuals({ immediate: true });
  }
  if (viewName !== "ending") {
    delete document.body.dataset.trueEnding;
  }
  document.body.setAttribute("data-mode", viewName);
  ["view-home", "view-play", "view-ending"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== `view-${viewName}`);
  });
  if (viewName !== "play") {
    const edge = $("danger-edge-overlay");
    if (edge) edge.setAttribute("data-danger", "none");
  }
  if (viewName === "home") {
    clearSynergyBanners();
    renderEntityStage(null);
    document.body.setAttribute("data-theme", "mortal");
    particles.setTheme("mortal");
    setSceneBackdrop(SCENES.misty_star_crossroads, { variant: "", weather: "stardust", instant: true });
  } else {
    applyTheme();
  }
  syncBgmMood();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 渲染極簡首頁 ----------
function renderHome() {
  const m = state.meta;
  const eqTitle =
    m.equippedTitleId && TITLES_BY_ID[m.equippedTitleId]
      ? TITLES_BY_ID[m.equippedTitleId].name
      : "未裝備稱號";
  $("home-equipped-title").textContent = eqTitle;
  $("home-nickname").textContent = m.nickname || "無名意識";
  $("home-save-code").textContent = state.saveCode;

  $("sum-runs").textContent = String(m.totalRuns || 0);
  $("sum-endings").textContent = `${m.unlockedEndings.length} / ${ENDINGS.length}`;
  $("sum-titles").textContent = `${m.unlockedTitles.length} / ${TITLES.length}`;
  const destCountEl = $("sum-destinies");
  if (destCountEl) destCountEl.textContent = `${(m.unlockedDestinies || []).length} / ${DESTINIES.length}`;
  $("sum-imprints").textContent = `${m.imprints.length} / ${IMPRINTS.length}`;
  $("sum-max-age").textContent = m.maxAgeReached > 0 ? `${m.maxAgeReached} 歲` : "—";

  const resumeCard = $("resume-card");
  const isResumable = state.run && state.run.active && (state.run.status === "playing" || state.run.status === "awaiting_ending");
  if (isResumable) {
    syncTravelerIdentity(state.run);
    resumeCard.classList.remove("hidden");
    const eraHtml = state.run.isImmortal
      ? `<span class="inline-svg-wrap">${svgIcon("infinity", 13, "icon-infinity")}<span>永生</span></span>`
      : `${state.run.age}/${state.run.maxAge} 歲`;
    const suffix = state.run.status === "awaiting_ending" ? " · 待見證終局" : "";
    $("resume-desc").innerHTML = `${escapeHtml(state.run.originName)} · 第 ${state.run.step} 段路程 · ${eraHtml}${suffix}`;
  } else {
    resumeCard.classList.add("hidden");
  }

  // 極簡新手 3 行指引：僅第 1 世且未開始時顯示
  const frg = $("first-run-guide");
  if (frg) {
    frg.classList.toggle("hidden", !((m.totalRuns || 0) === 0 && !isResumable));
  }

  // 已解鎖前世宿命時顯示快捷入口，點擊直接開啟「前世宿命轉生」分頁
  const ind = $("home-destiny-indicator");
  if (ind) {
    const unlocked = m.unlockedDestinies || [];
    const sel = m.selectedDestinyId;
    const valid = sel && unlocked.includes(sel) && DESTINIES_BY_ID[sel];
    if (valid) {
      ind.classList.remove("hidden");
      ind.textContent = `已攜帶前世宿命：${DESTINIES_BY_ID[sel].name}（點擊切換）`;
    } else if (unlocked.length > 0) {
      ind.classList.remove("hidden");
      ind.textContent = `已解鎖 ${unlocked.length} 個前世宿命（點擊選擇轉生）`;
    } else {
      ind.classList.add("hidden");
      ind.textContent = "";
    }
  }
}

async function launchJourney() {
  if (state.launching) return;
  state.launching = true;
  document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.add("hidden"));
  audio.unlock();

  const homeEl = $("view-home");
  try {
    const sel = state.meta.selectedDestinyId;
    const activeDestinyId =
      sel && (state.meta.unlockedDestinies || []).includes(sel) && DESTINIES_BY_ID[sel]
        ? sel
        : "mortal_blank";

    // 先淡出首頁標題卡再顯示第 0 幕，避免文字疊加
    if (homeEl && !homeEl.classList.contains("hidden")) {
      homeEl.classList.add("home-fading-out");
      await new Promise((r) => setTimeout(r, 220));
      homeEl.classList.add("hidden");
      homeEl.classList.remove("home-fading-out");
    }

    state.lastAddedImprints = [];
    state.lastUnlockedTitles = [];
    state.lastUnlockedDestinies = [];
    state.lastUnlockedFragments = [];
    state.lastActivatedSynergies = [];
    clearRelicFeedback();
    clearSynergyBanners();
    state.nodeDepth = 1;
    state.run = startNewRun(activeDestinyId, state.meta, CARDS_ALL, CARDS_BY_ID);
    persistAll(false);

    const rawCard = CARDS_BY_ID[state.run.currentCardId];
    const vis = resolveCardVisual(rawCard, state.run, state.meta);
    const introPromise = !isTutorialCompleted()
      ? playInteractiveTutorial({ previewOnly: false })
      : playAwakeningCutscene(activeDestinyId);
    const preloads = [
      introPromise,
      preloadImage(vis.scene.image, 1200)
    ];
    if (vis.entity && vis.entity.hasArt && vis.entity.image) {
      preloads.push(preloadImage(vis.entity.image, 1200));
    }

    // 第 0 幕：互動教學 / 迷霧甦醒獨白 與 首段目標場景／立繪預載 同時並行
    await Promise.all(preloads);

    setSceneBackdrop(vis.scene, {
      variant: vis.variant || "",
      weather: vis.weather || "",
      instant: true
    });

    showView("play");
    renderHudAndLog();

    playTravelTransition(
      vis,
      () => {
        renderPlay({ playEntitySound: true });
      },
      { skipExitFade: true }
    );
  } finally {
    if (homeEl) homeEl.classList.remove("home-fading-out");
    state.launching = false;
  }
}

function renderHudAndLog() {
  const r = state.run;
  if (!r || !r.active) return;

  syncTravelerIdentity(r);
  applyTheme();
  const rawCard = CARDS_BY_ID[r.currentCardId];
  const vis = resolveCardVisual(rawCard, r, state.meta);
  const actInfo = getCurrentAct(r);

  $("hud-location-name").textContent = vis.location || vis.scene.name;
  $("hud-origin-name").textContent = r.originName || "無名凡人";
  $("hud-step").textContent = `第 ${r.step} 段`;

  const actPill = $("hud-act-pill");
  if (actPill) {
    actPill.textContent = actInfo.shortLabel;
    actPill.setAttribute("data-act", actInfo.key);
  }

  const tensionBadge = $("hud-tension-badge");
  if (tensionBadge) {
    const flags = [];
    const hasRoyal = Array.isArray(r.tags) && r.tags.includes("#王權血脈");
    if ((Number(r.stats.power) || 0) >= 100) flags.push("神忌反噬");
    else if ((Number(r.stats.power) || 0) >= 85 || (hasRoyal && (Number(r.stats.power) || 0) >= 78)) flags.push("樹大招風");
    if ((Number(r.stats.karma) || 0) >= 60) flags.push("暗影窺伺");
    else if ((Number(r.stats.karma) || 0) <= -55) flags.push("聖光通緝");
    if (flags.length > 0) {
      tensionBadge.classList.remove("hidden");
      tensionBadge.textContent = flags.join(" · ");
    } else {
      tensionBadge.classList.add("hidden");
    }
  }

  const causalBadge = $("hud-causal-badge");
  if (r.causalCardsTriggered > 0) {
    causalBadge.classList.remove("hidden");
    causalBadge.textContent = `連鎖 ${r.causalCardsTriggered}`;
  } else {
    causalBadge.classList.add("hidden");
  }

  if (r.isImmortal) {
    $("stat-age-text").innerHTML = `${r.age} 歲 / ${svgIcon("infinity", 13, "icon-infinity")}`;
    $("stat-age-fill").style.width = "100%";
  } else {
    $("stat-age-text").textContent = `${r.age} / ${r.maxAge}`;
    const pct = Math.max(0, Math.min(100, (r.age / Math.max(1, r.maxAge)) * 100));
    $("stat-age-fill").style.width = `${pct.toFixed(1)}%`;
  }

  $("stat-mind-text").textContent = String(r.stats.consciousness);
  $("stat-mind-fill").style.width = `${r.stats.consciousness}%`;

  $("stat-power-text").textContent = String(r.stats.power);
  $("stat-power-fill").style.width = `${r.stats.power}%`;

  $("stat-karma-text").textContent = formatKarma(r.stats.karma);
  const kFill = $("stat-karma-fill");
  if (r.stats.karma >= 0) {
    kFill.classList.remove("is-neg");
    kFill.style.left = "50%";
    kFill.style.width = `${r.stats.karma / 2}%`;
  } else {
    kFill.classList.add("is-neg");
    kFill.style.left = `${50 + r.stats.karma / 2}%`;
    kFill.style.width = `${Math.abs(r.stats.karma) / 2}%`;
  }

  $("stat-threat-text").textContent = String(r.stats.threat);
  $("stat-threat-fill").style.width = `${r.stats.threat}%`;
  $("stat-threat-box").classList.toggle("is-alert", r.stats.threat >= 75);

  const danger = evaluateDangerState(r);
  const boxMap = {
    age: $("stat-age-box"),
    mind: $("stat-mind-box"),
    power: $("stat-power-box"),
    karma: $("stat-karma-box"),
    threat: $("stat-threat-box")
  };
  Object.entries(boxMap).forEach(([k, box]) => {
    if (!box) return;
    box.classList.toggle("is-danger-crimson", danger.stats[k] === "crimson");
    box.classList.toggle("is-danger-abyss", danger.stats[k] === "abyss");
  });
  const edgeOverlay = $("danger-edge-overlay");
  if (edgeOverlay) {
    edgeOverlay.setAttribute("data-danger", r.status === "playing" ? danger.tone : "none");
  }

  const tagsBar = $("active-tags-bar");
  tagsBar.innerHTML = "";
  // 1) 已覺醒的隱藏雙遺物共鳴
  getActiveSynergies(r).forEach((syn) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `synergy-chip tone-${syn.tone} inline-svg-wrap`;
    chip.setAttribute("data-synergy-id", syn.id);
    chip.innerHTML = `${svgIcon(syn.icon || "star", 11, "icon-gold")}<span>共鳴·${escapeHtml(syn.name)}</span>`;
    bindInfoTrigger(chip, () => buildSynergyPopoverPayload(syn.id, state.run));
    tagsBar.appendChild(chip);
  });
  // 2) 核心雙刃劍命運遺物（含 #星辰火種 熄滅狀態）
  const regularTags = [];
  r.tags.forEach((tag) => {
    const relic = FATE_RELICS_BY_TAG[tag];
    if (!relic) {
      regularTags.push(tag);
      return;
    }
    const isSpent = tag === "#星辰火種" && Boolean(r.flags && r.flags.starSparkSpent);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `relic-chip tone-${relic.tone} ${isSpent ? "is-spent" : ""} inline-svg-wrap`;
    chip.setAttribute("data-relic-tag", tag);
    chip.innerHTML = `${svgIcon(relic.icon || "spark", 11, isSpent ? "" : "icon-gold")}<span>${escapeHtml(relic.shortName || relic.name)}${isSpent ? "（熄）" : ""}</span>`;
    bindInfoTrigger(chip, () => buildRelicPopoverPayload(tag, state.run));
    tagsBar.appendChild(chip);
  });
  // 3) 其他一般標籤
  regularTags.forEach((tag) => {
    const chip = document.createElement("button");
    chip.type = "button";
    const info = TAG_META[tag];
    chip.className = `tag-chip tone-${info ? info.tone : "neutral"}`;
    chip.textContent = tag;
    bindInfoTrigger(chip, () => ({
      title: tag,
      body: (info && info.desc) || "你喺呢一世留低嘅命運狀態，可能暗中影響後續對話與抉擇。"
    }));
    tagsBar.appendChild(chip);
  });
  // 4) 跨世印記
  state.meta.imprints.forEach((impId) => {
    const imp = IMPRINTS_BY_ID[impId];
    if (!imp) return;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tag-chip is-imprint inline-svg-wrap";
    chip.innerHTML = `${getImprintIcon(imp.id, 11, "icon-gold")}<span>${escapeHtml(imp.name)}</span>`;
    bindInfoTrigger(chip, () => ({
      title: `跨世印記・${imp.name}`,
      body: imp.effectHint || imp.summary || "來自前世嘅因果印記，會喺後世產生迴響。"
    }));
    tagsBar.appendChild(chip);
  });

  const allLogs = r.log || [];
  const eventLogs = allLogs.filter((l) => (Number(l.step) || 0) > 0);
  $("log-count").textContent = `起點 + ${eventLogs.length} 段`;
  const logList = $("journey-log-list");
  logList.innerHTML = [...allLogs]
    .reverse()
    .map((entry) => {
      const isOrigin = (Number(entry.step) || 0) === 0;
      const badge = isOrigin
        ? `<span class="log-origin-pill">起點</span>`
        : `<span class="log-origin-pill">第 ${entry.step} 段</span>`;
      return `
        <div class="log-item">
          <div class="log-item-head">
            <span>${badge}${escapeHtml(entry.title)}</span>
            <span class="dim-text">${entry.age} 歲</span>
          </div>
          <div class="log-item-desc">${escapeHtml(entry.summary)}</div>
        </div>`;
    })
    .join("");
}

// ---------- 渲染遊玩畫面 ----------
function renderPlay({ playEntitySound = false } = {}) {
  const r = state.run;
  if (!r || !r.active) {
    resetCardSwipeVisuals({ immediate: true });
    renderHome();
    showView("home");
    return;
  }

  resetCardSwipeVisuals({ immediate: true });
  renderHudAndLog();
  syncBgmMood();

  const rawCard = CARDS_BY_ID[r.currentCardId];
  const cardView = resolveCardView(rawCard, r, state.meta);
  if (!cardView) return;
  const vis = resolveCardVisual(rawCard, r, state.meta);
  setSceneBackdrop(vis.scene, { variant: vis.variant || "", weather: vis.weather || "" });
  renderEntityStage(vis.entity, { playSound: playEntitySound, reunion: cardView.npcReunion });

  const node = cardView.nodes[r.currentNodeId] || cardView.nodes.start;
  $("card-location-pill").textContent = vis.location || vis.scene.name;
  $("card-category").textContent = cardView.category;
  $("card-causal-pill").classList.toggle("hidden", !cardView.isCausal);
  const rivalPill = $("card-rival-pill");
  if (rivalPill) rivalPill.classList.toggle("hidden", !cardView.isRivalEcho);
  const eventCardEl = $("event-card");
  if (eventCardEl) eventCardEl.classList.toggle("is-rival-card", Boolean(cardView.isRivalEcho));
  const depthEl = $("card-depth-pill");
  if (r.currentNodeId === "start") {
    depthEl.classList.add("hidden");
  } else {
    depthEl.classList.remove("hidden");
    depthEl.textContent = "後續抉擇";
  }
  $("card-title").textContent = cardView.title;

  const mutBanner = $("card-mutation-banner");
  if (cardView.mutationNote) {
    mutBanner.classList.remove("hidden");
    mutBanner.innerHTML = `${svgIcon("spark", 14, "icon-gold")}<span>跨世迴響：${escapeHtml(cardView.mutationNote)}</span>`;
  } else {
    mutBanner.classList.add("hidden");
  }

  const reuBanner = $("card-reunion-banner");
  if (reuBanner) {
    if (cardView.npcReunion && (cardView.npcReunion.isCrossLife || cardView.npcReunion.count >= 2)) {
      const reu = cardView.npcReunion;
      reuBanner.classList.remove("hidden");
      reuBanner.className = `reunion-banner is-${reu.stance || "wary"}${reu.isCrossLife ? " is-cross-life" : ""}`;
      const reuLabel = reu.isCrossLife
        ? `跨世重逢：${escapeHtml(reu.npcName)}（第 ${Math.max(1, reu.tier || 1)} 層 · ${escapeHtml(reu.stanceLabel)}）`
        : `同世重逢：${escapeHtml(reu.npcName)}（第 ${reu.count} 次相見 · ${escapeHtml(reu.stanceLabel)}）`;
      reuBanner.innerHTML = `${svgIcon("reunion", 14, "icon-gold")}<span>${reuLabel}</span>`;
    } else {
      reuBanner.classList.add("hidden");
    }
  }

  const insightBanner = $("card-relic-insight");
  if (insightBanner) {
    if (cardView.relicInsight) {
      insightBanner.classList.remove("hidden");
      insightBanner.innerHTML = `${svgIcon("book", 13, "icon-gold")}<span>${escapeHtml(cardView.relicInsight)}</span>`;
    } else {
      insightBanner.classList.add("hidden");
      insightBanner.innerHTML = "";
    }
  }

  $("card-body-text").textContent = node ? node.text : "";
  renderFateBurnBar();

  const choicesEl = $("choices-list");
  const swipeHintEl = $("card-swipe-hint");
  const fateEl = $("fate-flip-panel");
  const outcomeEl = $("outcome-panel");
  state.swipeChoices = [];
  if (eventCardEl) eventCardEl.classList.remove("is-swipeable");
  if (swipeHintEl) swipeHintEl.classList.add("hidden");

  if (r.pendingOutcome) {
    clearChoicePreviewDots();
    choicesEl.classList.add("hidden");
    choicesEl.dataset.choiceCount = "0";
    if (fateEl) fateEl.classList.add("hidden");
    outcomeEl.classList.remove("hidden");
    renderOutcomePanel(r.pendingOutcome);
  } else if (r.pendingFateFlip) {
    clearChoicePreviewDots();
    choicesEl.classList.add("hidden");
    choicesEl.dataset.choiceCount = "0";
    outcomeEl.classList.add("hidden");
    if (fateEl) fateEl.classList.remove("hidden");
    renderFateFlipPanel();
  } else {
    clearChoicePreviewDots();
    outcomeEl.classList.add("hidden");
    if (fateEl) fateEl.classList.add("hidden");
    choicesEl.classList.remove("hidden", "is-committing");
    choicesEl.innerHTML = "";
    const visibleChoices = node.choices || [];
    const insightActive = Boolean(r.fateInsightCardId && r.fateInsightCardId === r.currentCardId);
    const canSwipeDual =
      visibleChoices.length === 2 && !visibleChoices[0].locked && !visibleChoices[1].locked;
    choicesEl.dataset.choiceCount = String(visibleChoices.length);

    visibleChoices.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      // 所有選項（含條件解鎖／底牌伏筆）維持完全一致外觀，避免選前劇透
      btn.className = "choice-btn";
      btn.style.setProperty("--card-idx", String(idx));
      btn.disabled = Boolean(ch.locked);

      const numSpan = document.createElement("span");
      numSpan.className = "choice-numeral";
      numSpan.textContent = ROMAN[idx] || String(idx + 1);
      btn.appendChild(numSpan);

      const labelSpan = document.createElement("span");
      labelSpan.className = "choice-label";
      labelSpan.textContent = ch.label;
      btn.appendChild(labelSpan);

      if (!ch.locked) {
        const impacts = previewChoiceImpacts(ch, cardView);
        const directions = insightActive ? previewChoiceDirections(ch, cardView) : null;
        if (canSwipeDual) {
          state.swipeChoices.push({ choice: ch, impacts, directions, btnEl: btn });
        }
        let touchCancelled = false;

        btn.addEventListener("mouseenter", () => {
          showChoicePreviewDots(impacts, directions);
          audio.playHover();
        });
        btn.addEventListener("mouseleave", clearChoicePreviewDots);
        btn.addEventListener("focus", () => {
          showChoicePreviewDots(impacts, directions);
          audio.playHover();
        });
        btn.addEventListener("blur", clearChoicePreviewDots);

        btn.addEventListener("touchstart", () => {
          touchCancelled = false;
          showChoicePreviewDots(impacts, directions);
          audio.playHover();
        }, { passive: true });
        btn.addEventListener("touchmove", (ev) => {
          const touch = ev.touches && ev.touches[0];
          if (!touch) return;
          const rect = btn.getBoundingClientRect();
          const pad = 14;
          const outside =
            touch.clientX < rect.left - pad ||
            touch.clientX > rect.right + pad ||
            touch.clientY < rect.top - pad ||
            touch.clientY > rect.bottom + pad;
          if (outside) {
            touchCancelled = true;
            clearChoicePreviewDots();
          }
        }, { passive: true });
        btn.addEventListener("touchcancel", () => {
          touchCancelled = true;
          clearChoicePreviewDots();
        }, { passive: true });
        btn.addEventListener("touchend", clearChoicePreviewDots, { passive: true });

        btn.addEventListener("click", () => {
          if (touchCancelled) {
            touchCancelled = false;
            return;
          }
          if (state.traveling || state.burningFate || state.swipeCommitting || state.choiceCommitting) return;
          clearChoicePreviewDots();
          const delayMs = isReducedMotion() ? 0 : 115;
          triggerHaptic(10);
          if (delayMs > 0) {
            state.choiceCommitting = true;
            choicesEl.classList.add("is-committing");
            btn.classList.add("is-choice-committing");
            setTimeout(() => {
              state.choiceCommitting = false;
              choicesEl.classList.remove("is-committing");
              btn.classList.remove("is-choice-committing");
              handleChoice(ch.id);
            }, delayMs);
          } else {
            handleChoice(ch.id);
          }
        });
      }
      choicesEl.appendChild(btn);
    });

    if (canSwipeDual && state.swipeChoices.length === 2) {
      if (eventCardEl) eventCardEl.classList.add("is-swipeable");
      if (swipeHintEl) swipeHintEl.classList.remove("hidden");
    }
  }
}

function renderFateFlipPanel() {
  const pf = state.run && state.run.pendingFateFlip;
  const rowEl = $("fate-cards-row");
  if (!pf || !rowEl) return;

  const ref = getFateFlipChoice(state.run, CARDS_BY_ID);
  const outcomes = ref && ref.fateFlip ? ref.fateFlip.outcomes : {};
  const titleEl = $("fate-flip-title");
  const subEl = $("fate-flip-subtitle");
  if (titleEl) titleEl.textContent = pf.title || "命運翻牌・賭命時刻";
  if (subEl) {
    subEl.textContent = pf.pickedIndex >= 0
      ? "底牌已揭曉——你可選擇接受命運，或動用賭徒底牌逆轉重抽。"
      : (pf.subtitle || "三張命運牌藏住截然不同嘅結局——憑直覺翻開一張。");
  }

  const hasPicked = pf.pickedIndex >= 0;
  rowEl.innerHTML = "";

  [0, 1, 2].forEach((idx) => {
    const tier = pf.deck[idx] || "mid";
    const info = outcomes[tier] || {};
    const isPicked = pf.pickedIndex === idx;
    const isPeeked = pf.peekedIndex === idx;

    const btn = document.createElement("button");
    btn.type = "button";
    const cls = ["fate-card-slot", `is-${tier}`];
    if (isPeeked && !hasPicked) cls.push("is-peeked");
    if (hasPicked) {
      cls.push("is-flipped");
      if (!isPicked) cls.push("is-unpicked");
    }
    btn.className = cls.join(" ");
    btn.disabled = hasPicked;
    btn.setAttribute("data-fate-idx", String(idx));

    const tierIcon = tier === "great" ? svgIcon("star", 20, "icon-gold") : tier === "peril" ? svgIcon("skull", 20) : svgIcon("compass", 20);
    const peekHtml = isPeeked && !hasPicked
      ? `<span class="fate-peek-tag">${escapeHtml(FATE_TIER_LABELS[tier] || "已偷窺")}</span>`
      : "";

    btn.innerHTML = `
      <div class="fate-card-inner">
        <div class="fate-card-face fate-card-front">
          <span class="fate-card-roman">${ROMAN[idx]}</span>
          ${svgIcon("spark", 18, "icon-gold")}
          <span class="fate-card-tap">${hasPicked ? "" : "點擊翻開"}</span>
          ${peekHtml}
        </div>
        <div class="fate-card-face fate-card-back">
          <span class="fate-tier-badge">${escapeHtml(info.label || FATE_TIER_LABELS[tier] || "")}</span>
          <span>${tierIcon}</span>
          <span class="fate-headline">${escapeHtml(info.headline || FATE_TIER_LABELS[tier] || "")}</span>
        </div>
      </div>`;

    btn.addEventListener("click", () => {
      if (state.run.pendingFateFlip && state.run.pendingFateFlip.pickedIndex >= 0) return;
      audio.unlock();
      const pickRes = pickFateFlip(state.run, idx);
      if (!pickRes.ok) return;
      audio.playFateFlip();
      persistAll(false);

      btn.classList.add("is-flipped");
      rowEl.querySelectorAll(".fate-card-slot").forEach((el) => {
        el.disabled = true;
      });
      setTimeout(() => audio.playFateReveal(pickRes.tier), 220);

      if (state.fateRevealTimer) clearTimeout(state.fateRevealTimer);
      state.fateRevealTimer = setTimeout(() => {
        renderFateFlipPanel();
      }, 360);
    });

    rowEl.appendChild(btn);
  });

  const peekBtn = $("btn-fate-peek");
  const rerollBtn = $("btn-fate-reroll");
  const confirmBtn = $("btn-fate-confirm");
  const hasEye = (state.run.tags || []).includes("#預知之眼");
  const hasGambler = (state.run.tags || []).includes("#命運賭徒");
  const rerollUsed = Boolean((state.run.flags && state.run.flags.gamblerRerollUsed) || pf.rerolled);

  if (peekBtn) peekBtn.classList.toggle("hidden", !(!hasPicked && hasEye && pf.peekedIndex < 0));
  if (rerollBtn) rerollBtn.classList.toggle("hidden", !(hasPicked && hasGambler && !rerollUsed));
  if (confirmBtn) confirmBtn.classList.toggle("hidden", !hasPicked);
}

function renderOutcomePanel(po) {
  const badgeEl = $("outcome-badge");
  if (po.becameImmortal) {
    badgeEl.innerHTML = `<span class="inline-svg-wrap">${svgIcon("infinity", 14, "icon-gold")}<span>踏入永生紀元！</span></span>`;
  } else if (po.trumpTriggered) {
    badgeEl.innerHTML = `<span class="inline-svg-wrap">${svgIcon("spark", 13, "icon-gold")}<span>${escapeHtml(po.trumpTriggered.title || "底牌呼應")}</span></span>`;
  } else {
    badgeEl.textContent = "命運迴響";
  }

  $("outcome-text").textContent = po.text || "";

  const deltasEl = $("outcome-deltas");
  deltasEl.innerHTML = "";
  const labelMap = {
    consciousness: "意識",
    power: "權能",
    karma: "業力",
    threat: "殺機"
  };

  if (po.ageDelta) {
    const chip = document.createElement("span");
    chip.className = `delta-chip ${po.ageDelta < 0 ? "is-pos" : ""}`;
    chip.textContent = `年歲 ${po.ageDelta > 0 ? "+" : ""}${po.ageDelta}`;
    deltasEl.appendChild(chip);
  }
  if (po.maxAgeDelta) {
    const chip = document.createElement("span");
    chip.className = `delta-chip ${po.maxAgeDelta > 0 ? "is-pos" : "is-neg"}`;
    chip.textContent = `壽元上限 ${po.maxAgeDelta > 0 ? "+" : ""}${po.maxAgeDelta}`;
    deltasEl.appendChild(chip);
  }
  Object.entries(po.statDeltas || {}).forEach(([k, v]) => {
    if (!v) return;
    const chip = document.createElement("span");
    const goodDelta = k === "threat" ? v < 0 : v > 0;
    chip.className = `delta-chip ${goodDelta ? "is-pos" : "is-neg"}`;
    chip.textContent = `${labelMap[k] || k} ${v > 0 ? "+" : ""}${v}`;
    deltasEl.appendChild(chip);
  });
  (po.addedTags || []).forEach((t) => {
    const chip = document.createElement("span");
    chip.className = "delta-chip is-tag";
    chip.textContent = `+ ${t}`;
    deltasEl.appendChild(chip);
  });
  (po.removedTags || []).forEach((t) => {
    const chip = document.createElement("span");
    chip.className = "delta-chip";
    chip.textContent = `− ${t}`;
    deltasEl.appendChild(chip);
  });

  $("outcome-notes").innerHTML = (po.notes || [])
    .map((n) => `<div class="outcome-note-row">${svgIcon("spark", 13, "icon-gold")}<span>${escapeHtml(n)}</span></div>`)
    .join("");

  const warnEl = $("outcome-ending-warning");
  const nextBtn = $("btn-next-step");
  if (po.endingId) {
    if (warnEl) {
      warnEl.classList.remove("hidden");
      warnEl.textContent = po.endingWarningText || "命運已走到盡頭，請準備見證最終結局……";
    }
    if (nextBtn) {
      nextBtn.textContent = "見證最終結局 →";
      nextBtn.classList.add("is-ending-cta");
    }
  } else {
    if (warnEl) {
      warnEl.classList.add("hidden");
      warnEl.textContent = "";
    }
    if (nextBtn) {
      nextBtn.textContent = "繼續前行 →";
      nextBtn.classList.remove("is-ending-cta");
    }
  }
}

function applyChoiceResolution(res) {
  if (res.trumpTriggered) {
    playTrumpSpectacle(res.trumpTriggered);
    triggerEntityReaction("glow");
  }

  if (res.kind === "branch") {
    state.nodeDepth += 1;
    if (!res.trumpTriggered) audio.playBranch();
    persistAll(false);
    renderPlay({ playEntitySound: true });
    return;
  }

  if (res.kind === "fate_flip") {
    audio.playCardFlip();
    persistAll(false);
    renderPlay();
    return;
  }

  const dangerNow = evaluateDangerState(state.run);
  const po = res.outcome || {};
  const sd = po.statDeltas || {};
  const heavyHit =
    (Number(sd.consciousness) || 0) <= -14 ||
    (Number(sd.power) || 0) <= -14 ||
    (Number(sd.threat) || 0) >= 16 ||
    (Number(po.ageDelta) || 0) >= 6;

  if (!res.trumpTriggered) {
    if (res.sound === "true_burn") {
      audio.playTrueEnding("burn_loom");
      triggerEntityReaction("glow");
    } else if (res.sound === "true_claim") {
      audio.playTrueEnding("claim_loom");
      triggerEntityReaction("glow");
    } else if (res.sound === "immortal") {
      audio.playImmortal();
      triggerEntityReaction("glow");
    } else if (res.sound === "demon") {
      audio.playDemon();
      triggerEntityReaction("hit");
    } else if (res.sound === "death") {
      audio.playDeath();
      triggerEntityReaction("hit");
    } else if (!res.awaitingEnding && !res.endingId && dangerNow.anyDanger) {
      audio.playChoice();
      audio.playHeartbeat(dangerNow.severeCount);
      triggerEntityReaction("hit");
    } else {
      audio.playChoice();
      triggerEntityReaction("glow");
    }
  }

  if (res.awaitingEnding || res.endingId || res.sound === "death" || heavyHit) {
    triggerImpactJuice("heavy_hit");
  } else if (dangerNow.anyDanger) {
    triggerImpactJuice("danger_pulse");
  }

  if (Array.isArray(res.addedImprints) && res.addedImprints.length > 0) {
    res.addedImprints.forEach((id) => {
      if (!state.lastAddedImprints.includes(id)) state.lastAddedImprints.push(id);
    });
  }
  const hasNewFragment = Array.isArray(res.newlyUnlockedFragments) && res.newlyUnlockedFragments.length > 0;
  if (hasNewFragment) {
    res.newlyUnlockedFragments.forEach((f) => {
      if (!state.lastUnlockedFragments.some((x) => x.id === f.id)) {
        state.lastUnlockedFragments.push(f);
      }
      enqueueTruthFragmentBanner(f);
    });
    renderHome();
  }
  let unlockedDestinyNow = false;
  if (Array.isArray(res.unlockedDestinies) && res.unlockedDestinies.length > 0) {
    unlockedDestinyNow = true;
    res.unlockedDestinies.forEach((d) => {
      if (!state.lastUnlockedDestinies.some((x) => x.id === d.id)) state.lastUnlockedDestinies.push(d);
      enqueueDestinyUnlockRitual(d);
    });
    renderHome();
  }
  const hasNewSynergy = Array.isArray(res.newlyActivatedSynergies) && res.newlyActivatedSynergies.length > 0;
  if (hasNewSynergy) {
    res.newlyActivatedSynergies.forEach((syn) => {
      if (!state.lastActivatedSynergies.some((x) => x.id === syn.id)) {
        state.lastActivatedSynergies.push(syn);
      }
      enqueueSynergyAwakenBanner(syn);
    });
  }
  if (Array.isArray(res.unlockedTitles) && res.unlockedTitles.length > 0) {
    res.unlockedTitles.forEach((t) => {
      if (!state.lastUnlockedTitles.some((x) => x.id === t.id)) state.lastUnlockedTitles.push(t);
      showTitleUnlockBanner(t);
    });
  }

  // 兩段式結局：即使已觸發終局，亦先停留於結果卡展示最後一幕敘事與警訊，待玩家撳「見證最終結局 →」
  persistAll(false, { immediate: unlockedDestinyNow || hasNewSynergy || hasNewFragment || Boolean(res.awaitingEnding || res.endingId) });
  renderPlay();
  syncBgmMood();
  if (Array.isArray(res.relicEvents) && res.relicEvents.length > 0) {
    triggerRelicFeedback(res.relicEvents, { playSound: !unlockedDestinyNow && !hasNewSynergy && !hasNewFragment && !res.trumpTriggered });
  }
}

function handleChoice(choiceId) {
  if (state.traveling || state.burningFate) return;
  audio.unlock();
  const res = chooseOption(state.run, state.meta, choiceId, CARDS_BY_ID);
  if (res.kind === "error") {
    showToast("選項狀態異常，已重新同步。");
    return;
  }
  applyChoiceResolution(res);
}

function handleNextStep() {
  if (state.traveling || state.burningFate) return;
  audio.unlock();
  clearRelicFeedback();

  // 若正等待玩家確認最終結局，於此正式結算寫入雲端並切換結局頁
  if (state.run.pendingEnding || (state.run.pendingOutcome && state.run.pendingOutcome.endingId)) {
    const po = state.run.pendingOutcome;
    if (po) {
      if (Array.isArray(po.addedImprints)) {
        po.addedImprints.forEach((id) => {
          if (!state.lastAddedImprints.includes(id)) state.lastAddedImprints.push(id);
        });
      }
      if (Array.isArray(po.newlyUnlockedFragments)) {
        po.newlyUnlockedFragments.forEach((id) => {
          const f = TRUTH_FRAGMENTS_BY_ID[id];
          if (f && !state.lastUnlockedFragments.some((x) => x.id === f.id)) {
            state.lastUnlockedFragments.push(f);
          }
        });
      }
      if (Array.isArray(po.unlockedDestinies)) {
        po.unlockedDestinies.forEach((id) => {
          const d = DESTINIES_BY_ID[id];
          if (d && !state.lastUnlockedDestinies.some((x) => x.id === d.id)) {
            state.lastUnlockedDestinies.push(d);
          }
        });
      }
      if (Array.isArray(po.unlockedTitles)) {
        po.unlockedTitles.forEach((id) => {
          const t = TITLES_BY_ID[id];
          if (t && !state.lastUnlockedTitles.some((x) => x.id === t.id)) {
            state.lastUnlockedTitles.push(t);
          }
        });
      }
    }
    const fin = commitPendingEnding(state.run, state.meta);
    if (!fin) {
      showToast("終局狀態異常，已重新整理。");
      renderPlay();
      return;
    }
    if (Array.isArray(fin.addedImprints)) {
      fin.addedImprints.forEach((id) => {
        if (!state.lastAddedImprints.includes(id)) state.lastAddedImprints.push(id);
      });
    }
    if (Array.isArray(fin.unlockedDestinies)) {
      fin.unlockedDestinies.forEach((d) => {
        if (!state.lastUnlockedDestinies.some((x) => x.id === d.id)) {
          state.lastUnlockedDestinies.push(d);
          enqueueDestinyUnlockRitual(d);
        }
      });
    }
    if (Array.isArray(fin.unlockedTitles)) {
      fin.unlockedTitles.forEach((t) => {
        if (!state.lastUnlockedTitles.some((x) => x.id === t.id)) {
          state.lastUnlockedTitles.push(t);
          showTitleUnlockBanner(t);
        }
      });
    }
    persistAll(true, { immediate: true });
    renderHome();
    renderEnding(fin.ending.id, fin.analysis);
    showView("ending");
    return;
  }

  state.nodeDepth = 1;
  const drawRes = advanceAfterOutcome(state.run, state.meta, CARDS_ALL, CARDS_BY_ID);
  const isAmbush = Boolean(drawRes && drawRes.isAmbush);
  persistAll(false);

  const rawCard = CARDS_BY_ID[state.run.currentCardId];
  const vis = resolveCardVisual(rawCard, state.run, state.meta);
  playTravelTransition(
    vis,
    () => {
      renderPlay({ playEntitySound: true });
    },
    { isAmbush, ambushTitle: rawCard ? rawCard.title : "半路突襲！" }
  );
}

// ---------- 渲染結局 ----------
function renderEnding(endingId, analysisArg = null) {
  const ending = ENDINGS_BY_ID[endingId] || ENDINGS_BY_ID.E01;
  const r = state.run;
  const m = state.meta;
  const analysis = analysisArg || r.lastEndingAnalysis || null;
  const snap = (analysis && analysis.finalSnapshot) || {
    age: r.age,
    maxAge: r.maxAge,
    isImmortal: Boolean(r.isImmortal),
    consciousness: r.stats.consciousness,
    power: r.stats.power,
    karma: r.stats.karma,
    threat: r.stats.threat,
    tags: r.tags || []
  };

  $("ending-cat-badge").textContent = ending.categoryLabel;
  $("ending-icon").innerHTML = getEndingIcon(ending.id, 48, "icon-gold");
  $("ending-title").textContent = ending.title;
  $("ending-epilogue").textContent = ending.epilogue;

  if (ending.trueEndVariant) {
    document.body.dataset.trueEnding = ending.trueEndVariant;
  } else {
    delete document.body.dataset.trueEnding;
  }

  const retroEl = $("ending-true-retrospective");
  if (retroEl) {
    if (ending.isGrandTrueEnd) {
      const fragsCollected = (Array.isArray(m.truthFragments) ? m.truthFragments : [])
        .map((id) => TRUTH_FRAGMENTS_BY_ID[id])
        .filter(Boolean);
      const souls = getSoulCharacterSummary(m);
      const soulEchoHtml = souls
        .map((s) => `${escapeHtml(s.name)}（${escapeHtml(s.stanceLabel)} · 第 ${s.memory.tier} 層）`)
        .join(" / ");
      const fragNames = fragsCollected.map((f) => escapeHtml(f.shortTitle)).join("、") || "無";
      const labelTitle = ending.trueEndVariant === "claim_loom" ? "星軌新神・跨世總回顧" : "破籠而出・跨世總回顧";
      retroEl.classList.remove("hidden");
      retroEl.innerHTML = `
        <div class="etr-title">${labelTitle}</div>
        <div class="etr-grid">
          <div class="etr-stat"><strong>${m.totalRuns || 1} 世</strong><span>走過輪迴</span></div>
          <div class="etr-stat"><strong>${fragsCollected.length} / ${TRUTH_FRAGMENTS.length}</strong><span>真相碎片</span></div>
          <div class="etr-stat"><strong>${(m.unlockedEndings || []).length} / ${ENDINGS.length}</strong><span>見證終局</span></div>
        </div>
        <div class="etr-row"><strong>銘刻證詞：</strong>${fragNames}</div>
        <div class="etr-row"><strong>四方舊識：</strong>${soulEchoHtml}</div>`;
    } else {
      retroEl.classList.add("hidden");
      retroEl.innerHTML = "";
    }
  }

  const ageDisplay = snap.isImmortal
    ? `${snap.age} 歲 (${svgIcon("infinity", 14, "icon-infinity")})`
    : `${snap.age} 歲`;
  $("ending-stats-grid").innerHTML = `
    <div class="ending-stat-box"><strong>${ageDisplay}</strong><span>終局年齡</span></div>
    <div class="ending-stat-box"><strong>${r.step}</strong><span>經歷事件</span></div>
    <div class="ending-stat-box"><strong>${r.causalCardsTriggered || 0}</strong><span>連鎖事件</span></div>
    <div class="ending-stat-box"><strong>${m.totalRuns}</strong><span>累計輪迴</span></div>
  `;

  // 終局因果拆解
  const causeEl = $("ending-cause-text");
  if (causeEl) {
    causeEl.textContent = (analysis && analysis.causeSummary) || "你走完咗屬於呢一世嘅軌跡。";
  }

  const fStatsEl = $("ending-final-stats");
  if (fStatsEl) {
    const snapAgeText = snap.isImmortal
      ? `${snap.age}/${svgIcon("infinity", 12, "icon-infinity")}`
      : `${snap.age}/${snap.maxAge}`;
    fStatsEl.innerHTML = `
      <div class="ending-final-stat"><strong>${snapAgeText}</strong><span>壽元</span></div>
      <div class="ending-final-stat"><strong>${snap.consciousness}</strong><span>意識</span></div>
      <div class="ending-final-stat"><strong>${snap.power}</strong><span>權能</span></div>
      <div class="ending-final-stat"><strong>${formatKarma(snap.karma)}</strong><span>業力</span></div>
      <div class="ending-final-stat"><strong>${snap.threat}</strong><span>殺機</span></div>
    `;
  }

  const fTagsEl = $("ending-final-tags");
  if (fTagsEl) {
    fTagsEl.innerHTML = "";
    getActiveSynergies(r).forEach((syn) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `synergy-chip tone-${syn.tone} inline-svg-wrap`;
      chip.innerHTML = `${svgIcon(syn.icon || "star", 11, "icon-gold")}<span>共鳴·${escapeHtml(syn.name)}</span>`;
      bindInfoTrigger(chip, () => buildSynergyPopoverPayload(syn.id, r));
      fTagsEl.appendChild(chip);
    });
    (snap.tags || []).forEach((tag) => {
      const relic = FATE_RELICS_BY_TAG[tag];
      const chip = document.createElement("button");
      chip.type = "button";
      if (relic) {
        const isSpent = tag === "#星辰火種" && Boolean(r.flags && r.flags.starSparkSpent);
        chip.className = `relic-chip tone-${relic.tone} ${isSpent ? "is-spent" : ""} inline-svg-wrap`;
        chip.innerHTML = `${svgIcon(relic.icon || "spark", 11, isSpent ? "" : "icon-gold")}<span>${escapeHtml(relic.shortName || relic.name)}${isSpent ? "（熄）" : ""}</span>`;
        bindInfoTrigger(chip, () => buildRelicPopoverPayload(tag, r));
      } else {
        const info = TAG_META[tag];
        chip.className = `tag-chip tone-${info ? info.tone : "neutral"}`;
        chip.textContent = tag;
        bindInfoTrigger(chip, () => ({
          title: tag,
          body: (info && info.desc) || "終局時身上仍帶著的命運標籤。"
        }));
      }
      fTagsEl.appendChild(chip);
    });
  }

  const tpWrap = $("ending-turning-wrap");
  const tpList = $("ending-turning-points");
  const tps = (analysis && Array.isArray(analysis.turningPoints)) ? analysis.turningPoints : [];
  if (tpWrap && tpList) {
    if (tps.length > 0) {
      tpWrap.classList.remove("hidden");
      tpList.innerHTML = tps
        .map((tp) => {
          const chTxt = Array.isArray(tp.choices) && tp.choices.length > 0
            ? `抉擇：${tp.choices.map((c) => escapeHtml(c)).join(" → ")}`
            : "";
          return `
            <div class="turning-point-card">
              <div class="tp-head">
                <span class="inline-svg-wrap">${svgIcon("star", 12, "icon-gold")}<span>${escapeHtml(tp.title)}</span></span>
                <span class="tp-step">第 ${tp.step} 段 · ${tp.age} 歲</span>
              </div>
              <div class="tp-reason">${escapeHtml(tp.reason || "關鍵轉折")}</div>
              ${chTxt ? `<div class="tp-choices">${chTxt}</div>` : ""}
            </div>`;
        })
        .join("");
    } else {
      tpWrap.classList.add("hidden");
      tpList.innerHTML = "";
    }
  }

  // 獨立徽章卡片：本世解鎖（真相碎片／前世宿命／遺物共鳴／永久稱號／跨世印記）連具體獲得原因
  const unlockReasons = (m && m.unlockReasons && typeof m.unlockReasons === "object") ? m.unlockReasons : {};
  const titleReasons = unlockReasons.titles && typeof unlockReasons.titles === "object" ? unlockReasons.titles : {};
  const destinyReasons = unlockReasons.destinies && typeof unlockReasons.destinies === "object" ? unlockReasons.destinies : {};
  const unlockPills = [];
  (state.lastUnlockedFragments || []).forEach((f) => {
    unlockPills.push(`
      <div class="unlock-pill-card is-fragment">
        <div class="unlock-pill-head">${svgIcon(f.icon || "star", 13, "icon-gold")}<span>真相碎片：${escapeHtml(f.title)}</span></div>
        <div class="unlock-reason">${escapeHtml(f.coreClue || "已銘刻於真相星盤")}</div>
      </div>`);
  });
  getActiveSynergies(r).forEach((syn) => {
    unlockPills.push(`
      <div class="unlock-pill-card is-synergy">
        <div class="unlock-pill-head">${svgIcon(syn.icon || "star", 13, "icon-gold")}<span>遺物共鳴：${escapeHtml(syn.name)}</span></div>
        <div class="unlock-reason">共鳴印記：${escapeHtml(syn.tags.join(" ＋ "))}</div>
      </div>`);
  });
  state.lastUnlockedDestinies.forEach((d) => {
    const reason = d.reason || destinyReasons[d.id] || d.unlockHint || "達成對應命運考驗";
    unlockPills.push(`
      <div class="unlock-pill-card is-destiny">
        <div class="unlock-pill-head">${getOriginIcon(d.id, 13, "icon-gold")}<span>前世宿命：${escapeHtml(d.name)}</span></div>
        <div class="unlock-reason">獲得原因：${escapeHtml(reason)}</div>
      </div>`);
  });
  state.lastUnlockedTitles.forEach((t) => {
    const reason = t.reason || titleReasons[t.id] || t.hint || t.desc || "達成指定壯舉";
    unlockPills.push(`
      <div class="unlock-pill-card is-title">
        <div class="unlock-pill-head">${getTitleIcon(t.id, 13, "icon-gold")}<span>永久稱號：${escapeHtml(t.name)}</span></div>
        <div class="unlock-reason">獲得原因：${escapeHtml(reason)}</div>
      </div>`);
  });
  state.lastAddedImprints.forEach((id) => {
    const imp = IMPRINTS_BY_ID[id];
    if (imp) {
      unlockPills.push(`
        <div class="unlock-pill-card is-imprint">
          <div class="unlock-pill-head">${getImprintIcon(imp.id, 13, "icon-gold")}<span>跨世印記：${escapeHtml(imp.name)}</span></div>
          <div class="unlock-reason">獲得原因：${escapeHtml(imp.summary || imp.effectHint || "刻入輪迴記憶")}</div>
        </div>`);
    }
  });
  if (r.flags && r.flags.selfSlainThisRun) {
    unlockPills.push(`
      <div class="unlock-pill-card is-imprint">
        <div class="unlock-pill-head">${svgIcon("mirror", 13, "icon-gold")}<span>跨世紀錄：弒我破局</span></div>
        <div class="unlock-reason">獲得原因：於《鏡中殘影：前世的審判》親手擊碎上一世殘影，改寫輪迴軌跡</div>
      </div>`);
  }
  const uBox = $("ending-unlocks-box");
  if (unlockPills.length > 0) {
    uBox.classList.remove("hidden");
    uBox.innerHTML = unlockPills.join("");
  } else {
    uBox.classList.add("hidden");
    uBox.innerHTML = "";
  }

  // 將延續至後世的跨世印記清單
  const impBox = $("ending-imprints-box");
  if (impBox) {
    const activeImps = (m.imprints || []).map((id) => IMPRINTS_BY_ID[id]).filter(Boolean);
    if (activeImps.length > 0) {
      impBox.classList.remove("hidden");
      impBox.innerHTML = `<div class="ending-subsection-label">將延續至後世嘅跨世印記（${activeImps.length}）</div>`;
      const bar = document.createElement("div");
      bar.className = "tags-bar";
      activeImps.forEach((imp) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tag-chip is-imprint inline-svg-wrap";
        chip.innerHTML = `${getImprintIcon(imp.id, 11, "icon-gold")}<span>${escapeHtml(imp.name)}</span>`;
        bindInfoTrigger(chip, () => ({
          title: `跨世印記・${imp.name}`,
          body: imp.effectHint || imp.summary || "將延續至下一世改寫對話與事件。"
        }));
        bar.appendChild(chip);
      });
      impBox.appendChild(bar);
    } else {
      impBox.classList.add("hidden");
      impBox.innerHTML = "";
    }
  }

  // 今世完整選項覆盤
  const replayWrap = $("ending-replay-wrap");
  const replayCount = $("ending-replay-count");
  const replayList = $("ending-replay-list");
  const timeline = (analysis && Array.isArray(analysis.timeline)) ? analysis.timeline : [];
  if (replayWrap) replayWrap.open = false;
  if (replayCount) replayCount.textContent = `${timeline.length} 段`;
  if (replayList) {
    if (timeline.length === 0) {
      replayList.innerHTML = `<div class="empty-state">今世未有可覆盤嘅事件紀錄。</div>`;
    } else {
      replayList.innerHTML = timeline
        .map((e) => {
          const choicesHtml = Array.isArray(e.choices) && e.choices.length > 0
            ? `<div class="replay-choices">${e.choices.map((c) => `<span class="replay-choice-chip">${escapeHtml(c)}</span>`).join("")}</div>`
            : "";
          const deltasHtml = renderCompactDeltasHtml(e);
          const star = e.isTurningPoint ? `${svgIcon("star", 12, "icon-gold")}` : "";
          const ambushBadge = e.isAmbush ? `<span class="log-origin-pill">突襲</span>` : "";
          return `
            <div class="ending-replay-item ${e.isTurningPoint ? "is-turning" : ""}">
              <div class="replay-head">
                <span class="inline-svg-wrap">${star}<span class="log-origin-pill">第 ${e.step} 段</span>${ambushBadge}<span>${escapeHtml(e.title)}</span></span>
                <span class="dim-text">${e.age} 歲</span>
              </div>
              ${choicesHtml}
              ${deltasHtml ? `<div class="replay-deltas">${deltasHtml}</div>` : ""}
              ${e.summary ? `<div class="replay-summary-text">${escapeHtml(e.summary)}</div>` : ""}
            </div>`;
        })
        .join("");
    }
  }

  const pct = (m.unlockedEndings.length / ENDINGS.length) * 100;
  $("ending-codex-text").textContent = `結局圖鑑進度：${m.unlockedEndings.length} / ${ENDINGS.length}`;
  $("ending-codex-fill").style.width = `${pct.toFixed(1)}%`;
}

// ---------- Modal 控制與渲染 ----------
function openModal(id) {
  hideInfoPopover();
  const el = $(id);
  if (!el) return;
  el.classList.remove("hidden");
  if (id === "modal-settings") renderSettingsModal();
  if (id === "modal-titles") renderTitlesModal();
  if (id === "modal-endings") renderEndingsModal();
  if (id === "modal-leaderboard") refreshLeaderboard();
  if (id === "modal-archive") {
    reconcileDestinies({ notify: true, sync: true });
    renderArchiveModal();
  }
}

function closeModal(id) {
  const el = $(id);
  if (el) el.classList.add("hidden");
}

function renderSettingsModal() {
  $("input-nickname").value = state.meta.nickname || "";
  $("modal-save-code").textContent = state.saveCode;
  $("modal-sync-time").textContent = formatSyncTime(state.meta.cloudLastSyncedAt);
  setCloudModalMsg("");
  syncAudioButtons();

  const abandonBtn = $("btn-abandon-run");
  if (abandonBtn) {
    const canAbandon = Boolean(state.run && state.run.active && document.body.getAttribute("data-mode") === "play");
    abandonBtn.classList.toggle("hidden", !canAbandon);
    const grid = abandonBtn.closest(".btn-grid-2");
    if (grid) grid.classList.toggle("is-single-col", !canAbandon);
  }
}

function renderTitlesModal() {
  const cats = ["全部", ...new Set(TITLES.map((t) => t.category))];
  const tabsEl = $("titles-tabs");
  tabsEl.innerHTML = "";
  cats.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab-chip ${state.titleTab === cat ? "is-active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.titleTab = cat;
      renderTitlesModal();
    });
    tabsEl.appendChild(btn);
  });

  $("titles-progress").textContent = `已解鎖 ${state.meta.unlockedTitles.length} / ${TITLES.length}`;
  const grid = $("titles-grid");
  grid.innerHTML = "";
  const list = state.titleTab === "全部" ? TITLES : TITLES.filter((t) => t.category === state.titleTab);
  list.forEach((t) => {
    const unlocked = state.meta.unlockedTitles.includes(t.id);
    const equipped = state.meta.equippedTitleId === t.id;
    const card = document.createElement("div");
    card.className = `title-tile ${unlocked ? "is-unlocked" : "is-locked"} ${equipped ? "is-equipped" : ""}`;
    const reason = unlocked
      ? ((state.meta.unlockReasons && state.meta.unlockReasons.titles && state.meta.unlockReasons.titles[t.id]) || "")
      : "";
    card.innerHTML = `
      <div class="title-tile-head">
        <span class="title-tile-name inline-svg-wrap">${getTitleIcon(t.id, 15, unlocked ? "icon-gold" : "")}<span>${escapeHtml(t.name)}</span></span>
        <span class="dim-text">${escapeHtml(t.category)}</span>
      </div>
      <div class="title-tile-desc">${unlocked ? escapeHtml(t.desc) : `線索：${escapeHtml(t.hint)}`}</div>
      ${reason ? `<div class="dim-text" style="font-size:11.5px;margin-top:4px;line-height:1.45;">獲得原因：${escapeHtml(reason)}</div>` : ""}
    `;
    if (unlocked) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${equipped ? "btn-astral" : "btn-secondary"}`;
      btn.style.marginTop = "6px";
      btn.textContent = equipped ? "裝備中（點擊卸下）" : "裝備稱號";
      btn.addEventListener("click", () => {
        state.meta.equippedTitleId = equipped ? "" : t.id;
        persistAll(true);
        renderHome();
        renderTitlesModal();
      });
      card.appendChild(btn);
    }
    grid.appendChild(card);
  });
}

function renderEndingsModal() {
  $("endings-progress").textContent = `已解鎖 ${state.meta.unlockedEndings.length} / ${ENDINGS.length}`;
  const groups = [
    { key: "lifespan", label: "壽命耗盡" },
    { key: "killed", label: "橫死與劫數" },
    { key: "collapse", label: "意識崩潰" },
    { key: "immortal_end", label: "永生終結" },
    { key: "epic", label: "史詩結局" },
    { key: "true_end", label: "終極真結局" }
  ];
  const container = $("endings-container");
  container.innerHTML = "";
  groups.forEach((g) => {
    const items = ENDINGS.filter((e) => e.category === g.key);
    if (!items.length) return;
    const sec = document.createElement("div");
    sec.innerHTML = `<h4 class="ending-group-title">${g.label}</h4>`;
    const sub = document.createElement("div");
    sub.className = "endings-subgrid";
    items.forEach((e) => {
      const unlocked = state.meta.unlockedEndings.includes(e.id);
      const tile = document.createElement("div");
      tile.className = `ending-tile ${unlocked ? "is-unlocked" : ""}`;
      tile.innerHTML = `
        <div class="ending-tile-title inline-svg-wrap">${unlocked ? `${getEndingIcon(e.id, 15, "icon-gold")}<span>${escapeHtml(e.title)}</span>` : `${svgIcon("lock", 13)}<span>未知終章</span>`}</div>
        <div class="ending-tile-desc">${unlocked ? escapeHtml(e.epilogue) : `低語：${escapeHtml(e.hint)}`}</div>
      `;
      sub.appendChild(tile);
    });
    sec.appendChild(sub);
    container.appendChild(sec);
  });
}

async function refreshLeaderboard() {
  const statusEl = $("lb-status");
  if (statusEl) statusEl.textContent = "正在讀取雲端輪迴榜…";
  state.lbList = loadCachedLeaderboard();
  renderLeaderboardRows();

  const res = await fetchLeaderboard();
  state.lbList = res.list || [];
  renderLeaderboardRows();
  if (statusEl) {
    statusEl.textContent = res.ok
      ? `即時雲端資料 · 共 ${state.lbList.length} 位輪迴者`
      : "目前離線，顯示快取紀錄";
  }
}

function renderLeaderboardRows() {
  const listEl = $("lb-list");
  if (!listEl) return;
  const rows = [...state.lbList];
  const sortKey = state.lbSort;
  rows.sort((a, b) => {
    if (sortKey === "age") return (b.maxAgeReached || 0) - (a.maxAgeReached || 0) || (b.unlockedEndingsCount || 0) - (a.unlockedEndingsCount || 0);
    if (sortKey === "runs") return (b.totalRuns || 0) - (a.totalRuns || 0) || (b.unlockedEndingsCount || 0) - (a.unlockedEndingsCount || 0);
    return (b.unlockedEndingsCount || 0) - (a.unlockedEndingsCount || 0) || (b.maxAgeReached || 0) - (a.maxAgeReached || 0);
  });

  if (rows.length === 0) {
    listEl.innerHTML = `<div class="empty-state">暫時未有雲端紀錄，完成一世輪迴就會自動上榜！</div>`;
    return;
  }

  listEl.innerHTML = rows
    .slice(0, 50)
    .map((r, i) => {
      const isMe = r.saveCode === state.saveCode;
      const titleDisplay = r.equippedTitleName ? `「${escapeHtml(r.equippedTitleName)}」` : "未裝備稱號";
      const safeMasked = escapeHtml(maskSaveCode(r.saveCode));
      const rankHtml = i === 0
        ? svgIcon("rank1", 18, "icon-gold")
        : i === 1
          ? svgIcon("rank2", 18, "icon-silver")
          : i === 2
            ? svgIcon("rank3", 18, "icon-bronze")
            : String(i + 1);
      const badgeHtml =
        r.trueEndingBadge === "both"
          ? `<span class="lb-honor-badge is-both">雙真終局</span>`
          : r.trueEndingBadge === "burn_loom"
            ? `<span class="lb-honor-badge is-burn">破籠者</span>`
            : r.trueEndingBadge === "claim_loom"
              ? `<span class="lb-honor-badge is-claim">星軌新神</span>`
              : "";
      return `
        <div class="lb-row ${isMe ? "is-me" : ""}">
          <div class="lb-rank">${rankHtml}</div>
          <div>
            <div class="lb-name">${escapeHtml(r.nickname)}${isMe ? "（你）" : ""}${badgeHtml}</div>
            <div class="lb-meta"><span>${titleDisplay}</span><span class="dim-text">·</span><span class="lb-code">${safeMasked}</span></div>
          </div>
          <div class="lb-score-col">
            <div><strong>${r.unlockedEndingsCount}</strong>/${ENDINGS.length} 結局</div>
            <div>最高 ${r.maxAgeReached} 歲 · ${r.totalRuns} 世</div>
          </div>
        </div>
      `;
    })
    .join("");
}

function syncDestinySelectionUI() {
  const m = state.meta;
  const unlocked = m.unlockedDestinies || [];
  const sel = m.selectedDestinyId && unlocked.includes(m.selectedDestinyId) ? m.selectedDestinyId : "";
  const isBlankActive = !sel;

  const blankCard = document.querySelector('[data-destiny-card="blank"]');
  const blankBtn = document.querySelector('[data-destiny-btn="blank"]');
  if (blankCard) blankCard.classList.toggle("is-selected", isBlankActive);
  if (blankBtn) {
    blankBtn.className = `btn btn-sm ${isBlankActive ? "btn-astral" : "btn-secondary"}`;
    blankBtn.textContent = isBlankActive ? "當前預設開局" : "切換回普通人（白紙）開局";
  }

  DESTINIES.forEach((d) => {
    const isSel = sel === d.id;
    const card = document.querySelector(`[data-destiny-card="${d.id}"]`);
    const btn = document.querySelector(`[data-destiny-btn="${d.id}"]`);
    if (card) card.classList.toggle("is-selected", isSel);
    if (btn) {
      btn.className = `btn btn-sm ${isSel ? "btn-primary" : "btn-secondary"}`;
      btn.textContent = isSel ? "已選用（點擊取消）" : "攜帶此宿命出發";
    }
  });

  const ind = $("home-destiny-indicator");
  if (ind) {
    if (sel && DESTINIES_BY_ID[sel]) {
      ind.classList.remove("hidden");
      ind.textContent = `已攜帶前世宿命：${DESTINIES_BY_ID[sel].name}（點擊切換）`;
    } else if (unlocked.length > 0) {
      ind.classList.remove("hidden");
      ind.textContent = `已解鎖 ${unlocked.length} 個前世宿命（點擊選擇轉生）`;
    } else {
      ind.classList.add("hidden");
      ind.textContent = "";
    }
  }
}

const ASTROLABE_NODE_POS = {
  N: { x: 120, y: 38, lx: 120, ly: 16, label: "北・聖女" },
  E: { x: 202, y: 120, lx: 202, ly: 146, label: "東・惡魔" },
  S: { x: 120, y: 202, lx: 120, ly: 230, label: "南・將軍" },
  W: { x: 38, y: 120, lx: 38, ly: 146, label: "西・庭長" }
};
const TONE_STROKE_MAP = {
  cyan: "#67e8f9",
  crimson: "#fb7185",
  gold: "#facc15",
  silver: "#e2e8f0"
};
const SOUL_ATT_LABELS = {
  betrayed: "曾背叛",
  saved: "曾拯救",
  allied: "曾結盟",
  defeated: "曾交鋒",
  secret: "觸及秘密"
};

function renderAstrolabePane() {
  const m = state.meta;
  const frags = Array.isArray(m.truthFragments) ? m.truthFragments : [];
  const fragCount = frags.length;
  const statusEl = $("astrolabe-status-text");
  if (statusEl) {
    statusEl.textContent =
      fragCount >= 3
        ? `已銘刻 ${fragCount} / ${TRUTH_FRAGMENTS.length} 塊碎片 · 星盤共鳴已醒`
        : `已銘刻 ${fragCount} / ${TRUTH_FRAGMENTS.length} 塊碎片`;
  }

  const wheelEl = $("astrolabe-wheel-wrap");
  if (wheelEl) {
    const coreLit = fragCount >= 3;
    const leyLines = TRUTH_FRAGMENTS.map((f) => {
      const pos = ASTROLABE_NODE_POS[f.quadrant] || ASTROLABE_NODE_POS.N;
      const lit = frags.includes(f.id);
      const col = lit ? (TONE_STROKE_MAP[f.tone] || "#fde68a") : "rgba(148,163,184,0.22)";
      return `<line x1="120" y1="120" x2="${pos.x}" y2="${pos.y}" stroke="${col}" stroke-width="${lit ? 1.8 : 1}" stroke-dasharray="${lit ? "" : "4 4"}" opacity="${lit ? 0.9 : 0.55}" />`;
    }).join("");
    const ringPairs = [
      ["N", "E"], ["E", "S"], ["S", "W"], ["W", "N"]
    ].map(([a, b]) => {
      const pa = ASTROLABE_NODE_POS[a];
      const pb = ASTROLABE_NODE_POS[b];
      const fa = TRUTH_FRAGMENTS.find((f) => f.quadrant === a);
      const fb = TRUTH_FRAGMENTS.find((f) => f.quadrant === b);
      const lit = fa && fb && frags.includes(fa.id) && frags.includes(fb.id);
      return `<line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="${lit ? "#d4af37" : "rgba(148,163,184,0.16)"}" stroke-width="${lit ? 1.4 : 0.9}" />`;
    }).join("");
    const nodesSvg = TRUTH_FRAGMENTS.map((f) => {
      const pos = ASTROLABE_NODE_POS[f.quadrant] || ASTROLABE_NODE_POS.N;
      const lit = frags.includes(f.id);
      const col = TONE_STROKE_MAP[f.tone] || "#fde68a";
      return `
        <g>
          <circle cx="${pos.x}" cy="${pos.y}" r="${lit ? 16 : 13}" fill="${lit ? col : "rgba(15,23,42,0.85)"}" fill-opacity="${lit ? 0.16 : 0.9}" stroke="${lit ? col : "rgba(148,163,184,0.34)"}" stroke-width="${lit ? 2 : 1.2}" />
          <circle cx="${pos.x}" cy="${pos.y}" r="${lit ? 5.5 : 3}" fill="${lit ? col : "rgba(148,163,184,0.42)"}" />
          <text x="${pos.lx}" y="${pos.ly}" text-anchor="middle" font-size="10.5" fill="${lit ? "#f8fafc" : "rgba(203,213,225,0.55)"}" font-weight="${lit ? 700 : 500}">${escapeHtml(lit ? f.shortTitle : f.code)}</text>
        </g>`;
    }).join("");

    wheelEl.innerHTML = `
      <svg class="astrolabe-svg" viewBox="0 0 240 244" role="img" aria-label="輪迴真相星盤 ${fragCount} / ${TRUTH_FRAGMENTS.length}">
        <circle cx="120" cy="120" r="82" fill="none" stroke="rgba(212,175,55,0.2)" stroke-width="1" />
        <circle cx="120" cy="120" r="56" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="0.9" stroke-dasharray="3 5" />
        ${ringPairs}
        ${leyLines}
        <circle cx="120" cy="120" r="${coreLit ? 20 : 15}" fill="${coreLit ? "rgba(250,204,21,0.18)" : "rgba(15,23,42,0.9)"}" stroke="${coreLit ? "#facc15" : "rgba(148,163,184,0.35)"}" stroke-width="${coreLit ? 2 : 1.2}" />
        <circle cx="120" cy="120" r="${coreLit ? 6 : 3.5}" fill="${coreLit ? "#fef08a" : "rgba(148,163,184,0.45)"}" />
        ${nodesSvg}
      </svg>`;
  }

  const fragListEl = $("astrolabe-fragments-list");
  if (fragListEl) {
    fragListEl.innerHTML = TRUTH_FRAGMENTS.map((f) => {
      const unlocked = frags.includes(f.id);
      if (unlocked) {
        return `
          <div class="fragment-card is-unlocked tone-${escapeHtml(f.tone)}">
            <div class="fragment-card-head">
              <span class="fragment-title inline-svg-wrap">${svgIcon(f.icon || "star", 14, "icon-gold")}<span>${escapeHtml(f.title)}</span></span>
              <span class="fragment-code">${escapeHtml(f.code)}</span>
            </div>
            <div class="fragment-clue">${escapeHtml(f.coreClue)}</div>
            <div class="fragment-testimony">${escapeHtml(f.testimony)}</div>
          </div>`;
      }
      return `
        <div class="fragment-card is-sealed">
          <div class="fragment-card-head">
            <span class="fragment-title inline-svg-wrap">${svgIcon("lock", 13)}<span>${escapeHtml(f.sealedTitle)}</span></span>
            <span class="fragment-code">${escapeHtml(f.code)}</span>
          </div>
          <div class="fragment-sealed-hint">低語：${escapeHtml(f.sealedHint)}</div>
        </div>`;
    }).join("");
  }

  const soulsEl = $("astrolabe-souls-list");
  if (soulsEl) {
    const summaries = getSoulCharacterSummary(m);
    soulsEl.innerHTML = summaries.map((s) => {
      const mem = s.memory || {};
      const met = (Number(mem.encounters) || 0) > 0;
      const tier = Math.max(0, Math.min(3, Number(mem.tier) || 0));
      const pips = [1, 2, 3].map((n) => `<span class="soul-tier-pip ${tier >= n ? "is-lit" : ""}"></span>`).join("");
      const attPills = (Array.isArray(mem.attitudes) ? mem.attitudes : [])
        .map((a) => `<span class="soul-att-pill is-${escapeHtml(a)}">${escapeHtml(SOUL_ATT_LABELS[a] || a)}</span>`)
        .join("");
      const noteText = met
        ? (mem.betrayed && mem.betrayalReason
            ? `前世因果：${mem.betrayalReason}`
            : (mem.lastAction || "曾於旅途交錯，記憶尚在沉澱。"))
        : s.sealedWhisper;
      return `
        <div class="soul-memory-card ${met ? "is-met" : "is-unmet"} tone-${escapeHtml(s.aura || "silver")}">
          <div class="soul-card-head">
            <span class="soul-card-ico">${svgIcon(s.icon || "compass", 16, met ? "icon-gold" : "")}</span>
            <div class="soul-card-meta">
              <div class="soul-card-name-row">
                <span class="soul-card-name">${escapeHtml(s.name)}</span>
                <span class="soul-stance-badge is-${escapeHtml(s.stance || "neutral")}">${escapeHtml(s.stanceLabel)}</span>
              </div>
              <div class="soul-tier-row">${pips}<span>記憶第 ${tier} / 3 層</span></div>
            </div>
          </div>
          ${attPills ? `<div class="soul-att-pills">${attPills}</div>` : ""}
          <div class="soul-card-note">${escapeHtml(noteText)}</div>
        </div>`;
    }).join("");
  }
}

function renderArchiveModal() {
  const m = state.meta;
  const unlockedDestinies = m.unlockedDestinies || [];
  const truthFrags = Array.isArray(m.truthFragments) ? m.truthFragments : [];
  $("archive-subtitle").textContent = `前世宿命 ${unlockedDestinies.length} / ${DESTINIES.length} · 跨世印記 ${m.imprints.length} / ${IMPRINTS.length} · 真相碎片 ${truthFrags.length} / ${TRUTH_FRAGMENTS.length}`;

  document.querySelectorAll("[data-archive-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-archive-tab") === state.archiveTab);
  });
  $("destinies-pane").classList.toggle("hidden", state.archiveTab !== "destinies");
  $("imprints-pane").classList.toggle("hidden", state.archiveTab !== "imprints");
  const astroPane = $("astrolabe-pane");
  if (astroPane) astroPane.classList.toggle("hidden", state.archiveTab !== "astrolabe");
  $("history-pane").classList.toggle("hidden", state.archiveTab !== "history");
  if (state.archiveTab === "astrolabe") {
    renderAstrolabePane();
  }

  // 分頁一：前世宿命轉生
  const dGrid = $("destinies-grid");
  if (dGrid) {
    dGrid.innerHTML = "";
    const isBlankActive = !m.selectedDestinyId || !unlockedDestinies.includes(m.selectedDestinyId);

    const blankCard = document.createElement("div");
    blankCard.className = `destiny-card is-unlocked is-full-span ${isBlankActive ? "is-selected" : ""}`;
    blankCard.setAttribute("data-destiny-card", "blank");
    blankCard.innerHTML = `
      <div class="destiny-head">
        <span class="origin-icon">${svgIcon("spark", 18, "icon-gold")}</span>
        <div>
          <div class="destiny-name">${escapeHtml(MORTAL_BLANK_ORIGIN.name)}（預設白紙）</div>
          <div class="dim-text">${escapeHtml(MORTAL_BLANK_ORIGIN.summary)}</div>
        </div>
      </div>
      <div class="destiny-balance">
        <span class="destiny-pro">優勢：${escapeHtml(MORTAL_BLANK_ORIGIN.proText)}</span>
        <span class="origin-stats">
          <span class="mini-pill">20 / 82 歲</span>
          <span class="mini-pill">意識 75</span>
          <span class="mini-pill">權能 42</span>
          <span class="mini-pill">業力 0</span>
          <span class="mini-pill">殺機 10</span>
        </span>
      </div>`;
    const blankBtn = document.createElement("button");
    blankBtn.type = "button";
    blankBtn.className = `btn btn-sm ${isBlankActive ? "btn-astral" : "btn-secondary"}`;
    blankBtn.setAttribute("data-destiny-btn", "blank");
    blankBtn.textContent = isBlankActive ? "當前預設開局" : "切換回普通人（白紙）開局";
    blankBtn.addEventListener("click", () => {
      state.meta.selectedDestinyId = "";
      syncDestinySelectionUI();
      showToast("已切換回普通人（白紙）開局");
      setTimeout(() => persistAll(false), 0);
    });
    blankCard.appendChild(blankBtn);
    dGrid.appendChild(blankCard);

    DESTINIES.forEach((d) => {
      const unlocked = unlockedDestinies.includes(d.id);
      const selected = unlocked && m.selectedDestinyId === d.id;
      const card = document.createElement("div");
      card.className = `destiny-card ${unlocked ? "is-unlocked" : "is-locked"} ${selected ? "is-selected" : ""}`;
      card.setAttribute("data-destiny-card", d.id);
      if (unlocked) {
        card.innerHTML = `
          <div class="destiny-head">
            <span class="origin-icon">${getOriginIcon(d.id, 18)}</span>
            <div>
              <div class="destiny-name">${escapeHtml(d.name)}</div>
              <div class="origin-eng">${escapeHtml(d.english)}</div>
            </div>
          </div>
          <div class="destiny-balance">
            <span class="destiny-pro">＋ ${escapeHtml(d.proText)}</span>
            <span class="destiny-con">－ ${escapeHtml(d.conText)}</span>
          </div>
          <div class="origin-stats">
            <span class="mini-pill">意識 ${d.stats.consciousness}</span>
            <span class="mini-pill">權能 ${d.stats.power}</span>
            <span class="mini-pill">業力 ${formatKarma(d.stats.karma)}</span>
            <span class="mini-pill">殺機 ${d.stats.threat}</span>
            ${d.tags.map((t) => `<span class="mini-pill is-tag">${escapeHtml(t)}</span>`).join("")}
          </div>`;
        const eqBtn = document.createElement("button");
        eqBtn.type = "button";
        eqBtn.className = `btn btn-sm ${selected ? "btn-primary" : "btn-secondary"}`;
        eqBtn.setAttribute("data-destiny-btn", d.id);
        eqBtn.textContent = selected ? "已選用（點擊取消）" : "攜帶此宿命出發";
        eqBtn.addEventListener("click", () => {
          const isCurrentlySelected = state.meta.selectedDestinyId === d.id;
          state.meta.selectedDestinyId = isCurrentlySelected ? "" : d.id;
          syncDestinySelectionUI();
          showToast(isCurrentlySelected ? "已切換回普通人（白紙）開局" : `已選擇攜帶「${d.name}」轉生`);
          setTimeout(() => persistAll(false), 0);
        });
        card.appendChild(eqBtn);
      } else {
        card.innerHTML = `
          <div class="destiny-head">
            <span class="origin-icon">${svgIcon("lock", 16)}</span>
            <div>
              <div class="destiny-name">？？？</div>
              <div class="origin-eng">SEALED DESTINY</div>
            </div>
          </div>
          <div class="imprint-desc">低語：${escapeHtml(d.unlockHint)}</div>`;
      }
      dGrid.appendChild(card);
    });
  }

  // 分頁二：已發掘隱藏遺物共鳴（未發掘絕不劇透配方）與 12 跨世印記
  const synBox = $("archive-synergies-box");
  if (synBox) {
    const discoveredIds = Array.isArray(m.discoveredSynergies) ? m.discoveredSynergies : [];
    const discoveredList = discoveredIds.map((id) => RELIC_SYNERGIES_BY_ID[id]).filter(Boolean);
    if (discoveredList.length === 0) {
      synBox.classList.add("hidden");
      synBox.innerHTML = "";
    } else {
      synBox.classList.remove("hidden");
      synBox.innerHTML = `
        <div class="archive-synergies-head inline-svg-wrap">${svgIcon("star", 13, "icon-gold")}<span>已發掘隱藏遺物共鳴 ${discoveredList.length} / ${RELIC_SYNERGIES.length}</span></div>
        <div class="archive-synergies-list">
          ${discoveredList
            .map(
              (syn) => `
                <div class="archive-syn-card">
                  <div class="archive-syn-name inline-svg-wrap">${svgIcon(syn.icon || "star", 12, "icon-gold")}<span>${escapeHtml(syn.name)}</span></div>
                  <div class="archive-syn-desc">${escapeHtml(syn.tags.join(" ＋ "))} · ${escapeHtml(syn.epithet)}</div>
                </div>`
            )
            .join("")}
        </div>`;
    }
  }
  $("imprints-grid").innerHTML = IMPRINTS.map((imp) => {
    const active = m.imprints.includes(imp.id);
    return `
      <div class="imprint-tile ${active ? "is-active" : ""}">
        <div class="imprint-title inline-svg-wrap">${active ? getImprintIcon(imp.id, 14, "icon-gold") : svgIcon("lock", 13)}<span>${escapeHtml(imp.name)}</span></div>
        <div class="imprint-desc">${active ? escapeHtml(imp.effectHint) : `封印中：${escapeHtml(imp.summary)}`}</div>
      </div>
    `;
  }).join("");

  // 分頁三：歷代輪迴紀錄（合併舊 archive 與新版 pastLivesArchive，支援展開覆盤前世關鍵選項與轉折）
  const echoesBox = $("archive-echoes-box");
  if (echoesBox) {
    const echoes = Array.isArray(m.pastEchoes) ? m.pastEchoes : [];
    const slays = Array.isArray(m.selfSlayRecords) ? m.selfSlayRecords : [];
    const clues = Array.isArray(m.truthClues) ? m.truthClues : [];
    if (echoes.length === 0 && slays.length === 0 && clues.length === 0) {
      echoesBox.classList.add("hidden");
      echoesBox.innerHTML = "";
    } else {
      echoesBox.classList.remove("hidden");
      const echoesHtml = echoes.map((ec) => {
        const hi = ec.highestStatKey === "karma" && ec.highestStatValue > 0
          ? `+${ec.highestStatValue}`
          : ec.highestStatValue;
        return `<div class="archive-echo-item">第 ${ec.runNumber} 世 · <strong>${escapeHtml(ec.archetype)}</strong>（${ec.finalAge} 歲 · 最高${escapeHtml(ec.highestStatLabel)} ${hi}）<br /><span class="dim-text">${escapeHtml(ec.deathPhrase)}</span></div>`;
      }).join("");
      const slayHtml = slays.length > 0
        ? `<div class="tags-bar">${slays.slice(0, 3).map((s) => `<span class="archive-slay-pill">${svgIcon("mirror", 11, "icon-gold")}<span>弒我破局 · 第 ${s.runNumber} 世斬碎「${escapeHtml(s.targetArchetype)}」</span></span>`).join("")}</div>`
        : "";
      const clueHtml = clues.length > 0
        ? `<div class="dim-text" style="font-size:11px;line-height:1.5;">輪迴真相線索（${clues.length}）：${escapeHtml(clues[clues.length - 1])}</div>`
        : "";
      echoesBox.innerHTML = `
        <div class="archive-echoes-head">
          <span class="inline-svg-wrap">${svgIcon("mirror", 13, "icon-gold")}<span>已銘刻前世殘影（${echoes.length} / 3）</span></span>
          ${slays.length > 0 ? `<span class="dim-text">弒我破局 ×${slays.length}</span>` : ""}
        </div>
        ${echoesHtml ? `<div class="archive-echoes-list">${echoesHtml}</div>` : ""}
        ${slayHtml}
        ${clueHtml}`;
    }
  }

  const mergedMap = new Map();
  (Array.isArray(m.archive) ? m.archive : []).forEach((rec) => {
    if (rec && typeof rec === "object") {
      const k = rec.runNumber ?? `a_${rec.endedAt || mergedMap.size}`;
      mergedMap.set(k, rec);
    }
  });
  (Array.isArray(m.pastLivesArchive) ? m.pastLivesArchive : []).forEach((rec) => {
    if (rec && typeof rec === "object") {
      const k = rec.runNumber ?? `p_${rec.endedAt || mergedMap.size}`;
      mergedMap.set(k, rec);
    }
  });
  const arch = [...mergedMap.values()].sort(
    (a, b) => (Number(b.runNumber) || 0) - (Number(a.runNumber) || 0)
  );
  if (arch.length === 0) {
    $("archive-list").innerHTML = `<div class="empty-state">尚未有完成嘅輪迴紀錄。</div>`;
  } else {
    $("archive-list").innerHTML = arch
      .map((rec) => {
        const endIco = rec.endingId ? getEndingIcon(rec.endingId, 14, "icon-gold") : svgIcon("spark", 14, "icon-gold");
        const ageTxt = rec.isImmortal
          ? `${rec.finalAge} 歲 (${svgIcon("infinity", 12, "icon-infinity")})`
          : `${rec.finalAge} 歲`;
        const timeline = Array.isArray(rec.timeline) ? rec.timeline : [];
        const tps = Array.isArray(rec.turningPoints) ? rec.turningPoints : [];
        const snap = rec.finalSnapshot || null;

        let replayHtml = "";
        if (rec.causeSummary || tps.length > 0 || timeline.length > 0) {
          const snapHtml = snap
            ? `<div class="dim-text">終局：意識 ${snap.consciousness} · 權能 ${snap.power} · 業力 ${formatKarma(snap.karma)} · 殺機 ${snap.threat}</div>`
            : "";
          const tpHtml = tps.length > 0
            ? `<div class="replay-choices">${tps.map((tp) => `<span class="replay-choice-chip">第 ${tp.step} 段《${escapeHtml(tp.title)}》${escapeHtml(tp.reason || "")}</span>`).join("")}</div>`
            : "";
          const tlHtml = timeline
            .map((e) => {
              const ch = Array.isArray(e.choices) && e.choices.length > 0
                ? `<div class="replay-choices">${e.choices.map((c) => `<span class="replay-choice-chip">${escapeHtml(c)}</span>`).join("")}</div>`
                : "";
              const dlt = renderCompactDeltasHtml(e);
              return `
                <div class="ending-replay-item ${e.isTurningPoint ? "is-turning" : ""}">
                  <div class="replay-head">
                    <span class="inline-svg-wrap">${e.isTurningPoint ? svgIcon("star", 11, "icon-gold") : ""}<span class="log-origin-pill">第 ${e.step} 段</span>${escapeHtml(e.title)}</span>
                    <span class="dim-text">${e.age} 歲</span>
                  </div>
                  ${ch}
                  ${dlt ? `<div class="replay-deltas">${dlt}</div>` : ""}
                </div>`;
            })
            .join("");

          replayHtml = `
            <details class="archive-replay-details">
              <summary class="archive-replay-summary">展開覆盤前世決定（${timeline.length} 段）</summary>
              <div class="archive-replay-body">
                ${rec.causeSummary ? `<div class="archive-cause">${escapeHtml(rec.causeSummary)}</div>` : ""}
                ${snapHtml}
                ${tpHtml}
                ${tlHtml}
              </div>
            </details>`;
        }

        return `
        <div class="archive-card">
          <div class="archive-card-head">
            <span class="inline-svg-wrap"><span>第 ${rec.runNumber} 世 ·</span>${endIco}<span>${escapeHtml(rec.endingTitle)}</span></span>
            <span class="dim-text">${ageTxt}</span>
          </div>
          <div class="archive-card-sub">身分：${escapeHtml(rec.originName)} · ${rec.steps} 段路程 · 連鎖 ${rec.causalCount || 0}</div>
          ${Array.isArray(rec.tags) && rec.tags.length ? `<div class="tags-bar" style="margin-top:6px;">${rec.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
          ${replayHtml}
        </div>
      `;
      })
      .join("");
  }
}

// ---------- 事件綁定 ----------
function bindEvents() {
  $("btn-audio").addEventListener("click", () => {
    audio.toggleMute();
    syncAudioButtons();
    syncBgmMood();
    if (!audio.isMuted()) audio.playChoice();
  });
  $("btn-modal-audio").addEventListener("click", () => {
    audio.toggleMute();
    syncAudioButtons();
    syncBgmMood();
    if (!audio.isMuted()) audio.playChoice();
  });

  const bgmSlider = $("slider-bgm-vol");
  if (bgmSlider) {
    bgmSlider.addEventListener("input", () => {
      const pct = Math.max(0, Math.min(100, Number(bgmSlider.value) || 0));
      audio.setBgmVolume(pct / 100);
      if (!audio.isMuted() && pct > 0) {
        audio.unlock();
        syncBgmMood();
      }
      syncAudioButtons();
    });
  }

  const sfxSlider = $("slider-sfx-vol");
  if (sfxSlider) {
    sfxSlider.addEventListener("input", () => {
      const pct = Math.max(0, Math.min(100, Number(sfxSlider.value) || 0));
      audio.setSfxVolume(pct / 100);
      syncAudioButtons();
    });
    sfxSlider.addEventListener("change", () => {
      if (!audio.isMuted() && audio.getSfxVolume() > 0) {
        audio.unlock();
        audio.playHover();
      }
    });
  }

  const reducedToggle = $("toggle-reduced-motion");
  if (reducedToggle) {
    reducedToggle.addEventListener("change", () => {
      setReducedMotion(reducedToggle.checked, { persist: true });
      showToast(reducedToggle.checked ? "已開啟「減少動態效果」" : "已恢復完整動態效果");
    });
  }

  bindCardSwipePhysics();

  $("btn-start-journey").addEventListener("click", () => {
    launchJourney();
  });

  const destInd = $("home-destiny-indicator");
  if (destInd) {
    destInd.addEventListener("click", () => {
      audio.playChoice();
      state.archiveTab = "destinies";
      openModal("modal-archive");
    });
  }

  document.querySelectorAll("[data-info-key]").forEach((el) => {
    const key = el.getAttribute("data-info-key");
    if (!key) return;
    bindInfoTrigger(el, () => getInfoHelpPayload(key));
  });

  document.addEventListener("click", (e) => {
    const pop = $("info-popover");
    if (!pop || pop.classList.contains("hidden")) return;
    if (pop.contains(e.target)) return;
    if (state.activeInfoAnchor && state.activeInfoAnchor.contains(e.target)) return;
    hideInfoPopover();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideInfoPopover();
  });

  window.addEventListener("scroll", () => hideInfoPopover(), { passive: true });
  window.addEventListener("resize", () => hideInfoPopover(), { passive: true });

  $("btn-resume-run").addEventListener("click", () => {
    audio.unlock();
    showView("play");
    renderPlay({ playEntitySound: true });
  });

  $("btn-next-step").addEventListener("click", handleNextStep);
  $("btn-new-life").addEventListener("click", () => {
    audio.playCardFlip();
    renderHome();
    showView("home");
  });

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playChoice();
      openModal(btn.getAttribute("data-open-modal"));
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });

  document.querySelectorAll(".modal-overlay").forEach((ov) => {
    ov.addEventListener("click", (e) => {
      if (e.target === ov) ov.classList.add("hidden");
    });
  });

  document.querySelectorAll("[data-archive-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.archiveTab = btn.getAttribute("data-archive-tab") || "destinies";
      renderArchiveModal();
    });
  });

  $("btn-save-nickname").addEventListener("click", () => {
    const val = $("input-nickname").value.trim().slice(0, 18) || "無名意識";
    state.meta.nickname = val;
    persistAll(true);
    renderHome();
    showToast(`已更新暱稱「${val}」`);
  });

  $("btn-copy-code").addEventListener("click", async () => {
    const ok = await copyTextCompat(state.saveCode);
    showToast(ok ? `已複製存檔碼 ${state.saveCode}` : "請手動長按複製存檔碼");
  });

  $("btn-cloud-upload").addEventListener("click", async () => {
    await doCloudUpload(true, true);
  });

  $("btn-new-code").addEventListener("click", async () => {
    setCloudModalMsg("正在建立全新存檔碼（原本雲端資料唔會被刪除）…");
    const alloc = await allocateUniqueSaveCode();
    if (state.travelTimer) clearTimeout(state.travelTimer);
    if (state.travelFadeTimer) clearTimeout(state.travelFadeTimer);
    if (state.ambushTimer) clearTimeout(state.ambushTimer);
    if (state.fateBurnTimer) clearTimeout(state.fateBurnTimer);
    if (state.fateRevealTimer) clearTimeout(state.fateRevealTimer);
    state.traveling = false;
    state.burningFate = false;
    resetCardSwipeVisuals({ immediate: true });
    hideInfoPopover();
    clearRelicFeedback();
    clearSynergyBanners();
    document.body.classList.remove("is-traveling", "is-ambush-hit", "is-impact-shake");
    const ambOv = $("ambush-fx-overlay");
    if (ambOv) ambOv.classList.add("hidden");
    const burnOv = $("fate-burn-fx-overlay");
    if (burnOv) burnOv.classList.add("hidden");
    const cardElReset = $("event-card");
    if (cardElReset) cardElReset.classList.remove("is-burning-tear", "is-insight-active");
    particles.setTraveling(false);
    state.saveCode = alloc.saveCode;
    state.meta = createDefaultMeta();
    state.run = createIdleRun();
    try {
      window.localStorage.removeItem(getTutorialLocalKey(state.saveCode));
      window.localStorage.removeItem(TUTORIAL_LOCAL_KEY);
    } catch {
      // ignore storage errors
    }
    saveLocal(state.saveCode, state.run, state.meta);
    renderSettingsModal();
    renderHome();
    showView("home");
    setCloudModalMsg(`已切換為全新存檔碼 ${state.saveCode}！`, "ok");
  });

  $("btn-cloud-load").addEventListener("click", async () => {
    const raw = $("input-load-code").value;
    const code = normalizeSaveCode(raw);
    if (!code) {
      setCloudModalMsg("存檔碼格式唔啱（例：FATE-7K9M2X，不含 0/1/I/O）。", "err");
      return;
    }
    setCloudModalMsg(`正在從雲端讀取 ${code}…`);
    const res = await downloadCloudSave(code);
    if (!res.ok) {
      if (res.reason === "not_found") setCloudModalMsg("搵唔到呢個存檔碼嘅雲端紀錄。", "err");
      else if (res.reason === "offline") setCloudModalMsg("無法連線雲端，請稍後再試。", "err");
      else setCloudModalMsg("讀取失敗，請確認存檔碼。", "err");
      return;
    }
    state.saveCode = res.saveCode;
    state.meta = normalizeMeta(res.meta);
    state.meta.cloudLastSyncedAt = res.updatedAt || Date.now();
    state.run = normalizeRun(res.run);
    evaluateRelicSynergies(state.run, state.meta);
    reconcileDestinies({ notify: false, sync: false });
    saveLocal(state.saveCode, state.run, state.meta);
    $("input-load-code").value = "";
    renderSettingsModal();
    renderHome();
    setSyncStatus("online", "● 雲端已載入");
    if (state.run.active && (state.run.status === "playing" || state.run.status === "awaiting_ending")) {
      showView("play");
      renderPlay({ playEntitySound: true });
    } else {
      showView("home");
    }
    setCloudModalMsg(`已成功載入存檔碼 ${state.saveCode}！`, "ok");
  });

  const replayGuideBtn = $("btn-replay-tutorial-guide");
  if (replayGuideBtn) {
    replayGuideBtn.addEventListener("click", () => {
      audio.unlock();
      closeModal("modal-guide");
      playInteractiveTutorial({ previewOnly: true });
    });
  }

  const replaySettingsBtn = $("btn-replay-tutorial-settings");
  if (replaySettingsBtn) {
    replaySettingsBtn.addEventListener("click", () => {
      audio.unlock();
      closeModal("modal-settings");
      playInteractiveTutorial({ previewOnly: true });
    });
  }

  $("btn-abandon-run").addEventListener("click", () => {
    if (state.travelTimer) clearTimeout(state.travelTimer);
    if (state.travelFadeTimer) clearTimeout(state.travelFadeTimer);
    if (state.ambushTimer) clearTimeout(state.ambushTimer);
    if (state.fateBurnTimer) clearTimeout(state.fateBurnTimer);
    if (state.fateRevealTimer) clearTimeout(state.fateRevealTimer);
    state.traveling = false;
    state.burningFate = false;
    resetCardSwipeVisuals({ immediate: true });
    hideInfoPopover();
    clearRelicFeedback();
    clearSynergyBanners();
    renderEntityStage(null);
    document.body.classList.remove("is-traveling", "is-ambush-hit", "is-impact-shake");
    const ambOv = $("ambush-fx-overlay");
    if (ambOv) ambOv.classList.add("hidden");
    const burnOv = $("fate-burn-fx-overlay");
    if (burnOv) burnOv.classList.add("hidden");
    const cardElReset = $("event-card");
    if (cardElReset) cardElReset.classList.remove("is-burning-tear", "is-insight-active");
    particles.setTraveling(false);
    // 放棄今世時亦記低本世已抽卡片，避免下一世開局立刻撞回同一張卡
    if (state.run && Array.isArray(state.run.seenCards) && state.run.seenCards.length > 0) {
      state.meta.lastRunCards = [...new Set(state.run.seenCards)];
    }
    state.run = createIdleRun();
    persistAll(false);
    closeModal("modal-settings");
    renderHome();
    showView("home");
    showToast("已放棄今世進度，永久印記、前世宿命與稱號全部保留。");
  });

  document.querySelectorAll("[data-lb-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbSort = btn.getAttribute("data-lb-sort");
      document.querySelectorAll("[data-lb-sort]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderLeaderboardRows();
    });
  });

  $("btn-lb-refresh").addEventListener("click", () => refreshLeaderboard());

  const peekBtn = $("btn-fate-peek");
  if (peekBtn) {
    peekBtn.addEventListener("click", () => {
      audio.unlock();
      const res = peekFateFlip(state.run);
      if (!res.ok) return;
      audio.playFatePeek();
      showToast(`預知之眼睇穿第 ${ROMAN[res.peekedIndex] || res.peekedIndex + 1} 張牌：${FATE_TIER_LABELS[res.tier] || "未知"}`);
      persistAll(false);
      renderFateFlipPanel();
    });
  }

  const rerollBtn = $("btn-fate-reroll");
  if (rerollBtn) {
    rerollBtn.addEventListener("click", () => {
      audio.unlock();
      const res = rerollFateFlip(state.run);
      if (!res.ok) return;
      if (state.fateRevealTimer) clearTimeout(state.fateRevealTimer);
      audio.playFateFlip();
      showToast("命運賭徒發動：三張命運牌已重新洗牌！");
      persistAll(false);
      renderFateFlipPanel();
    });
  }

  const confirmBtn = $("btn-fate-confirm");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      audio.unlock();
      if (state.fateRevealTimer) clearTimeout(state.fateRevealTimer);
      const res = confirmFateFlip(state.run, state.meta, CARDS_BY_ID);
      if (res.kind === "error") {
        showToast("命運牌狀態異常，已重新同步。");
        renderPlay();
        return;
      }
      applyChoiceResolution(res);
    });
  }

  // ---------- 逆命燃燒互動綁定 ----------
  const fateBurnBtn = $("btn-fate-burn");
  if (fateBurnBtn) {
    fateBurnBtn.addEventListener("click", () => {
      if (state.traveling || state.burningFate) return;
      audio.unlock();
      openFateBurnModal();
    });
  }

  const burnTearBtn = $("btn-burn-tear");
  if (burnTearBtn) {
    burnTearBtn.addEventListener("click", () => {
      if (state.traveling || state.burningFate) return;
      const status = getFateBurnStatus(state.run);
      if (!status.canTearCard) {
        showToast(status.tearBlockReason || "目前無法焚牌改命");
        return;
      }
      audio.unlock();
      closeModal("modal-fate-burn");
      state.burningFate = true;
      resetCardSwipeVisuals({ immediate: true });
      clearChoicePreviewDots();
      audio.playFateBurn();
      triggerImpactJuice("heavy_hit", { skipShake: false });

      const cardEl = $("event-card");
      const fxOv = $("fate-burn-fx-overlay");
      const fxSub = $("fate-burn-fx-sub");
      const prevCard = CARDS_BY_ID[state.run.currentCardId];
      if (fxSub) {
        fxSub.textContent = `燃燒 8 點意識與 5 年壽元，焚毀《${(prevCard && prevCard.title) || "此局"}》……`;
      }
      if (cardEl) cardEl.classList.add("is-burning-tear");
      if (fxOv) {
        fxOv.classList.add("hidden");
        void fxOv.offsetWidth;
        fxOv.classList.remove("hidden");
      }

      if (state.fateBurnTimer) clearTimeout(state.fateBurnTimer);
      state.fateBurnTimer = setTimeout(() => {
        const res = executeFateBurnTear(state.run, state.meta, CARDS_ALL, CARDS_BY_ID);
        if (cardEl) cardEl.classList.remove("is-burning-tear");
        if (fxOv) fxOv.classList.add("hidden");
        state.burningFate = false;
        if (!res.ok) {
          showToast(res.reason || "焚牌改命失敗");
          renderPlay();
          return;
        }
        state.nodeDepth = 1;
        persistAll(false);
        renderPlay({ playEntitySound: true });
        showToast(`已焚毀《${res.burnedCardTitle}》（意識 ${res.mindDelta} · 壽元 +5 年 · 剩餘 ${res.chargesLeft} 次）`);
      }, isReducedMotion() ? 220 : 620);
    });
  }

  const burnInsightBtn = $("btn-burn-insight");
  if (burnInsightBtn) {
    burnInsightBtn.addEventListener("click", () => {
      if (state.traveling || state.burningFate) return;
      const status = getFateBurnStatus(state.run);
      if (!status.canPeekCard) {
        showToast(status.peekBlockReason || "目前無法窺視天機");
        return;
      }
      audio.unlock();
      closeModal("modal-fate-burn");
      const res = executeFateBurnInsight(state.run);
      if (!res.ok) {
        showToast(res.reason || "窺視天機失敗");
        return;
      }
      audio.playFateInsight();
      persistAll(false);
      renderPlay();
      if (Array.isArray(res.relicEvents) && res.relicEvents.length > 0) {
        triggerRelicFeedback(res.relicEvents, { playSound: false });
      }
      if (res.eyeFreeUsed) {
        showToast(`預知之眼亮起：本幕首次窺視天機免耗意識！（剩餘 ${res.chargesLeft} 次）`);
      } else {
        showToast(`天機已開（意識 ${res.mindDelta} · 剩餘 ${res.chargesLeft} 次）：懸停選項可窺見升跌方向`);
      }
    });
  }
}

// ---------- 啟動 ----------
function boot() {
  hydrateStaticIcons();
  setReducedMotion(loadReducedMotionPref(), { persist: false });
  particles.init();
  syncAudioButtons();

  const local = loadLocal();
  state.saveCode = local.saveCode || generateSaveCode();
  state.meta = normalizeMeta(local.meta);
  state.run = normalizeRun(local.run);
  if (state.run && state.run.active) {
    evaluateRelicSynergies(state.run, state.meta);
  }
  const retro = reconcileDestinies({ notify: false, sync: false });
  saveLocal(state.saveCode, state.run, state.meta);

  bindEvents();
  renderHome();

  if (state.run.active && (state.run.status === "playing" || state.run.status === "awaiting_ending") && state.run.currentCardId) {
    showView("play");
    renderPlay({ playEntitySound: false });
  } else {
    showView("home");
  }
  syncBgmMood();

  if (retro.length > 0) {
    retro.forEach((d) => enqueueDestinyUnlockRitual(d));
    persistAll(false, { immediate: true });
  } else if (state.meta.totalRuns > 0 || state.run.active) {
    setSyncStatus("syncing", "● 連線中");
    setTimeout(() => doCloudUpload(false, false), 450);
  }
}

boot();
