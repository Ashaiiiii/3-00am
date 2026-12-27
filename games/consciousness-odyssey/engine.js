/* ==========================================================================
   《意識之途：無盡命運》 — 核心抽卡、多層嵌套選項、因果連鎖與跨世輪迴引擎
   ========================================================================== */

import {
  ORIGINS,
  ORIGINS_BY_ID,
  NEGATIVE_TAGS,
  IMPRINTS_BY_ID,
  TITLES_BY_ID,
  ENDINGS_BY_ID
} from "./data-meta.js?v=20261227b";
import { createIdleRunSnapshot, toArray } from "./cloud.js?v=20261227b";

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

  return {
    nickname: String(raw.nickname || d.nickname).trim().slice(0, 18) || d.nickname,
    equippedTitleId: String(raw.equippedTitleId || ""),
    totalRuns: Math.max(0, Number(raw.totalRuns) || 0),
    immortalRuns: Math.max(0, Number(raw.immortalRuns) || 0),
    maxAgeReached: Math.max(0, Number(raw.maxAgeReached) || 0),
    unlockedTitles: [...new Set(toArray(raw.unlockedTitles).map(String))],
    unlockedEndings: [...new Set(toArray(raw.unlockedEndings).map(String))],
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
    cloudLastSyncedAt: Math.max(0, Number(raw.cloudLastSyncedAt) || 0)
  };
}

