/* ==========================================================================
   《意識之途：無盡命運》 — 主畫面控制器、狀態同步、雲端存檔與音效整合
   ========================================================================== */

import {
  ORIGINS,
  TAG_META,
  IMPRINTS,
  IMPRINTS_BY_ID,
  TITLES,
  TITLES_BY_ID,
  ENDINGS,
  ENDINGS_BY_ID
} from "./data-meta.js?v=20261227";
import { CARDS_ALL, CARDS_BY_ID } from "./cards/index.js?v=20261227";
import {
  allocateUniqueSaveCode,
  copyTextCompat,
  downloadCloudSave,
  fetchLeaderboard,
  generateSaveCode,
  loadCachedLeaderboard,
  loadLocal,
  normalizeSaveCode,
  saveLocal,
  syncLeaderboard,
  uploadCloudSave
} from "./cloud.js?v=20261227";
import { audio } from "./audio.js?v=20261227";
import { ParticleField } from "./particles.js?v=20261227";
import {
  advanceAfterOutcome,
  chooseOption,
  createDefaultMeta,
  createIdleRun,
  determineVisualTheme,
  normalizeMeta,
  normalizeRun,
  resolveCardView,
  startNewRun
} from "./engine.js?v=20261227";

const $ = (id) => document.getElementById(id);

const state = {
  saveCode: "",
  meta: createDefaultMeta(),
  run: createIdleRun(),
  titleTab: "全部",
  lbSort: "endings",
  lbList: [],
  syncTimer: null,
  syncBusy: false,
  nodeDepth: 1,
  lastAddedImprints: [],
  lastUnlockedTitles: []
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

function showToast(text, duration = 2400) {
  const wrap = $("toast-container");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  wrap.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, duration);
}

function showTitleUnlockBanner(titleObj) {
  if (!titleObj) return;
  const wrap = $("title-banner-container");
  if (!wrap) return;
  audio.playTitleUnlock();

  const el = document.createElement("div");
  el.className = "title-banner";

  const left = document.createElement("div");
  left.className = "title-banner-left";
  left.innerHTML = `<span class="title-banner-icon">${escapeHtml(titleObj.icon)}</span>
    <div>
      <div class="title-banner-kicker">解鎖永久稱號！</div>
      <div class="title-banner-name">${escapeHtml(titleObj.name)}</div>
    </div>`;

  const eqBtn = document.createElement("button");
  eqBtn.type = "button";
  eqBtn.className = "btn btn-sm btn-primary";
  eqBtn.textContent = "裝備";
  eqBtn.addEventListener("click", () => {
    state.meta.equippedTitleId = titleObj.id;
    persistAll(true);
    renderHome();
    renderTitlesModal();
    showToast(`已裝備稱號「${titleObj.name}」`);
    el.remove();
  });

  el.append(left, eqBtn);
  wrap.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 4800);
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
    topBtn.textContent = muted ? "🔇" : "🔊";
    topBtn.title = muted ? "開啟音效" : "靜音";
  }
  if (modBtn) {
    modBtn.textContent = muted ? "🔇 音效：靜音" : "🔊 音效：開啟";
  }
}

function applyTheme() {
  const theme = determineVisualTheme(state.run);
  document.body.setAttribute("data-theme", theme);
  particles.setTheme(theme);

  const eraPill = $("era-pill");
  if (eraPill) {
    if (state.run.active && state.run.isImmortal) {
      eraPill.textContent = "∞ 永生紀元";
    } else if (theme === "danger") {
      eraPill.textContent = "⚠ 殺機警戒";
    } else if (theme === "demon") {
      eraPill.textContent = "血契深淵";
    } else {
      eraPill.textContent = "凡人紀元";
    }
  }
}

// ---------- 持久化與雲端同步 ----------
function persistAll(includeLeaderboard = false) {
  saveLocal(state.saveCode, state.run, state.meta);
  if (state.syncTimer) clearTimeout(state.syncTimer);
  setSyncStatus("syncing", "● 同步中");
  state.syncTimer = setTimeout(() => {
    doCloudUpload(false, includeLeaderboard);
  }, 900);
}

