/* ==========================================================================
   《拳擊手大對決》 — 資料、招式、AI 性格、地道港式旁白與稱號系統
   window.BoxingData（零 Emoji、無 AI 排比腔）
   ========================================================================== */
(function () {
  "use strict";

  const MAX_HP = 120;
  const MAX_ENERGY = 5;
  const LOW_HP_THRESHOLD = 36; // 僅作視覺警示（出汗／瘀青），無任何數值加成
  const TURN_TIMER_SECONDS = 3;
  const ONLINE_TURN_SECONDS = 10;

  const ACTIONS = {
    CHARGE: {
      id: 0,
      code: "CHARGE",
      name: "集氣",
      short: "集氣",
      icon: "",
      cost: 0,
      dmg: 0,
      type: "utility",
      priority: 0,
      knockdown: false,
      hint: "+1氣"
    },
    JAB: {
      id: 1,
      code: "JAB",
      name: "刺拳",
      short: "刺拳",
      icon: "",
      cost: 0,
      dmg: 15,
      type: "attack",
      priority: 1,
      knockdown: false,
      hint: "15傷 / 0氣"
    },
    HEAVY: {
      id: 2,
      code: "HEAVY",
      name: "重拳",
      short: "重拳",
      icon: "",
      cost: 1,
      dmg: 25,
      type: "attack",
      priority: 2,
      knockdown: true,
      hint: "25傷 / 1氣"
    },
    UPPERCUT: {
      id: 3,
      code: "UPPERCUT",
      name: "上勾拳",
      short: "上勾拳",
      icon: "",
      cost: 2,
      dmg: 40,
      type: "attack",
      priority: 3,
      knockdown: true,
      hint: "40傷 / 2氣"
    },
    SCISSORS: {
      id: 4,
      code: "SCISSORS",
      name: "奪命鉸剪腳",
      short: "鉸剪腳",
      icon: "",
      cost: 4,
      dmg: 120,
      type: "attack",
      priority: 4,
      knockdown: true,
      hint: "秒殺 / 4氣"
    },
    GUARD: {
      id: 5,
      code: "GUARD",
      name: "防禦",
      short: "防禦",
      icon: "",
      cost: 0,
      dmg: 0,
      type: "defend",
      priority: 0,
      knockdown: false,
      hint: "擋拳(連防破)"
    },
    DUCK: {
      id: 6,
      code: "DUCK",
      name: "蹲下",
      short: "蹲下",
      icon: "",
      cost: 0,
      dmg: 0,
      type: "dodge",
      priority: 0,
      knockdown: false,
      hint: "閃鉸剪腳"
    },
    IDLE: {
      id: 7,
      code: "IDLE",
      name: "發呆",
      short: "發呆",
      icon: "",
      cost: 0,
      dmg: 0,
      type: "idle",
      priority: 0,
      knockdown: false,
      hint: "超時無防禦"
    }
  };

  const ACTION_ORDER = [
    ACTIONS.CHARGE,
    ACTIONS.JAB,
    ACTIONS.HEAVY,
    ACTIONS.UPPERCUT,
    ACTIONS.SCISSORS,
    ACTIONS.GUARD,
    ACTIONS.DUCK
  ];

  const ACTION_BY_ID = Object.values(ACTIONS).reduce((acc, a) => {
    acc[a.id] = a;
    return acc;
  }, {});

  const P1_KEYS = ["Q", "W", "E", "R", "A", "S", "D"];
  const P2_KEYS = ["U", "I", "O", "P", "J", "K", "L"];

  const KEY_MAP = {};
  P1_KEYS.forEach((k, idx) => {
    KEY_MAP[k.toLowerCase()] = { p: 1, a: ACTION_ORDER[idx] };
  });
  P2_KEYS.forEach((k, idx) => {
    KEY_MAP[k.toLowerCase()] = { p: 2, a: ACTION_ORDER[idx] };
  });

  const HEADWEAR = [
    { id: "none", name: "無配件", icon: "" },
    { id: "sunglasses", name: "墨鏡", icon: "" },
    { id: "afro", name: "爆炸頭", icon: "" },
    { id: "towel", name: "白毛巾頭帶", icon: "" },
    { id: "helmet", name: "頭盔", icon: "" }
  ];

  const HEADWEAR_MAP = HEADWEAR.reduce((acc, h) => {
    acc[h.id] = h;
    return acc;
  }, {});

  const AI_PERSONAS = [
    {
      id: "uncle",
      name: "屋邨阿伯",
      difficulty: "輕鬆",
      badge: "輕鬆",
      icon: "",
      defaultHat: "towel",
      desc: "落樓晨運順手打兩轉，鍾意篤刺拳，未夠 4 氣唔會無啦啦猛蹲。",
      styleTag: "uncle"
    },
    {
      id: "rascal",
      name: "旺角蠱惑仔",
      difficulty: "進階",
      badge: "進階",
      icon: "",
      defaultHat: "sunglasses",
      desc: "成日𥄫實你幾多格氣，未夠 4 氣唔亂蹲，儲到 3 氣就搶住壓你。",
      styleTag: "rascal"
    },
    {
      id: "mindreader",
      name: "九龍城讀心王",
      difficulty: "地獄",
      badge: "地獄",
      icon: "",
      defaultHat: "helmet",
      desc: "記實你最近 3 回合點出招，專捉你手勢反打。",
      styleTag: "mindreader"
    }
  ];

  const AI_PERSONA_MAP = AI_PERSONAS.reduce((acc, p) => {
    acc[p.id] = p;
    return acc;
  }, {});

  const COMMENTARY = {
    roundStart: [
      "敲鐘開打！{p1} 對 {p2}，睇邊個先瞓低。",
      "鐘響啦，{p1} 同 {p2} 埋身肉搏！",
      "拳套綁實未？{p1} 打 {p2}，正式開打！"
    ],
    chargeNormal: [
      "{atk} 企喺度死谷，硬袋多 1 格氣。",
      "{atk} 大啖氣谷落去，成身起咗層光。",
      "{atk} 趁你唔郁偷雞 +1 氣。"
    ],
    mutualCharge: [
      "兩個齊齊企喺度谷氣，打拳定煲緊湯？",
      "{p1} 同 {p2} 望住大家運氣，場館盞燈都閃咗吓。",
      "「你又谷？」「見你谷咪跟囉。」"
    ],
    chargeWithJab: [
      "{def} 硬食刺拳扣 15 血，不過照袋 +1 氣。",
      "啪一聲打中 {def}，點知佢頂住照儲到氣。",
      "刺拳太輕啦，{def} 扣咗 15 血依然成功 +1 氣。"
    ],
    chargeBroken: [
      "轟一聲打飛！{def} 嗰格氣俾 {atk} 震散咗。",
      "貪心谷氣出事啦，{def} 俾人打到彈起，白谷一轉。",
      "斷氣！{def} 未谷完就食咗 {atk} 記重招。"
    ],
    jabHit: [
      "{atk} 啪一聲篤中 {def}，扣 {dmg} 血。",
      "唔使氣都照偷到你一下，{def} 蝕咗 {dmg} HP。",
      "快拳到手，{atk} 刮走 {def} {dmg} 血。"
    ],
    heavyHit: [
      "{atk} 擺盡條腰轟埋去，咚一聲扣 {def} {dmg} 血！",
      "好重手！{def} 個頭俾 {atk} 轟到甩咗咁滯，-{dmg}。",
      "一記重拳收 {def} 皮咁款，直接扣 {dmg} HP。"
    ],
    uppercutHit: [
      "{atk} 撈起記上勾拳，{def} 離地飛起 -{dmg} HP！",
      "下巴都就快甩骹，{def} 硬食上勾拳扣 {dmg} 血。",
      "呢記上勾拳夠晒狠，全場睇到嘩嘩聲！"
    ],
    guardBlock: [
      "{def} 雙手拍實，頂住咗 {atk} 呢拳。",
      "想偷雞？{def} 早有防備，一滴血都無扣。",
      "打中個架勢好似拍落鐵閘，{atk} 呢下無效。"
    ],
    guardCrackWarn: [
      "留意啦，{def} 連防第 2 轉，護盾裂開咗。",
      "{def} 再縮多回合就要手軟破防。",
      "場邊有人大叫：「{def} 你縮到幾時，出拳啦！」"
    ],
    guardBreak: [
      "破防！{def} 連擋 3 轉雙手發軟，食足 {atk} {dmg} 傷害。",
      "咔嚓一聲護盾爆晒，{def} 硬食呢記 -{dmg} HP。",
      "縮得太耐出事，{def} 破防直接扣 {dmg} 血。"
    ],
    mutualGuard: [
      "兩隻烏龜互望，台下觀眾開始打喊露。",
      "你又擋我又擋，不如落台飲杯凍檸茶傾。",
      "雙重死守，呢轉白白晒咗。"
    ],
    mutualDuck: [
      "兩個齊齊蹲低，喺帆布度搵緊毫子？",
      "一齊縮落地，唔知以為做緊熱身操。",
      "大家都驚鉸剪腳，齊齊蹲低大眼瞪細眼。"
    ],
    sameAttackClash: [
      "噹一聲！兩邊同時出{move}，硬撼抵消無傷。",
      "諗法撞晒，雙{move}正面撞埋一齊彈開。",
      "互撞擦出火花，呢轉 0 傷害。"
    ],
    scissorsHit: [
      "奪命鉸剪腳夾實收工，{def} 直接撻低！",
      "飛身剪中！{atk} 一記鉸剪腳送 {def} 瞓地。",
      "無蹲低就要食，{def} 成個人俾 {atk} 甩落台。"
    ],
    scissorsWhiffPillar: [
      "{def} 蹲得夠快，{atk} 撲空哐噹撞落角柱。",
      "4 格氣空大！{atk} 成個人插落鐵柱，眼冒金星。",
      "呢吓好瘀，{atk} 飛過頭撞柱，{def} 蹲低笑到收唔到聲。"
    ],
    mutualScissorsPinwheel: [
      "兩條友同時出鉸剪腳，半空攬埋變風火輪，0 傷害！",
      "飛上天轉成咁，結果大家一滴血都無扣。",
      "雙鉸剪腳互剪抵消，拳館開業以嚟最荒謬一幕。"
    ],
    idleSingle: [
      "{def} 企定發呆，完全唔記得撳掣。",
      "夠鐘啦，{def} 望住天花板無出招。",
      "{def} 突然斷線，門戶大開等捱打。"
    ],
    mutualIdle: [
      "兩個一齊夠鐘無出招，拳證都唔知點判。",
      "雙雙 Hang 機，全場靜過圖書館。"
    ],
    hatKnockedOff: [
      "{def} 頂{hat}打到飛起，跌落地板彈兩下。",
      "力度大到連{hat}都甩咗出嚟。"
    ],
    whiteTowel: [
      "場邊頂唔順，掟條白毛巾入嚟投降啦。",
      "教練飛毛巾：「唔好再打，返屋企敷冰先。」"
    ],
    winKo: [
      "敲鐘收工！{winner} 擊倒 {loser} 贏得呢局。",
      "結果已定，{winner} 贏低 {loser}！"
    ],
    drawKo: [
      "雙雙瞓低，{p1} 同 {p2} 打成和局。",
      "兩邊同時瞓低，呢局無贏家。"
    ]
  };

  function pick(list) {
    if (!Array.isArray(list) || list.length === 0) return "";
    return list[Math.floor(Math.random() * list.length)];
  }

  function fmt(template, vars) {
    return String(template || "").replace(/\{(\w+)\}/g, (_, k) =>
      vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ""
    );
  }

  function say(category, vars) {
    return fmt(pick(COMMENTARY[category]), vars);
  }

  function evaluateMatchTitle(stats, outcome) {
    const s = stats || {};
    if (s.mutualScissors >= 1) {
      return { title: "風火輪拍檔", subtitle: "半空雙鉸剪腳見證人" };
    }
    if (outcome === "win") {
      if (s.scissorsLanded >= 1) {
        return { title: "奪命鉸剪神", subtitle: "一腳收工，對手無得避" };
      }
      if (s.scissorsDodged >= 1) {
        return { title: "蹲低老手", subtitle: "睇穿大招送人撞柱" };
      }
      if (s.guardBreakCaused >= 1) {
        return { title: "拆殼拳手", subtitle: "專破死龜殼" };
      }
      if (s.turns <= 3) {
        return { title: "三回合收工", subtitle: "人哋未熱完身已經瞓低" };
      }
      if (s.mindReadHits >= 2) {
        return { title: "讀心老鬼", subtitle: "對手諗乜你估到晒" };
      }
      if (s.uppercutsLanded >= 2) {
        return { title: "下巴剋星", subtitle: "上勾拳唔使錢咁撈" };
      }
      if (s.clashes >= 2) {
        return { title: "對撼狂魔", subtitle: "硬碰硬唔肯讓步" };
      }
      if (s.charges >= 5) {
        return { title: "發電廠長", subtitle: "成身都係電，谷氣唔手軟" };
      }
      if (s.wasLowHp) {
        return { title: "硬命反殺", subtitle: "差少少瞓低照樣贏返" };
      }
      return { title: "街頭打手", subtitle: "穩紮穩打贏呢局" };
    }
    if (outcome === "lose") {
      if (s.scissorsTaken >= 1) {
        return { title: "鉸剪腳苦主", subtitle: "下次記住撳蹲下啦" };
      }
      if (s.scissorsWhiffed >= 1) {
        return { title: "撞柱常客", subtitle: "4 格氣送咗俾條鐵柱" };
      }
      if (s.idleTurns >= 2) {
        return { title: "發呆木頭", subtitle: "拳證以為你企喺度瞓著" };
      }
      if (s.guardBreaksTaken >= 1 || s.maxGuardStreak >= 3) {
        return { title: "烏龜王", subtitle: "擋足三轉直接破防" };
      }
      if (s.chargesBroken >= 2) {
        return { title: "斷氣善長", subtitle: "次次谷完氣都即刻被打散" };
      }
      if (s.charges >= 4 && s.dmgDealt <= 30) {
        return { title: "齋谷唔打", subtitle: "儲滿晒氣都唔肯出拳" };
      }
      return { title: "捱打沙包", subtitle: "再打一局報返呢口氣" };
    }
    return { title: "五五開", subtitle: "兩邊一齊瞓低，下次再分" };
  }

  function buildShareText(info) {
    const modeLabel = info.mode === "online" ? "線上對戰" : info.mode === "pvp" ? "真人 PK" : `挑戰 ${info.aiName || "AI"}`;
    if (info.isDraw) {
      return [
        `《拳擊手大對決》${modeLabel} 戰報`,
        `${info.p1Name} vs ${info.p2Name} 打到雙雙瞓低（和局）`,
        `稱號：${info.title}`,
        `交手 ${info.turns} 回合 / 互撞 ${info.stats.clashes || 0} 次`,
        "夠膽再開一局分高下。"
      ].join("\n");
    }
    if ((info.mode === "ai" || info.mode === "online") && info.playerLost) {
      const oppName = info.mode === "online" ? info.winnerName : info.aiName;
      return [
        `《拳擊手大對決》${modeLabel} 戰報`,
        `${info.mode === "online" ? info.loserName : info.p1Name} 敗俾 ${oppName}。`,
        `你的稱號：${info.title}`,
        `撐咗 ${info.turns} 回合 / 傷害 ${info.stats.dmgDealt || 0} HP / 讀心 ${info.stats.mindReadHits || 0} 次 / 集氣 ${info.stats.charges || 0} 次`,
        "唔服氣，陣間再打過！"
      ].join("\n");
    }
    const streakLine =
      info.winnerStreak >= 2 ? `連勝：${info.winnerStreak} 場` : "啱啱開齋贏咗呢局";
    return [
      `《拳擊手大對決》${modeLabel} 戰報`,
      `${info.winnerName} 擊倒 ${info.loserName}！`,
      `稱號：${info.title}`,
      streakLine,
      `${info.turns} 回合收工 / 讀心 ${info.winnerStats.mindReadHits || 0} 次 / 閃鉸剪腳 ${info.winnerStats.scissorsDodged || 0} 次 / 集氣 ${info.winnerStats.charges || 0} 次`,
      `喂 ${info.loserName}，夠唔夠膽即刻再打？`
    ].join("\n");
  }

  window.BoxingData = {
    MAX_HP,
    MAX_ENERGY,
    LOW_HP_THRESHOLD,
    TURN_TIMER_SECONDS,
    ONLINE_TURN_SECONDS,
    ACTIONS,
    ACTION_ORDER,
    ACTION_BY_ID,
    P1_KEYS,
    P2_KEYS,
    KEY_MAP,
    HEADWEAR,
    HEADWEAR_MAP,
    AI_PERSONAS,
    AI_PERSONA_MAP,
    COMMENTARY,
    pick,
    fmt,
    say,
    evaluateMatchTitle,
    buildShareText
  };
})();