export function createIdleRun() {
  return createIdleRunSnapshot();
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
    .slice(-40);

  return {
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
    causalCardsTriggered: Math.max(0, Number(raw.causalCardsTriggered) || 0),
    ageReversedTotal: Math.max(0, Number(raw.ageReversedTotal) || 0),
    flags: raw.flags && typeof raw.flags === "object" ? { ...raw.flags } : {},
    log,
    endingId: String(raw.endingId || "")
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
    .replace(/\{maxAge\}/g, run.isImmortal ? "∞" : String(run.maxAge || 0))
    .replace(/\{nickname\}/g, meta.nickname || "旅人")
    .replace(/\{lastEndingName\}/g, meta.lastEndingName || "上一場未竟之夢")
    .replace(/\{totalRuns\}/g, String((meta.totalRuns || 0) + 1));
}

export function resolveCardView(card, run, meta) {
  if (!card) return null;
  const view = {
    id: card.id,
    pool: card.pool,
    era: card.era || "both",
    category: card.category || "奇幻事件",
    icon: card.icon || "✦",
    title: card.title,
    isCausal: Boolean(card.isCausal),
    mutationNote: "",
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
        target.choices = mut.replaceChoices.map((c) => ({ ...c }));
      }
      if (Array.isArray(mut.addChoices)) {
        mut.addChoices.forEach((c) => target.choices.push({ ...c }));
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

  // 插值與過濾選項鎖
  Object.values(view.nodes).forEach((node) => {
    node.text = interpolateText(node.text, run, meta);
    const filtered = [];
    node.choices.forEach((c) => {
      const ok = checkCondition(c.requires, run, meta);
      if (ok) {
        filtered.push({
          ...c,
          label: interpolateText(c.label, run, meta),
          isUnlockedHidden: Boolean(c.requires && (c.hiddenWhenLocked || c.isHiddenUnlock))
        });
      } else if (!c.hiddenWhenLocked && c.requires) {
        // 只有明確唔隱藏嘅條件選項先會顯示鎖定提示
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
  const chosenOrigin =
    originId === "random" || !ORIGINS_BY_ID[originId]
      ? ORIGINS[Math.floor(rng() * ORIGINS.length)]
      : ORIGINS_BY_ID[originId];

  const run = createIdleRun();
  run.active = true;
  run.status = "playing";
  run.originId = chosenOrigin.id;
  run.originName = chosenOrigin.name;
  run.step = 1;
  run.age = randomInt(chosenOrigin.ageRange[0], chosenOrigin.ageRange[1], rng);
  run.maxAge = randomInt(chosenOrigin.maxAgeRange[0], chosenOrigin.maxAgeRange[1], rng);
  run.isImmortal = false;
  run.stats = { ...chosenOrigin.stats };
  run.tags = [...chosenOrigin.tags];
  run.log = [
    {
      step: 0,
      age: run.age,
      title: `意識覺醒：${chosenOrigin.name}`,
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
  // 1. 先檢查待觸發延遲因果卡
  const eligibleQueue = run.delayedQueue
    .filter((q) => {
      if (q.dueStep > run.step) return false;
      if (run.seenCards.includes(q.cardId)) return false;
      const card = cardsById[q.cardId];
      if (!card) return false;
      // 檢查 era 限制
      if (card.era === "immortal" && !run.isImmortal) return false;
      if (card.era === "mortal" && run.isImmortal) return false;
      return true;
    })
    .sort((a, b) => (b.priority || 100) - (a.priority || 100));

  let picked = null;
  if (eligibleQueue.length > 0) {
    const chosenEntry = eligibleQueue[0];
    picked = cardsById[chosenEntry.cardId];
    run.delayedQueue = run.delayedQueue.filter((q) => q.cardId !== chosenEntry.cardId);
  } else {
    // 2. 從全卡池按防重複權重與時期條件抽選
    const lastRunSet = new Set(meta.lastRunCards || []);
    const history = meta.cardHistory || {};
    const candidates = [];

    cardsAll.forEach((card) => {
      if (run.seenCards.includes(card.id)) return;
      if ((card.weight ?? 1) <= 0) return;
      if (card.era === "immortal" && !run.isImmortal) return;
      if (card.era === "mortal" && run.isImmortal) return;
      if (!checkCondition(card.requires, run, meta)) return;

      let w = card.weight ?? 10;

      // 永生紀元優先永生專屬卡與 H 池
      if (run.isImmortal) {
        if (card.era === "immortal") w *= 4.8;
        else if (card.pool === "H") w *= 2.8;
        else if (card.pool === "A") w *= 0.45;
      } else {
        // 凡人開局偏好 A 池，後期偏好收束與高階因果
        if (run.step <= 4 && card.pool === "A") w *= 1.9;
        if (run.step >= 4 && card.isCausal) w *= 2.4;
        if (run.step >= 12 && ["C115", "C119", "C120"].includes(card.id)) w *= 3.2;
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

      if (w > 0.01) {
        candidates.push({ card, w });
      }
    });

    if (candidates.length === 0) {
      // 安全後備：允許抽未見過但符合 era 嘅卡（忽略部分複雜條件）
      const fallback = cardsAll.filter(
        (c) =>
          !run.seenCards.includes(c.id) &&
          (c.weight ?? 1) > 0 &&
          (c.era !== "immortal" || run.isImmortal) &&
          (c.era !== "mortal" || !run.isImmortal)
      );
      if (fallback.length > 0) {
        picked = fallback[Math.floor(rng() * fallback.length)];
      } else {
        // 所有卡已見盡，重置 seenCards 但保留 C115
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

  // 嵌套子節點跳轉
  if (choice.next) {
    if (!view.nodes[choice.next]) return { kind: "error", reason: "MISSING_NEXT_NODE" };
    run.currentNodeId = choice.next;
    return {
      kind: "branch",
      nextNodeId: choice.next,
      sound: choice.sound || "branch"
    };
  }

  // 概率判定分支
  if (choice.outcomeCheck) {
    const chance = computeCheckChance(choice.outcomeCheck, run, meta);
    const passed = rng() <= chance;
    const chosenOutcome = passed ? choice.outcomeCheck.success : choice.outcomeCheck.fail;
    const res = applyOutcome(run, meta, chosenOutcome, view, rng);
    return {
      kind: "outcome",
      passed,
      chance: Math.round(chance * 100),
      ...res
    };
  }

  // 直接結果
  if (choice.outcome) {
    const res = applyOutcome(run, meta, choice.outcome, view, rng);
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

  // 由事件效果直接授予嘅稱號
  if (Array.isArray(ctx.explicitTitles)) {
    ctx.explicitTitles.forEach(grant);
  }
  if (ctx.clearedDemonContract) grant("T14");

  // 標籤與數值條件稱號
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

  // 輪迴與結局條件稱號
  if (meta.totalRuns >= 1) grant("T01");
  if (meta.totalRuns >= 10) grant("T03");
  const dt = meta.deathTypes || [];
  if (["old_age", "killed", "debt", "collapse"].every((k) => dt.includes(k))) {
    grant("T05");
  }
  if (meta.unlockedEndings.length >= 20) grant("T06");

  // 特定結局稱號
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

export function applyOutcome(run, meta, outcome, cardView, rng = Math.random) {
  const fx = outcome && outcome.effects && typeof outcome.effects === "object" ? outcome.effects : {};
  const statDeltas = {};
  const addedTags = [];
  const removedTags = [];
  const addedImprints = [];
  const notes = [];
  const hadDemonContract = run.tags.includes("#惡魔契約");
  let clearedDemonContract = false;
  let becameImmortal = false;
  let sound = outcome.sound || "choice";

  // 1. 數值變化
  ["consciousness", "power", "karma", "threat"].forEach((k) => {
    const delta = Number(fx[k]) || 0;
    if (delta !== 0) {
      const min = k === "karma" ? -100 : 0;
      const before = run.stats[k];
      const after = clamp(before + delta, min, 100);
      run.stats[k] = after;
      statDeltas[k] = after - before;
    }
  });

  // 2. 年歲自然推進
  const prevAge = run.age;
  let naturalAgeGain = 0;
  if (!fx.skipNaturalAging) {
    naturalAgeGain = run.isImmortal ? randomInt(10, 30, rng) : randomInt(2, 4, rng);
    run.age += naturalAgeGain;
  }
  if (typeof fx.ageDelta === "number" && fx.ageDelta !== 0) {
    run.age = Math.max(16, run.age + fx.ageDelta);
    if (fx.ageDelta < 0) {
      run.ageReversedTotal = (Number(run.ageReversedTotal) || 0) + Math.abs(fx.ageDelta);
    }
  }
  if (typeof fx.maxAgeDelta === "number" && fx.maxAgeDelta !== 0 && !run.isImmortal) {
    run.maxAge = Math.max(35, run.maxAge + fx.maxAgeDelta);
    notes.push(fx.maxAgeDelta > 0 ? `壽元上限 +${fx.maxAgeDelta} 年` : `壽元上限 ${fx.maxAgeDelta} 年`);
  }
  const ageDeltaTotal = run.age - prevAge;

  // 3. 永生轉換 / 回歸凡人
  if (fx.setImmortal && !run.isImmortal) {
    run.isImmortal = true;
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
    run.immortalSource = "";
    run.tags = run.tags.filter((t) => t !== "#永生者");
    removedTags.push("#永生者");
    run.maxAge = run.age + randomInt(14, 24, rng);
    notes.push("回歸凡人之軀，壽元重新流動");
  }

  // 4. 標籤增刪
  if (Array.isArray(fx.addTags)) {
    fx.addTags.forEach((t) => {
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

  // 6. 延遲因果注入
  if (Array.isArray(fx.queueCards)) {
    fx.queueCards.forEach((qc) => {
      if (!qc || !qc.cardId || run.seenCards.includes(qc.cardId)) return;
      const delay = Array.isArray(qc.delay)
        ? randomInt(qc.delay[0], qc.delay[1], rng)
        : Number(qc.delay) || 4;
      const dueStep = run.step + Math.max(1, delay);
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

  // 7. 最高壽元更新
  if (run.age > meta.maxAgeReached) {
    meta.maxAgeReached = run.age;
  }

  // 8. 檢查結局與保命庇護
  let endingId = fx.ending || "";
  if (!endingId) {
    // 殺機滿 100
    if (run.stats.threat >= 100) {
      if (run.tags.includes("#龍鱗庇護")) {
        run.tags = run.tags.filter((t) => t !== "#龍鱗庇護");
        removedTags.push("#龍鱗庇護");
        run.stats.threat = 64;
        notes.push("銀龍鱗甲替你擋下致命一擊，碎片散落一地！");
      } else if (run.tags.includes("#假國王替死鬼")) {
        run.tags = run.tags.filter((t) => t !== "#假國王替死鬼");
        removedTags.push("#假國王替死鬼");
        run.stats.threat = 58;
        notes.push("王座上嘅假國王替你挨咗致命刺殺！");
      } else if (meta.imprints.includes("spark_legacy") && !run.flags.sparkSaved) {
        run.flags.sparkSaved = true;
        run.stats.threat = 60;
        run.stats.consciousness = clamp(run.stats.consciousness + 12, 0, 100);
        notes.push("星火教團死士於絕境現身掩護你撤離！");
      } else if (run.isImmortal) {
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
    } else if (run.stats.consciousness <= 0) {
      if (run.isImmortal) {
        endingId = run.tags.includes("#古神低語") ? "E09" : "E11";
      } else if (run.tags.includes("#古神低語")) {
        endingId = "E09";
      } else {
        endingId = "E08";
      }
    } else if (!run.isImmortal && run.age >= run.maxAge) {
      endingId = run.stats.karma >= 20 ? "E01" : "E02";
    }
  }

  // 9. 紀錄日誌
  const summaryText = interpolateText(outcome.text || "", run, meta);
  run.log.push({
    step: run.step,
    age: run.age,
    title: cardView ? cardView.title : run.currentCardId,
    summary: summaryText.slice(0, 90)
  });
  if (run.log.length > 40) run.log = run.log.slice(-40);

  // 10. 若觸發結局，結算並寫入永久輪迴記憶
  let unlockedTitles = [];
  if (endingId && ENDINGS_BY_ID[endingId]) {
    sound = ENDINGS_BY_ID[endingId].deathType === "epic" ? "immortal" : "death";
    const fin = finalizeRun(run, meta, endingId, {
      explicitTitles: fx.grantTitles,
      clearedDemonContract,
      addedImprintsRef: addedImprints
    });
    unlockedTitles = fin.unlockedTitles;
  } else {
    unlockedTitles = evaluateTitles(run, meta, {
      explicitTitles: fx.grantTitles,
      clearedDemonContract
    });
    run.pendingOutcome = {
      text: summaryText,
      statDeltas,
      ageDelta: ageDeltaTotal,
      maxAgeDelta: Number(fx.maxAgeDelta) || 0,
      addedTags,
      removedTags,
      addedImprints,
      notes,
      becameImmortal,
      unlockedTitles: unlockedTitles.map((t) => t.id),
      endingId: ""
    };
  }

  return {
    outcome: run.pendingOutcome,
    endingId: endingId || "",
    becameImmortal,
    unlockedTitles,
    addedImprints,
    sound
  };
}

export function finalizeRun(run, meta, endingId, opts = {}) {
  const ending = ENDINGS_BY_ID[endingId] || ENDINGS_BY_ID.E01;
  run.active = false;
  run.status = "ended";
  run.endingId = ending.id;
  run.pendingOutcome = null;

  // 根據結局自動補記跨世印記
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

  // 寫入前世檔案館（保留最近 30 世）
  meta.archive.unshift({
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
    endedAt: Date.now()
  });
  if (meta.archive.length > 30) meta.archive = meta.archive.slice(0, 30);

  return { ending, unlockedTitles };
}

export function advanceAfterOutcome(run, meta, cardsAll, cardsById, rng = Math.random) {
  if (!run.active || run.status !== "playing") return null;
  run.pendingOutcome = null;
  run.step = (Number(run.step) || 0) + 1;
  return drawNextCard(run, meta, cardsAll, cardsById, rng);
}