async function doCloudUpload(showMessage = false, includeLeaderboard = false) {
  if (!state.saveCode || state.syncBusy) return false;
  state.syncBusy = true;
  setSyncStatus("syncing", "● 同步中");
  if (showMessage) setCloudModalMsg("正在同步至 Firebase 雲端…");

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
    state.syncBusy = false;
    return true;
  }

  setSyncStatus("error", "● 離線備援");
  if (showMessage) setCloudModalMsg("無法連線雲端，進度已安全保留於本機瀏覽器。", "err");
  state.syncBusy = false;
  return false;
}

// ---------- 畫面切換 ----------
function showView(viewName) {
  ["view-home", "view-play", "view-ending"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== `view-${viewName}`);
  });
  applyTheme();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 渲染首頁 ----------
function renderHome() {
  const m = state.meta;
  const eqTitle = m.equippedTitleId && TITLES_BY_ID[m.equippedTitleId] ? TITLES_BY_ID[m.equippedTitleId].name : "未裝備";
  $("home-equipped-title").textContent = eqTitle;
  $("home-nickname").textContent = m.nickname || "無名意識";
  $("home-save-code").textContent = state.saveCode;

  $("sum-runs").textContent = String(m.totalRuns || 0);
  $("sum-endings").textContent = `${m.unlockedEndings.length} / ${ENDINGS.length}`;
  $("sum-titles").textContent = `${m.unlockedTitles.length} / ${TITLES.length}`;
  $("sum-imprints").textContent = `${m.imprints.length} / ${IMPRINTS.length}`;
  $("sum-max-age").textContent = m.maxAgeReached > 0 ? `${m.maxAgeReached} 歲` : "—";

  const resumeCard = $("resume-card");
  if (state.run && state.run.active && state.run.status === "playing") {
    resumeCard.classList.remove("hidden");
    const eraTxt = state.run.isImmortal ? "∞ 永生" : `${state.run.age}/${state.run.maxAge} 歲`;
    $("resume-desc").textContent = `${state.run.originName} · 第 ${state.run.step} 段路程 · ${eraTxt}`;
  } else {
    resumeCard.classList.add("hidden");
  }

  const grid = $("origins-grid");
  grid.innerHTML = "";
  ORIGINS.forEach((origin) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "origin-card";
    btn.innerHTML = `
      <div class="origin-head">
        <span class="origin-icon">${origin.icon}</span>
        <div>
          <div class="origin-name">${escapeHtml(origin.name)}</div>
          <div class="origin-eng">${escapeHtml(origin.english)}</div>
        </div>
      </div>
      <div class="origin-summary">${escapeHtml(origin.summary)}</div>
      <div class="origin-flavor">${escapeHtml(origin.flavor)}</div>
      <div class="origin-stats">
        <span class="mini-pill">意識 ${origin.stats.consciousness}</span>
        <span class="mini-pill">權能 ${origin.stats.power}</span>
        <span class="mini-pill">業力 ${origin.stats.karma >= 0 ? "+" : ""}${origin.stats.karma}</span>
        <span class="mini-pill">殺機 ${origin.stats.threat}</span>
        ${origin.tags.map((t) => `<span class="mini-pill is-tag">${escapeHtml(t)}</span>`).join("")}
      </div>
    `;
    btn.addEventListener("click", () => {
      audio.unlock();
      audio.playCardFlip();
      beginRun(origin.id);
    });
    grid.appendChild(btn);
  });
}

function beginRun(originId) {
  state.lastAddedImprints = [];
  state.lastUnlockedTitles = [];
  state.nodeDepth = 1;
  state.run = startNewRun(originId, state.meta, CARDS_ALL, CARDS_BY_ID);
  persistAll(false);
  renderPlay();
  showView("play");
}

