/* ==========================================================================
   《拳擊手大對決》 — 資料、招式、AI 性格、港式旁白與稱號系統
   window.BoxingData
   ========================================================================== */
(function () {
  "use strict";

  const MAX_HP = 120;
  const MAX_ENERGY = 5;
  const LOW_HP_THRESHOLD = 36; // 僅作視覺警示（出汗／紅光），絕無數值加成
  const TURN_TIMER_SECONDS = 3;

  const ACTIONS = {
    CHARGE: {
      id: 0,
      code: "CHARGE",
      name: "集氣",
      short: "集氣",
      icon: "🔋",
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
      icon: "⚡",
      cost: 0,
      dmg: 15,
      type: "attack",
      priority: 1,
      knockdown: false,
      hint: "15傷/0氣"
    },
    HEAVY: {
      id: 2,
      code: "HEAVY",
      name: "重拳",
      short: "重拳",
      icon: "💥",
      cost: 1,
      dmg: 25,
      type: "attack",
      priority: 2,
      knockdown: true,
      hint: "25傷/1氣"
    },
    UPPERCUT: {
      id: 3,
      code: "UPPERCUT",
      name: "上勾拳",
      short: "上勾拳",
      icon: "💫",
      cost: 2,
      dmg: 40,
      type: "attack",
      priority: 3,
      knockdown: true,
      hint: "40傷/2氣"
    },
    SCISSORS: {
      id: 4,
      code: "SCISSORS",
      name: "奪命鉸剪腳",
      short: "鉸剪腳",
      icon: "✂️",
      cost: 4,
      dmg: 120,
      type: "attack",
      priority: 4,
      knockdown: true,
      hint: "秒殺/4氣"
    },
    GUARD: {
      id: 5,
      code: "GUARD",
      name: "防禦",
      short: "防禦",
      icon: "🛡️",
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
      icon: "⬇️",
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
      icon: "😶",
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
    { id: "none", name: "無配件", icon: "🥊" },
    { id: "sunglasses", name: "墨鏡", icon: "🕶️" },
    { id: "afro", name: "爆炸頭", icon: "🦱" },
    { id: "towel", name: "白毛巾頭帶", icon: "🧖" },
    { id: "helmet", name: "頭盔", icon: "⛑️" }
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
      icon: "👴",
      defaultHat: "towel",
      desc: "晨運順便打兩拳！偏愛出刺拳、間中失神，但唔會喺你未夠 4 氣時無腦連蹲。",
      styleTag: "uncle"
    },
    {
      id: "rascal",
      name: "旺角蠱惑仔",
      difficulty: "進階",
      badge: "進階",
      icon: "😎",
      defaultHat: "sunglasses",
      desc: "眼利睇死你啲氣量！未夠 4 氣絕唔亂蹲，儲到 3–4 氣即刻重招壓制或防你大招。",
      styleTag: "rascal"
    },
    {
      id: "mindreader",
      name: "九龍城讀心王",
      difficulty: "地獄",
      badge: "地獄",
      icon: "🧠",
      defaultHat: "helmet",
      desc: "記實你最近 3 回合嘅出招同氣量習慣，動態調權重專登反制你！",
      styleTag: "mindreader"
    }
  ];

  const AI_PERSONA_MAP = AI_PERSONAS.reduce((acc, p) => {
    acc[p.id] = p;
    return acc;
  }, {});

  const COMMENTARY = {
    roundStart: [
      "「叮叮叮！」{p1} 對決 {p2}，開波啦各位街坊！",
      "擂台鐘聲響起！睇下 {p1} 同 {p2} 今局邊個先食拳！",
      "拳套綁實、口臭準備！{p1} vs {p2} 正式開打！"
    ],
    chargeNormal: [
      "{atk} 企定定谷氣，隔籬阿嬸都感覺到陣殺氣！",
      "{atk} 大叫一聲「哈啊——」成功偷到 +1 氣！",
      "{atk} 趁機運功，拳套開始閃金光！"
    ],
    mutualCharge: [
      "兩位同時谷氣互望！你哋係打拳定練緊龜派氣功？",
      "全場鴉雀無聲，{p1} 同 {p2} 齊齊運功發電，電燈都閃咗一下！",
      "雙人集氣！「咦，你又谷？」「係呀，你又谷？」"
    ],
    chargeWithJab: [
      "{def} 硬食刺拳 (-15 HP) 面不改容，照樣成功 +1 氣！夠薑！",
      "「啪！」{atk} 刺拳打中，但 {def} 頂住痛照袋 +1 氣，血換氣值唔值？",
      "輕飄飄一記刺拳震唔散 {def} 嘅鬥志！扣 15 血但照 +1 氣！"
    ],
    chargeBroken: [
      "「轟！」{def} 集緊氣俾 {atk} 重擊打飛，嗰格氣直接震到散晒！",
      "貪心集氣出事啦！{def} 被打到個人彈起，今個回合白谷一場！",
      "斷氣成功！{def} 啲氣仲未入丹田就俾 {atk} 打返出嚟！"
    ],
    jabHit: [
      "{atk} 閃電刺拳篤中 {def} 個鼻，扣 {dmg} HP！",
      "「啪！」{def} 俾 {atk} 篤咗一下，感覺似俾蚊咬但好煩！",
      "唔使氣又快手，{atk} 偷襲 {def} 得手 (-{dmg})！"
    ],
    heavyHit: [
      "{atk} 一記重拳「咚！」轟埋 {def} 下巴，直接瞓低扣 {dmg} HP！",
      "大巴大巴車埋去！{def} 俾 {atk} 重拳打到見晒星星！",
      "好重手呀大佬！{def} 個頭即刻甩一甩，扣 {dmg} HP！"
    ],
    uppercutHit: [
      "「升龍上勾拳！」{atk} 一拳托到 {def} 離地飛起，重傷 -{dmg} HP！",
      "哎呀痛到我都縮一縮！{def} 中咗 {atk} 滿分上勾拳，-{dmg} HP！",
      "打到下巴都差啲甩骹！全場為 {atk} 呢記上勾拳嘩然！"
    ],
    guardBlock: [
      "「砰！」{def} 舉實雙手硬接 {atk} 嘅拳，穩如泰山！",
      "想偷雞？{def} 早有準備，雙手護頭完全無傷！",
      "護盾擋得實一實，{atk} 呢拳好似打落鐵門咁！"
    ],
    guardCrackWarn: [
      "⚠️ {def} 連續第 2 回合死守！隻手開始震，護盾出現裂紋啦！",
      "⚠️ 警告！{def} 再縮多一回合就要「手軟破防」㗎啦！",
      "⚠️ 觀眾噓聲四起：「{def} 你隻龜殼就快爆啦，快啲出拳！」"
    ],
    guardBreak: [
      "💥 手軟破防！{def} 連防 3 回合雙手癱軟，硬食 {atk} 全額 {dmg} 傷害！",
      "💥 「咔嚓！」{def} 護盾爆到碎晒，想擋都舉唔起隻手啦！",
      "💥 龜縮過度出事！{def} 破防中晒 {atk} 呢記 -{dmg} HP！"
    ],
    mutualGuard: [
      "兩個齊齊縮埋變咗隻烏龜，全場觀眾忍唔住打喊露！",
      "「你又擋？」「我以為你出重拳嘛！」空氣突然安靜……",
      "雙重防禦！兩位不如落台飲返杯涼茶傾吓偈算啦！"
    ],
    mutualDuck: [
      "兩個齊齊蹲低！你哋喺擂台地下搵緊隱形眼鏡呀？",
      "蹲得咁整齊，係咪一齊做緊屋邨伸展操？",
      "全場黑人問號：到底邊個先出腳，兩個都縮晒落地！"
    ],
    sameAttackClash: [
      "叮噹！兩邊同時出【{move}】正面硬撼，火花四濺各自彈開！",
      "心有靈犀呀！雙【{move}】互撞完全抵消，拳套都震到發麻！",
      "不相伯仲！雙【{move}】激撞擦出火花，雙方 0 傷害！"
    ],
    scissorsHit: [
      "💀 奪命鉸剪腳一擊即中！{def} 直接變咗旋轉陀螺 KO！",
      "💀 絕技命中！全場尖叫，{atk} 一記飛身鉸剪腳送 {def} 番屋企！",
      "💀 「剪——！」{def} 唔記得蹲下，成個人俾 {atk} 夾到收工！"
    ],
    scissorsWhiffPillar: [
      "🤣 精彩閃避！{def} 秒蹲避開，{atk} 飛過頭「哐噹」撞爆角落鐵柱！",
      "🤣 社死現場！{atk} 4 格氣大招空大，直飛角柱眼冒金星！",
      "🤣 哎呀撞到鐵柱都凹咗！{def} 蹲低笑到碌地，{atk} 白蝕 4 氣！"
    ],
    mutualScissorsPinwheel: [
      "🌪️ 世紀名場面！雙「奪命鉸剪腳」半空合體變【人體風火輪】！互相抵消，0 傷害！",
      "🌪️ 兩個飛上天轉到變咗電風扇！火花爆滿全場，結果大家絲毫無損！",
      "🌪️ 擂台物理引擎都睇呆咗！雙鉸剪腳互剪抵消，0 傷害但笑足三年！"
    ],
    idleSingle: [
      "😴 {def} 發緊呆魂遊太虛，完全唔記得郁！",
      "⏰ 夠鐘啦！{def} 望住天花板發呆，唔打就等捱打啦！",
      "😴 {def} 突然斷線思考人生，門戶大開！"
    ],
    mutualIdle: [
      "兩位同時發呆企定定，裁判問：「你哋仲打唔打㗎？」",
      "時間到，兩個一齊 Hang 機，觀眾以為條片 Pause 咗！"
    ],
    hatKnockedOff: [
      "😂 哎呀！{def} 頂【{hat}】俾打飛咗出半空！",
      "😂 大力到連【{hat}】都唔要啦，跌落地板彈兩下！"
    ],
    whiteTowel: [
      "🏳️ 場邊教練睇唔過眼，直接飛條白毛巾入嚟投降啦！",
      "🏳️ 頂唔順啦！教練怒擲白毛巾：「夠鐘番屋企敷冰啦！」"
    ],
    winKo: [
      "🏆 K.O.！{winner} 強勢贏低 {loser}，全場起立拍爛手掌！",
      "🏆 比賽結束！{winner} 笑到最後，{loser} 要唔要即刻挑機？"
    ],
    drawKo: [
      "🤝 雙雙瞓低！{p1} 同 {p2} 和局收場，難分高下！",
      "🤝 世紀雙倒！兩邊一齊睇天花板，今局平手！"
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
      return { title: "風火輪拍檔", subtitle: "雙鉸剪腳半空合體見證者" };
    }
    if (outcome === "win") {
      if (s.scissorsLanded >= 1) {
        return { title: "奪命鉸剪神", subtitle: "一腳收工・全場跪拜" };
      }
      if (s.scissorsDodged >= 1) {
        return { title: "神級蹲王", subtitle: "睇穿大招送對手撞柱" };
      }
      if (s.guardBreakCaused >= 1) {
        return { title: "破防拆屋手", subtitle: "專拆龜殼毫不留情" };
      }
      if (s.turns <= 3) {
        return { title: "一拳超人", subtitle: "火速收工・對手未熱完身" };
      }
      if (s.mindReadHits >= 2) {
        return { title: "讀心神算", subtitle: "對手諗緊咩你一清二楚" };
      }
      if (s.uppercutsLanded >= 2) {
        return { title: "下巴粉碎機", subtitle: "升龍拳連環伺候" };
      }
      if (s.clashes >= 2) {
        return { title: "火星對撞王", subtitle: "拳來拳往火花四濺" };
      }
      if (s.charges >= 5) {
        return { title: "集氣發電廠", subtitle: "成座核電站行緊路" };
      }
      if (s.wasLowHp) {
        return { title: "殘血翻盤王", subtitle: "冷汗直流依然反殺" };
      }
      return { title: "街頭拳王", subtitle: "技術壓制・實至名歸" };
    }
    if (outcome === "lose") {
      if (s.scissorsTaken >= 1) {
        return { title: "鉸剪腳苦主", subtitle: "下次記住撳「蹲下」呀！" };
      }
      if (s.scissorsWhiffed >= 1) {
        return { title: "空大撞柱王", subtitle: "4 格氣送角柱一個擁抱" };
      }
      if (s.idleTurns >= 2) {
        return { title: "發呆木頭人", subtitle: "裁判以為你瞓著咗" };
      }
      if (s.guardBreaksTaken >= 1 || s.maxGuardStreak >= 3) {
        return { title: "烏龜防禦王", subtitle: "縮得太耐直接手軟破防" };
      }
      if (s.chargesBroken >= 2) {
        return { title: "斷氣慈善家", subtitle: "次次谷完氣都即刻被打散" };
      }
      if (s.charges >= 4 && s.dmgDealt <= 30) {
        return { title: "集氣發電廠", subtitle: "谷到飽一飽但無出過招" };
      }
      return { title: "捱打沙包", subtitle: "志在參與・即刻挑機報仇" };
    }
    return { title: "勢均力敵", subtitle: "難分勝負・再戰一局" };
  }

  function buildShareText(info) {
    const modeLabel = info.mode === "pvp" ? "真人 PK" : `挑戰 ${info.aiName || "AI"}`;
    if (info.isDraw) {
      return [
        `🥊《拳擊手大對決》${modeLabel} 戰報！`,
        `${info.p1Name} vs ${info.p2Name} 打到雙雙瞓低【和局】！`,
        `🏆 稱號：${info.title}`,
        `⚡ 交手 ${info.turns} 回合｜互撞 ${info.stats.clashes || 0} 次`,
        `夠膽就開多局分高下！`
      ].join("\n");
    }
    if (info.mode === "ai" && info.playerLost) {
      return [
        `🥊《拳擊手大對決》${modeLabel} 戰報！`,
        `💀 ${info.p1Name} 俾 ${info.aiName} K.O. 咗！`,
        `🏷️ 你的稱號：【${info.title}】`,
        `📊 撐咗 ${info.turns} 回合｜你的傷害 ${info.stats.dmgDealt || 0} HP｜讀心 ${info.stats.mindReadHits || 0} 次｜集氣 ${info.stats.charges || 0} 次`,
        `唔服氣，陣間一定要再挑機報仇！`
      ].join("\n");
    }
    const streakLine =
      info.winnerStreak >= 2 ? `🔥 目前 ${info.winnerStreak} 連勝中！` : "🎯 啱啱開齋贏咗呢場！";
    return [
      `🥊《拳擊手大對決》${modeLabel} 戰報！`,
      `👑 ${info.winnerName} K.O. 咗 ${info.loserName}！`,
      `🏷️ 獲頒稱號：【${info.title}】`,
      streakLine,
      `📊 ${info.turns} 回合收工｜讀心成功 ${info.winnerStats.mindReadHits || 0} 次｜閃鉸剪腳 ${info.winnerStats.scissorsDodged || 0} 次｜集氣 ${info.winnerStats.charges || 0} 次`,
      `喂 ${info.loserName}，夠唔夠膽即刻再打過？`
    ].join("\n");
  }

  window.BoxingData = {
    MAX_HP,
    MAX_ENERGY,
    LOW_HP_THRESHOLD,
    TURN_TIMER_SECONDS,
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