// ---------- 渲染遊玩畫面 ----------
function renderPlay() {
  const r = state.run;
  if (!r || !r.active) {
    renderHome();
    showView("home");
    return;
  }

  applyTheme();

  const originObj = ORIGINS.find((o) => o.id === r.originId);
  $("hud-origin-icon").textContent = originObj ? originObj.icon : "✨";
  $("hud-origin-name").textContent = r.originName || "旅人";
  $("hud-step").textContent = `第 ${r.step} 段路程`;

  const causalBadge = $("hud-causal-badge");
  if (r.causalCardsTriggered > 0) {
    causalBadge.classList.remove("hidden");
    causalBadge.textContent = `⛓️ 連鎖 ${r.causalCardsTriggered}`;
  } else {
    causalBadge.classList.add("hidden");
  }

  // 壽元
  if (r.isImmortal) {
    $("stat-age-text").textContent = `${r.age} 歲 / ∞`;
    $("stat-age-fill").style.width = "100%";
  } else {
    $("stat-age-text").textContent = `${r.age} / ${r.maxAge}`;
    const pct = Math.max(0, Math.min(100, (r.age / Math.max(1, r.maxAge)) * 100));
    $("stat-age-fill").style.width = `${pct.toFixed(1)}%`;
  }

  // 意識
  $("stat-mind-text").textContent = String(r.stats.consciousness);
  $("stat-mind-fill").style.width = `${r.stats.consciousness}%`;

  // 權能
  $("stat-power-text").textContent = String(r.stats.power);
  $("stat-power-fill").style.width = `${r.stats.power}%`;

  // 業力 (-100 ~ +100)
  $("stat-karma-text").textContent = `${r.stats.karma >= 0 ? "+" : ""}${r.stats.karma}`;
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

  // 殺機
  $("stat-threat-text").textContent = String(r.stats.threat);
  $("stat-threat-fill").style.width = `${r.stats.threat}%`;
  $("stat-threat-box").classList.toggle("is-alert", r.stats.threat >= 75);

  // 標籤與前世印記條
  const tagsBar = $("active-tags-bar");
  tagsBar.innerHTML = "";
  r.tags.forEach((tag) => {
    const chip = document.createElement("span");
    const info = TAG_META[tag];
    chip.className = `tag-chip tone-${info ? info.tone : "neutral"}`;
    chip.textContent = tag;
    if (info && info.desc) chip.title = info.desc;
    tagsBar.appendChild(chip);
  });
  state.meta.imprints.forEach((impId) => {
    const imp = IMPRINTS_BY_ID[impId];
    if (!imp) return;
    const chip = document.createElement("span");
    chip.className = "tag-chip is-imprint";
    chip.textContent = `${imp.icon} ${imp.name}`;
    chip.title = imp.effectHint;
    tagsBar.appendChild(chip);
  });

  // 當前事件卡
  const rawCard = CARDS_BY_ID[r.currentCardId];
  const cardView = resolveCardView(rawCard, r, state.meta);
  if (!cardView) return;
  const node = cardView.nodes[r.currentNodeId] || cardView.nodes.start;

  $("card-id-pill").textContent = cardView.id;
  $("card-category").textContent = cardView.category;
  $("card-causal-pill").classList.toggle("hidden", !cardView.isCausal);
  $("card-depth-pill").textContent = r.currentNodeId === "start" ? "第 1 層" : `第 ${state.nodeDepth} 層分支`;
  $("card-icon").textContent = cardView.icon;
  $("card-title").textContent = cardView.title;

  const mutBanner = $("card-mutation-banner");
  if (cardView.mutationNote) {
    mutBanner.classList.remove("hidden");
    mutBanner.textContent = `✦ 跨世因果異變：${cardView.mutationNote}`;
  } else {
    mutBanner.classList.add("hidden");
  }

  $("card-body-text").textContent = node ? node.text : "";

  const choicesEl = $("choices-list");
  const outcomeEl = $("outcome-panel");

  if (r.pendingOutcome) {
    choicesEl.classList.add("hidden");
    outcomeEl.classList.remove("hidden");
    renderOutcomePanel(r.pendingOutcome);
  } else {
    outcomeEl.classList.add("hidden");
    choicesEl.classList.remove("hidden");
    choicesEl.innerHTML = "";
    (node.choices || []).forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `choice-btn tone-${ch.tone || "neutral"}${ch.isUnlockedHidden ? " is-hidden-unlock" : ""}`;
      btn.disabled = Boolean(ch.locked);

      const labelSpan = document.createElement("span");
      labelSpan.textContent = ch.label;
      btn.appendChild(labelSpan);

      if (ch.isUnlockedHidden) {
        const b = document.createElement("span");
        b.className = "choice-badge is-unlock";
        b.textContent = "✨ 隱藏解鎖";
        btn.appendChild(b);
      } else if (ch.next) {
        const b = document.createElement("span");
        b.className = "choice-badge is-branch";
        b.textContent = "▸ 展開分支";
        btn.appendChild(b);
      }

      btn.addEventListener("click", () => handleChoice(ch.id));
      choicesEl.appendChild(btn);
    });
  }

  // 日誌
  const logs = [...(r.log || [])].reverse();
  $("log-count").textContent = String(logs.length);
  const logList = $("journey-log-list");
  logList.innerHTML = logs
    .map(
      (entry) => `
      <div class="log-item">
        <div class="log-item-head">
          <span>${escapeHtml(entry.title)}</span>
          <span class="dim-text">${entry.age} 歲</span>
        </div>
        <div class="log-item-desc">${escapeHtml(entry.summary)}</div>
      </div>`
    )
    .join("");
}

function renderOutcomePanel(po) {
  $("outcome-badge").textContent = po.becameImmortal ? "∞ 踏入永生紀元！" : "命運迴響";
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

  const notesEl = $("outcome-notes");
  notesEl.innerHTML = (po.notes || []).map((n) => `<div>✦ ${escapeHtml(n)}</div>`).join("");
}

function handleChoice(choiceId) {
  audio.unlock();
  const res = chooseOption(state.run, state.meta, choiceId, CARDS_BY_ID);
  if (res.kind === "error") {
    showToast("選項狀態異常，已重新同步。");
    return;
  }

  if (res.kind === "branch") {
    state.nodeDepth += 1;
    audio.playBranch();
    persistAll(false);
    renderPlay();
    return;
  }

  // 播放對應奇幻音效
  if (res.sound === "immortal") audio.playImmortal();
  else if (res.sound === "demon") audio.playDemon();
  else if (res.sound === "death") audio.playDeath();
  else if (state.run.stats.threat >= 80) audio.playDanger();
  else audio.playChoice();

  if (Array.isArray(res.addedImprints) && res.addedImprints.length > 0) {
    state.lastAddedImprints.push(...res.addedImprints);
  }
  if (Array.isArray(res.unlockedTitles) && res.unlockedTitles.length > 0) {
    res.unlockedTitles.forEach((t) => {
      state.lastUnlockedTitles.push(t);
      showTitleUnlockBanner(t);
    });
  }

  if (res.endingId) {
    persistAll(true);
    renderEnding(res.endingId);
    showView("ending");
  } else {
    persistAll(false);
    renderPlay();
  }
}

function handleNextStep() {
  audio.unlock();
  audio.playCardFlip();
  state.nodeDepth = 1;
  advanceAfterOutcome(state.run, state.meta, CARDS_ALL, CARDS_BY_ID);
  persistAll(false);
  renderPlay();
}

// ---------- 渲染結局 ----------
function renderEnding(endingId) {
  const ending = ENDINGS_BY_ID[endingId] || ENDINGS_BY_ID.E01;
  const r = state.run;
  const m = state.meta;

  $("ending-cat-badge").textContent = ending.categoryLabel;
  $("ending-icon").textContent = ending.icon;
  $("ending-title").textContent = ending.title;
  $("ending-epilogue").textContent = ending.epilogue;

  $("ending-stats-grid").innerHTML = `
    <div class="ending-stat-box"><strong>${r.isImmortal ? `${r.age} 歲 (∞)` : `${r.age} 歲`}</strong><span>終局年齡</span></div>
    <div class="ending-stat-box"><strong>${r.step}</strong><span>經歷事件</span></div>
    <div class="ending-stat-box"><strong>${r.causalCardsTriggered || 0}</strong><span>連鎖事件</span></div>
    <div class="ending-stat-box"><strong>${m.totalRuns}</strong><span>累計輪迴</span></div>
  `;

  const unlocks = [];
  state.lastUnlockedTitles.forEach((t) => unlocks.push(`🏅 解鎖稱號：${t.name}`));
  state.lastAddedImprints.forEach((id) => {
    const imp = IMPRINTS_BY_ID[id];
    if (imp) unlocks.push(`${imp.icon} 刻下前世印記：${imp.name}`);
  });
  const uBox = $("ending-unlocks-box");
  if (unlocks.length > 0) {
    uBox.classList.remove("hidden");
    uBox.innerHTML = unlocks.map((u) => `<div>${escapeHtml(u)}</div>`).join("");
  } else {
    uBox.classList.add("hidden");
  }

  const pct = (m.unlockedEndings.length / ENDINGS.length) * 100;
  $("ending-codex-text").textContent = `結局圖鑑進度：${m.unlockedEndings.length} / ${ENDINGS.length}`;
  $("ending-codex-fill").style.width = `${pct.toFixed(1)}%`;
}

// ---------- Modal 控制與渲染 ----------
function openModal(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove("hidden");
  if (id === "modal-settings") renderSettingsModal();
  if (id === "modal-titles") renderTitlesModal();
  if (id === "modal-endings") renderEndingsModal();
  if (id === "modal-leaderboard") refreshLeaderboard();
  if (id === "modal-archive") renderArchiveModal();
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
    card.innerHTML = `
      <div class="title-tile-head">
        <span class="title-tile-name">${t.icon} ${escapeHtml(t.name)}</span>
        <span class="dim-text">${escapeHtml(t.category)}</span>
      </div>
      <div class="title-tile-desc">${unlocked ? escapeHtml(t.desc) : `解鎖條件：${escapeHtml(t.hint)}`}</div>
    `;
    if (unlocked) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${equipped ? "btn-astral" : "btn-secondary"}`;
      btn.style.marginTop = "6px";
      btn.textContent = equipped ? "✓ 裝備中（點擊卸下）" : "裝備稱號";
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
    { key: "killed", label: "俾人殺死" },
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
        <div class="ending-tile-title">${unlocked ? e.icon : "🔒"} ${escapeHtml(e.id)} · ${unlocked ? escapeHtml(e.title) : "未知結局"}</div>
        <div class="ending-tile-desc">${unlocked ? escapeHtml(e.epilogue) : `提示：${escapeHtml(e.hint)}`}</div>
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
      return `
        <div class="lb-row ${isMe ? "is-me" : ""}">
          <div class="lb-rank">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</div>
          <div>
            <div class="lb-name">${escapeHtml(r.nickname)}${isMe ? "（你）" : ""}</div>
            <div class="lb-meta">「${escapeHtml(r.equippedTitleName || "初醒意識")}」 · ${escapeHtml(r.saveCode)}</div>
          </div>
          <div class="lb-score-col">
            <div><strong>${r.unlockedEndingsCount}</strong>/20 結局</div>
            <div>最高 ${r.maxAgeReached} 歲 · ${r.totalRuns} 世</div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderArchiveModal() {
  $("archive-subtitle").textContent = `已覺醒前世印記 ${state.meta.imprints.length} / ${IMPRINTS.length}`;
  $("imprints-grid").innerHTML = IMPRINTS.map((imp) => {
    const active = state.meta.imprints.includes(imp.id);
    return `
      <div class="imprint-tile ${active ? "is-active" : ""}">
        <div class="imprint-title">${active ? imp.icon : "🔒"} ${escapeHtml(imp.name)}</div>
        <div class="imprint-desc">${active ? escapeHtml(imp.effectHint) : `封印中：${escapeHtml(imp.summary)}`}</div>
      </div>
    `;
  }).join("");

  const arch = state.meta.archive || [];
  if (arch.length === 0) {
    $("archive-list").innerHTML = `<div class="empty-state">尚未有完成嘅輪迴紀錄。</div>`;
  } else {
    $("archive-list").innerHTML = arch
      .map(
        (rec) => `
        <div class="archive-card">
          <div class="archive-card-head">
            <span>第 ${rec.runNumber} 世 · ${escapeHtml(rec.endingIcon || "✦")} ${escapeHtml(rec.endingTitle)}</span>
            <span class="dim-text">${rec.isImmortal ? `${rec.finalAge} 歲 (∞)` : `${rec.finalAge} 歲`}</span>
          </div>
          <div class="archive-card-sub">起點：${escapeHtml(rec.originName)} · ${rec.steps} 段路程 · 連鎖 ${rec.causalCount || 0}</div>
          ${Array.isArray(rec.tags) && rec.tags.length ? `<div class="tags-bar" style="margin-top:6px;">${rec.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
        </div>
      `
      )
      .join("");
  }
}

// ---------- 事件綁定 ----------
function bindEvents() {
  $("btn-audio").addEventListener("click", () => {
    audio.toggleMute();
    syncAudioButtons();
    audio.playChoice();
  });
  $("btn-modal-audio").addEventListener("click", () => {
    audio.toggleMute();
    syncAudioButtons();
    audio.playChoice();
  });

  $("btn-random-origin").addEventListener("click", () => {
    audio.unlock();
    audio.playCardFlip();
    beginRun("random");
  });

  $("btn-resume-run").addEventListener("click", () => {
    audio.unlock();
    audio.playCardFlip();
    renderPlay();
    showView("play");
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
    btn.addEventListener("click", () => {
      closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  document.querySelectorAll(".modal-overlay").forEach((ov) => {
    ov.addEventListener("click", (e) => {
      if (e.target === ov) ov.classList.add("hidden");
    });
  });

  // 設定／雲端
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
    state.saveCode = alloc.saveCode;
    state.meta = createDefaultMeta();
    state.run = createIdleRun();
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
    saveLocal(state.saveCode, state.run, state.meta);
    $("input-load-code").value = "";
    renderSettingsModal();
    renderHome();
    setSyncStatus("online", "● 雲端已載入");
    if (state.run.active && state.run.status === "playing") {
      renderPlay();
      showView("play");
    } else {
      showView("home");
    }
    setCloudModalMsg(`已成功載入存檔碼 ${state.saveCode}！`, "ok");
  });

  $("btn-abandon-run").addEventListener("click", () => {
    state.run = createIdleRun();
    persistAll(false);
    closeModal("modal-settings");
    renderHome();
    showView("home");
    showToast("已放棄今世進度，永久印記與稱號全部保留。");
  });

  // 排行榜排序分頁
  document.querySelectorAll("[data-lb-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbSort = btn.getAttribute("data-lb-sort");
      document.querySelectorAll("[data-lb-sort]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderLeaderboardRows();
    });
  });

  $("btn-lb-refresh").addEventListener("click", () => {
    refreshLeaderboard();
  });
}

// ---------- 啟動 ----------
function boot() {
  particles.init();
  syncAudioButtons();

  const local = loadLocal();
  state.saveCode = local.saveCode || generateSaveCode();
  state.meta = normalizeMeta(local.meta);
  state.run = normalizeRun(local.run);
  saveLocal(state.saveCode, state.run, state.meta);

  bindEvents();
  renderHome();

  if (state.run.active && state.run.status === "playing" && state.run.currentCardId) {
    renderPlay();
    showView("play");
  } else {
    showView("home");
  }

  // 背景輕量確認雲端連線
  if (state.meta.totalRuns > 0 || state.run.active) {
    setSyncStatus("syncing", "● 連線中");
    setTimeout(() => {
      doCloudUpload(false, false);
    }, 1200);
  }
}

boot();
