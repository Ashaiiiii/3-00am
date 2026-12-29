/* ==========================================================================
   《凌晨三點的手機（03:00 AM — THE OTHER TIMELINE）》 2.0 完整資料庫
   5 種聯絡人身份 × 6 位常駐 NPC × 4 套主線事件鏈 × 9 選 2 異常池 × 12 事件卡 × 12 大結局
   隱藏背景：2023/12/09 03:00「1209 靜默事故」三年週期重疊（2026/12/09）
   掛載於 window.STORY_DATA，供離線 <script src="storyData.js"> 直接載入
   ========================================================================== */

window.STORY_DATA = {
  meta: {
    gameTitle: "凌晨三點的手機",
    gameSubtitle: "03:00 AM — THE OTHER TIMELINE",
    baseAttemptCount: 19,
    startMonth: 12,
    startDayOfMonth: 3,
    startYear: 2026,
    weekdays: ["星期四", "星期五", "星期六", "星期日", "星期一", "星期二", "星期三"],
    incident1209: {
      date: "2023/12/09 03:00",
      code: "INCIDENT_1209",
      hospitalName: "聖安醫院",
      safeHavenTrapLocation: "北岸舊防波堤側門（2023/12/09 原事故點）"
    },
    randomNames: ["林澄", "陳敘", "沈清和", "周晚", "陸予寧", "顧知微", "宋安然", "許明澈"],
    cities: {
      "香港": {
        currency: "HKD",
        currencySymbol: "HK$",
        initialBalance: 48620,
        weatherByDay: ["微涼多雲 22°C", "陰轉陣雨 21°C", "多雲有風 20°C", "雨後初晴 23°C", "悶熱陰天 24°C", "雷陣雨 20°C", "大霧 19°C"],
        stationName: "金鐘轉乘站",
        districtSouth: "城南灣區",
        newsOutlet: "港島即時報"
      },
      "台北": {
        currency: "TWD",
        currencySymbol: "NT$",
        initialBalance: 164800,
        weatherByDay: ["微涼多雲 21°C", "陰轉陣雨 20°C", "東北季風 19°C", "雨後初晴 22°C", "陰沉微雨 21°C", "強陣雨 18°C", "薄霧 18°C"],
        stationName: "台北轉運主線站",
        districtSouth: "城南大安區",
        newsOutlet: "都會即時新聞"
      },
      "首爾": {
        currency: "KRW",
        currencySymbol: "₩",
        initialBalance: 7850000,
        weatherByDay: ["晴朗微寒 14°C", "多雲轉陰 13°C", "晚風偏冷 11°C", "雨後清冷 12°C", "陰天 10°C", "驟雨 9°C", "濃霧 8°C"],
        stationName: "江南換乘站",
        districtSouth: "城南江南區",
        newsOutlet: "首爾日報快訊"
      },
      "東京": {
        currency: "JPY",
        currencySymbol: "¥",
        initialBalance: 865000,
        weatherByDay: ["秋涼多雲 17°C", "陰轉小雨 16°C", "晴轉多雲 15°C", "雨後清澈 18°C", "陰天 16°C", "深夜強雨 14°C", "微霧 13°C"],
        stationName: "新宿中央月台",
        districtSouth: "城南港區",
        newsOutlet: "東京都市速報"
      },
      "上海": {
        currency: "CNY",
        currencySymbol: "¥",
        initialBalance: 52400,
        weatherByDay: ["多雲 19°C", "陰轉陣雨 18°C", "微風 17°C", "雨後放晴 20°C", "陰天 18°C", "雷雨 16°C", "夜霧 15°C"],
        stationName: "人民廣場轉乘站",
        districtSouth: "城南徐匯區",
        newsOutlet: "申城即時報"
      }
    },
    jobs: {
      "上班族": {
        salaryLabel: "月薪入帳 — 企業營運部",
        salaryAmount: 24500,
        dailyExpenseLabel: "便利店午餐與咖啡",
        dailyExpenseAmount: -68
      },
      "自由設計師": {
        salaryLabel: "專案尾款 — 視覺設計委託",
        salaryAmount: 19800,
        dailyExpenseLabel: "咖啡館工作位消費",
        dailyExpenseAmount: -95
      },
      "物業與活動企劃": {
        salaryLabel: "月薪入帳 — 綜合項目策劃部",
        salaryAmount: 26200,
        dailyExpenseLabel: "場地勘查交通與簡餐",
        dailyExpenseAmount: -82
      },
      "研究生": {
        salaryLabel: "研究助學津貼",
        salaryAmount: 14200,
        dailyExpenseLabel: "校園餐廳與影印費",
        dailyExpenseAmount: -45
      }
    },
    relationshipLabels: {
      single: { label: "單身", linRelation: "剛搬來不久的鄰居／常偶遇的朋友" },
      ambiguous: { label: "曖昧中", linRelation: "近期互有好感的曖昧對象" },
      dating: { label: "穩定交往中", linRelation: "現任伴侶" },
      breakup: { label: "剛分手", linRelation: "剛和平分手的前任" }
    },
    realtimeEasterEgg: {
      startHour: 2,
      endHour: 4,
      text: "「你現實裡也還沒睡啊。」"
    },
    lastEndingGrudgeLines: {
      ending_4_imposter: "「上一次，你連自己的手機都守不住。這次睜大眼睛看清楚。」",
      ending_scapegoat: "「上一次，你替別人走進了那個地方。這次別再隨便相信眼淚。」",
      ending_silenced_ally: "「上一次，你親手封鎖了唯一願意把檔案交出來的人。新聞被壓下來了，滿意嗎？」",
      ending_7_bitter: "「上一次你改動了太多不該動的事，結果我們兩邊一起碎了。」",
      ending_6_next0300: "「上一次你改動了太多不該動的事，結果我們兩邊一起碎了。」",
      ending_8_reality: "「上次你切斷了連線，以為這樣就能安穩過日子……可你現在不還是回到這裡了嗎？」",
      ending_5_alt_lover: "「上次你跟著那個人走了，留下這裡一片空白。這次別再閉上眼睛。」",
      defaultLoop: "「又見面了，{{playerName}}。上一條時間線的餘溫還沒散呢。」"
    }
  },

  /* ========================================================================
     一、5 種未知聯絡人身份設定（World Seed 變數 A — 高度混淆偽裝設計）
     ======================================================================== */
  contactIdentities: {
    future_self: {
      id: "future_self",
      name: "未來的自己",
      code: "FUTURE_SELF",
      motive: "試圖阻止第 7 日（2026/12/09）的悲劇，避免自己在未來連同這條時間線一起消失。",
      style: "焦躁、冷酷、熟悉主角與妹妹阿念的童年隱私，偶爾急躁說漏嘴。",
      predictionAccurate: true,
      smearStrategy: "honest_anchor",
      rawTerminalLog: "[LOG] 殘影訊號重複率 99.4% // 來源節點：LOCAL_ECHO",
      reportSummary: "凌晨三點聯絡你的人，正是七天後在 T0 時間線失敗的你自己。他記得你與妹妹阿念的童年細節、預言精準且從未要求移轉權限，卻因極度焦躁而顯得冷酷。"
    },
    alt_lover: {
      id: "alt_lover",
      name: "另一條時間線的伴侶／前任",
      code: "ALT_LOVER",
      motive: "在三年前分叉的時間線曾與你深愛並失去你，企圖干預當前時間線將你拉回身邊。",
      style: "極度冷靜克制的 1209 倖存者口吻，以理性『保護論』隔離主角親近之人，僅在細節暴露 2023 年前的過時盲區。",
      predictionAccurate: false,
      smearStrategy: "smear_lin",
      rawTerminalLog: "[SIG] PHASE_DRIFT: -36M // FORK_2023",
      reportSummary: "凌晨三點聯絡你的人，是來自三年前分叉時間線的另世伴侶。他的公共事件預言出現細微偏差，並持續離間你與林知夏，只為在 12 月 9 日帶你跨越時間線。"
    },
    imposter: {
      id: "imposter",
      name: "企圖取代你的平行世界陌生人",
      code: "IMPOSTER",
      motive: "前三天提供精準日常預言騙取信任，第五天起誘導你回傳驗證碼，寫入並接管你的人生。",
      style: "異常冷靜、禮貌、像精密計算的引導者，使用系統同步術語並抹黑許嘉言。",
      predictionAccurate: true,
      smearStrategy: "smear_xu",
      rawTerminalLog: "[LOG] REQ: IDENTITY_WRITE // TARGET: LOCAL_AUTH_RING",
      reportSummary: "凌晨三點聯絡你的人，是企圖覆寫你人生的平行世界取代者。他在 Day 5 要求你回傳驗證碼，而 03:00 底層日誌記錄的正是奪權請求 REQ: IDENTITY_WRITE。"
    },
    desperate_shifter: {
      id: "desperate_shifter",
      name: "命運轉嫁者（絕望的家長）",
      code: "DESPERATE_SHIFTER",
      motive: "其重病孩子註定於 2026/12/09 03:00 成為 1209 週期犧牲者，遂企圖誘導你獨自踏入原事故點成為替死鬼。",
      style: "情緒極度真實哀傷、偶爾洩漏孩子相關語氣（易誤判為另世愛人），公共預言 100% 精準且不索取驗證碼（易誤判為未來自己）。",
      predictionAccurate: true,
      smearStrategy: "smear_dr_gu",
      rawTerminalLog: "[LOG] REQ: COORD_REDIRECT // RELAY: ST_ANN_WARD_09",
      reportSummary: "凌晨三點聯絡你的人，是一名為了救自己重病孩子而企圖轉嫁 1209 命運的絕望家長。他對你與阿念的童年一無所知、不嫉妒林知夏，Day 5 誘導你獨自前往的「避風港」正是聖安醫院紀錄中的 2023/12/09 原事故點。"
    },
    guilty_insider: {
      id: "guilty_insider",
      name: "贖罪的知情共犯（內部吹哨者）",
      code: "GUILTY_INSIDER",
      motive: "來自 7 天後，曾參與三年前 1209 靜默事故掩蓋，趁週期重疊傳回加密檔案，希望借你與宋清霧之手曝光真相阻止重演。",
      style: "使用技術術語、預言 100% 精準，且 Day 5 同樣要求透過 03:00 傳送代碼檔案（極易誤判為取代者！），偶爾流露深沉愧疚。",
      predictionAccurate: true,
      smearStrategy: "encourage_press",
      rawTerminalLog: "[LOG] REQ: LOG_MIRROR_OUT // TARGET: PRESS_DROP_1209",
      reportSummary: "凌晨三點聯絡你的人，是來自七天後、曾參與三年前 1209 掩蓋的內部吹哨者。雖然他同樣使用技術術語並要求你操作 03:00 傳送檔案，但底層日誌顯示的是外洩證據的 REQ: LOG_MIRROR_OUT（而非奪權），且他始終鼓勵你聯絡宋清霧曝光真相。"
    }
    ,
    origin_00: {
      id: "origin_00",
      name: "零號守鐘人・沈序（ORIGIN_00）",
      code: "ORIGIN_00 // 2023-12-09 原初架構師・沈序",
      predictionAccurate: true,
      reportSummary: "2023 年 12 月 9 日凌晨，北區神經網格 Project 0300 在失蹤的 63 分鐘（02:00–03:18）裡發生致命過載。當年你並非無辜路人，而是首席架構師沈序的核心助理、曾力推計畫並忽略前期警告的「第七位共犯」。03:00 過載波及聖安醫院兒科 402 號房病童阿樂時，你衝進機房接駁熔斷器導致心臟停跳 18 分鐘；沈序抹除全城對自己的記憶、將崩塌延後三年至 2026/12/09，自鎖 03:00 夾縫，並設下「安全閥記憶防火牆」——因此前幾周目他只能在失敗報告開頭以無名觀察者身份嘆息複盤，直到你建立足夠輪迴抗性。唯有集結面對原罪的現實夥伴、還原真名「沈序」、鎖定 GATE-09 並同步輸入 470918，才能走出停滯的三點，迎來 03:01 的破曉。"
    }
  },

  /* ========================================================================
     二、6 位常駐重要日常 NPC（完整檔案、隱藏數值、高壓期覆寫）
     ======================================================================== */
  npcs: {
    lin_zhixia: {
      id: "lin_zhixia",
      name: "林知夏",
      avatarChar: "夏",
      role: "公司鄰組 · 常一起買咖啡",
      surfaceTrait: "溫柔體貼、細心記住你的生活習慣",
      deepTrait: "內心缺乏安全感，高佔有欲，察覺隱瞞時會出現控制欲或冷暴力",
      speechStyle: "溫和、常用省略號與關心問句，深夜偶爾情緒外露",
      profileBio: "總記得我喝咖啡不加糖的習慣，連我加班沒吃飯都看得出來。平常說話溫溫柔柔的，但察覺我瞞她事情時會突然安靜下來。",
      initialStats: { affection: 62, trust: 48, possessiveness: 65, suspicion: 15, anomalyAwareness: 5 },
      anchorOverrides: {
        day5: {
          messages: [
            "「{{playerName}}，你現在方便看手機嗎？」",
            "「我剛剛在鏡子裡看見自己戴著婚戒，可我低頭看，手上根本是空的！」",
            "「我腦子裡全是我們大吵一架、然後你在雨夜裡失蹤的畫面……」",
            "「你老實告訴我，你手機裡半夜三點是不是有什麼東西？」"
          ]
        }
      }
    },
    zhou_yuan: {
      id: "zhou_yuan",
      name: "周予安",
      avatarChar: "安",
      role: "大學死黨",
      surfaceTrait: "嘴賤、務實、理性派，常吐槽你想太多",
      deepTrait: "極度重義氣，但私下隱瞞了一筆財務壓力；成為異常錨點時理性崩潰反差最強",
      speechStyle: "短句、口語化、常用語助詞與反問",
      profileBio: "認識十幾年的死黨，平常嘴最賤、最愛吐槽我想太多，但真遇到麻煩時從來沒掉過鏈子。最近好像手頭有點緊，問他都笑著帶過去。",
      initialStats: { affection: 60, trust: 50, possessiveness: 20, suspicion: 10, anomalyAwareness: 5 },
      anchorOverrides: {
        day5: {
          messages: [
            "「靠，別跟我裝傻了！{{playerName}}！」",
            "「我昨晚夢見你死了，細節清晰到我現在胃還在翻滾、剛在洗手間吐完！」",
            "「而且我剛翻相簿，發現我手機裡多了一段我們根本沒拍過的告別影片……」",
            "「影片裡的你穿著跟今天一模一樣的衣服。這鬼城市到底怎麼了？」"
          ]
        }
      }
    },
    xu_jiayan: {
      id: "xu_jiayan",
      name: "許嘉言",
      avatarChar: "言",
      role: "技術部前輩",
      surfaceTrait: "冷淡克制、公事公辦、重視效率與邊界感",
      deepTrait: "極度忠誠且敏銳，暗中掌握城市通訊異常與三年前 1209 舊檔；與宋清霧有過節",
      speechStyle: "簡潔、邏輯清晰、多用句號，極少使用表情符號",
      profileBio: "做事公私分明的前輩，回訊息一向簡短直接，對數據和系統異常紀錄特別敏感。聽說三年前在北區專案看過一批後來被封存的舊檔案。",
      initialStats: { affection: 42, trust: 45, possessiveness: 15, suspicion: 25, anomalyAwareness: 15 },
      anchorOverrides: {
        day5: {
          messages: [
            "「我剛才在辦公室失去意識十分鐘。」",
            "「醒來的時候，我發現自己在電腦上打了一整頁關於『第 {{attemptCount}} 次實驗失敗』的報告，可我完全沒印象寫過。」",
            "「字跡和行文邏輯確實是我自己的。{{playerName}}，那個凌晨三點聯繫你的人，恐怕不只有一個。」"
          ]
        }
      }
    },
    sister_nian: {
      id: "sister_nian",
      name: "阿念",
      avatarChar: "念",
      role: "親妹 · 住舊家附近",
      surfaceTrait: "古靈精怪、愛撒嬌但其實很細心，常跟哥哥要宵夜或報備近況",
      deepTrait: "與主角共享外人絕不知情的童年私密記憶（舊家陽台鐵盒裡的玻璃彈珠與手腕疤痕），是驗證對方身份的核心試金石",
      speechStyle: "輕快自然、偶爾帶點吐槽哥哥的語氣，焦急時會連發短句",
      profileBio: "在市區念大學兼職的親妹妹，住在舊家附近，平常嘴上愛吐槽我，其實最愛操心我有沒有按時吃飯。",
      initialStats: { affection: 78, trust: 52, possessiveness: 30, suspicion: 5, anomalyAwareness: 5 },
      anchorOverrides: {
        day5: {
          messages: [
            "「哥……你先別掛，我現在手一直在抖。」",
            "「我剛剛翻家裡的舊相簿，我們小時候在舊家陽台的合照裡……原本站在我旁邊的你，臉整個糊成一團黑的。」",
            "「而且我剛問媽你小時候摔傷手腕的事，媽竟然反問我：『你不是獨生女嗎？』」",
            "「哥，你快回我一句話，求你了。」"
          ]
        }
      }
    },
    dr_gu: {
      id: "dr_gu",
      name: "顧沉",
      avatarChar: "顧",
      role: "聖安醫院急診醫生",
      surfaceTrait: "溫和理性、說話條理分明，習慣從臨床睡眠與壓力角度分析問題",
      deepTrait: "表面常懷疑主角因壓力過大產生幻覺而動搖玩家，實則私下背負 2023/12/09 聖安醫院急診封存紀錄的愧疚，掌握死亡證明編號與事故點資料",
      speechStyle: "克制、專業、語氣平穩，被觸及三年前紀錄時會出現明顯停頓",
      profileBio: "之前失眠去聖安醫院看診認識的醫生，平時態度溫和有條理。但只要話題沾到 2023 年 12 月 9 日深夜醫院的舊事，他都會明顯停頓一下。",
      initialStats: { affection: 40, trust: 42, possessiveness: 10, suspicion: 30, anomalyAwareness: 12 },
      anchorOverrides: {
        day5: {
          messages: [
            "「{{playerName}}，我剛才在聖安醫院檔案庫整理病歷，發現了一件用醫學完全無法解釋的事。」",
            "「2023 年 12 月 9 日那份被封存的急診死亡紀錄，我明明記得上面寫的是別人……可我剛才重新打開，姓名欄竟然閃過你的名字。」",
            "「我甚至開始懷疑，當年簽下封存同意書的到底是不是我。你這幾天晚上到底收到什麼了？」"
          ]
        }
      }
    },
    reporter_song: {
      id: "reporter_song",
      name: "宋清霧",
      avatarChar: "宋",
      role: "認識的都市線記者",
      surfaceTrait: "犀利有魅力、消息靈通、擅長從新聞與商業權力縫隙裡挖出真相",
      deepTrait: "野心極大且不擇手段：低信任度下可能把主角的截圖賣上熱搜當誘餌；高信任度下則是曝光 1209 陰謀的最強拍檔",
      speechStyle: "乾脆俐落、帶點試探與玩味，掌握猛料時語氣極具壓迫感",
      profileBio: "以前在大報社跑深度報導，三年前追查 1209 事故後離職當獨立記者。消息很靈通、講話直接帶刺，跟許嘉言之間好像有點沒解開的舊心結。",
      initialStats: { affection: 45, trust: 38, possessiveness: 15, suspicion: 35, anomalyAwareness: 18 },
      anchorOverrides: {
        day5: {
          messages: [
            "「{{playerName}}，別跟我打太極了。」",
            "「我剛整理三年前 1209 靜默事故的錄音帶，雜訊裡清清楚楚出現了你的名字——可三年前你根本不在現場名單上！」",
            "「更離譜的是，我筆電裡多出一篇署名是我寫的報導草稿，發稿日期寫著後天，標題是你的名字。」",
            "「告訴我實話，凌晨三點到底誰在跟你聯絡？」"
          ]
        }
      }
    }
  },

  /* ========================================================================
     三、4 選 1 主線日常事件鏈（全面擴充 5 種聯絡人身份回應）
     ======================================================================== */
  storyArcs: {
    arc_bistro: {
      id: "arc_bistro",
      title: "城南爵士餐酒館之約",
      day1Hook: {
        npcId: "lin_zhixia",
        inviteMessage: "「對了，這週六晚上你有空嗎？我想帶你去{{districtSouth}}那家新開的爵士餐酒館，聽說位子難訂到要排一個月呢。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "城南爵士餐酒館晚餐（林知夏）", time: "19:00", location: "{{districtSouth}}", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "林知夏", handle: "@zhixia.lin", time: "2 小時前",
          body: "終於搶到城南爵士餐酒館的預約名額！希望這週六晚上不要下雨。",
          likes: 34, comments: ["周予安：哇，聽說那家超難訂！", "小晴：求分享探店照片～"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天是個不能走錯的關口。不管誰約你，明天傍晚千萬別踏進{{districtSouth}}，也推掉原定的晚飯。繞路回家，鎖好門窗待在室內。」",
        q1Label: "「為什麼明天不能去城南區？會發生什麼事？」",
        q1Answers: {
          future_self: "「城南路口會有一連串連鎖意外，重點不是你會立刻受傷，而是你在那裡會碰到一個不該見的人，把 12 月 9 日的導火線點燃。」",
          alt_lover: "「1209 共振會優先波及與你近距離接觸的親近對象。城南明晚有突發風險，為了林知夏的安全，取消那場晚餐是最理性的隔離。」",
          imposter: "「因為在 T0 時間線裡，你在那家餐廳丟失了一件關鍵隨身物品，後續所有麻煩都從那裡開始。不去是最安全的解法。」",
          desperate_shifter: "「明晚城南那邊會出事……我親眼看過那個現場的混亂，求你別過去，這對你一點好處都沒有。」",
          guilty_insider: "「城南明晚會有突發氣體警報與人潮疏散，有人會趁亂把追蹤標記塞進你身上。避開現場，別讓他們提前鎖定你。」"
        }
      },
      day3Butterfly: {
        objective: "傍晚 17:30，城南約會與資料袋交接同時逼近。決定是否聽從昨晚 03:00 的警告。",
        hostNpcId: "lin_zhixia",
        secondaryNpcId: "xu_jiayan",
        hostMessage: "「我已經快到城南餐廳了，外面風有點大，你出門了嗎？記得多穿件外套。」",
        secondaryMessage: "「城南分點有個小突發狀況，如果你剛好在附近可以順路幫我拿個資料袋；不方便的話我自己跑一趟。」",
        socialPost: {
          id: "d3_arc_post", author: "城南生活誌", handle: "@south_city_daily", time: "1 小時前",
          body: "剛剛城南爵士餐酒館那一帶消防車全出動了，還好只是虛驚一場！大家外出注意安全。",
          likes: 128, comments: ["路人甲：我剛就在旁邊吃飯，嚇死", "小魚：聽說沒人受傷太好了"]
        },
        options: [
          {
            id: "arc_bistro_cancel",
            label: "【聽從 03:00 警告，臨時取消約會並直接回家】",
            newTimeline: "T1",
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { lin_zhixia: { affection: -15, suspicion: 15 }, xu_jiayan: { trust: 5 } } },
            hostReply: "「……沒關係，既然你臨時有事就算了。我在寒風裡等了四十分鐘而已。只是，你最近是不是在躲我？」",
            secondaryReply: "「了解，我自己過去拿了。對了，我在餐廳隔壁封鎖線外撿到一個刻著奇怪時間編號的隨身碟，回頭給你看。」",
            newsHeadline: "【快訊】{{districtSouth}}餐酒館隔壁廚房氣體微洩，現場緊急疏散無人重傷",
            newsSummary: "今晚 19:15，{{districtSouth}}某熱門餐酒館相鄰廚房發生小型瓦斯管線外洩警報，消防迅速到場排除，現場無人受傷。",
            timelineLog: "Day 3 [T0 → T1]：取消城南餐酒館約會，避開氣體外洩疏散現場，與林知夏產生隔閡。"
          },
          {
            id: "arc_bistro_keep",
            label: "【無視警告，照常赴約並順路幫許嘉言拿資料】",
            newTimeline: "T0",
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { lin_zhixia: { affection: 15, trust: 5, suspicion: -5 }, xu_jiayan: { trust: 6 } } },
            hostReply: "「剛才隔壁突然響起氣體警報真的嚇死我了……幸好你就在身邊拉著我跑出來。謝謝你今天還是來了。」",
            secondaryReply: "「資料袋收到了，辛苦。聽說那邊剛發生氣體警報，你沒事就好。」",
            clueTitle: "疏散現場的紙條",
            clueText: "氣體警報疏散時，一名戴鴨舌帽的陌生人擦肩而過，外套口袋多出一張印字紙條：「T0 確認，還有四天。」",
            newsHeadline: "【快訊】{{districtSouth}}餐酒館隔壁廚房氣體微洩，食客緊急疏散",
            newsSummary: "今晚 19:15，{{districtSouth}}餐酒館相鄰建築發生小型氣體警報，無人重傷，現場於一小時後解除封鎖。",
            timelineLog: "Day 3 [維持 T0]：照常赴約城南餐酒館，疏散混亂中收到印有「T0 確認，還有四天」的紙條。"
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「呼……時間線動了，變成 T1。很好，至少你避開了城南的觸發點，雖然跟身邊的人鬧僵，但活下來比什麼都重要。留意 {{smearTargetName}}，他最近不太對勁。」",
          alt_lover: "「你取消了城南的行程，做得對。減少與親近之人的近距離接觸，能把 1209 共振對 {{smearTargetName}} 的波及降到最低。」",
          imposter: "「很好。T1 的穩定度下降了，但你現在更安全了。順帶一提，留意 {{smearTargetName}} 最近的異常。」",
          desperate_shifter: "「太好了……你避開了城南。你放心，只要一步步照著避開這些節點，12 月 9 日那天我們都能保住想保住的人。對了，別太聽信 {{smearTargetName}} 的診斷。」",
          guilty_insider: "「時間線偏移到 T1，他們暫時沒在城南鎖定你。接下來抓緊時間查證，可以多留意宋清霧那邊掌握的舊新聞。」"
        },
        T0: {
          future_self: "「你還是去了城南。你真是一點都沒變，永遠不撞南牆不回頭。既然留在了 T0，就更要盯緊身邊的 {{smearTargetName}}。」",
          alt_lover: "「你還是去見了她……（對方停頓數秒，撤回了一句未發完的字）我的意思是，接下來別再讓 {{smearTargetName}} 與阿念捲進來，距離 12 月 9 日越近，靠近你越危險。」",
          imposter: "「你還是去了。看來你比預估的更固執。無論如何，提防 {{smearTargetName}}，他正在把事情弄複雜。」",
          desperate_shifter: "「你居然還是去了城南……還好沒出大事。後面幾天拜託你聽我一次，千萬別再冒險了，尤其是別被 {{smearTargetName}} 誤導。」",
          guilty_insider: "「你照常赴約了，T0 軌跡沒有鬆動。既然如此，後天之前一定要把三年前的線索拼出來，別單獨面對。」"
        }
      }
    },

    arc_archive: {
      id: "arc_archive",
      title: "舊廈檔案室通宵盤點",
      day1Hook: {
        npcId: "xu_jiayan",
        inviteMessage: "「另外先說一聲，舊檔案室核對出少了一份 2023 年 12 月的卷宗。這週六傍晚你陪我去舊商廈八樓再清點一次。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "舊商廈八樓檔案室盤點（許嘉言）", time: "18:30", location: "{{city}}舊商業大廈 8F", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "都會老建築紀錄", handle: "@old_building_log", time: "3 小時前",
          body: "聽說市中心那棟建於八零年代的舊商廈下個月要翻新電力系統，最近電梯老是卡頓，晚上去加班的人記得走樓梯。",
          likes: 51, comments: ["上班族阿明：上禮拜才閃過一次燈超嚇人", "小雯：八樓檔案室冷氣聲音超大"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天是個不能走錯的關口。明天傍晚無論許嘉言怎麼催，千萬別踏進任何密閉舊樓，更別搭那部老商廈的電梯。推掉盤點，留在空曠處。」",
        q1Label: "「為什麼明晚不能進舊商廈和電梯？會出什麼事？」",
        q1Answers: {
          future_self: "「舊商廈明晚會突發停電，你跟許嘉言會被困在電梯裡二十分鐘。那段無訊號的時間會把第七天的事故徹底鎖死。」",
          alt_lover: "「那棟舊商廈 2023 年改建前的配電箱就有嚴重隱患，明晚會突發停電。密閉空間訊號遮蔽會放大 1209 干擾，別進去。」",
          imposter: "「T0 軌跡裡，那部老電梯明晚會突然斷電下墜半層。推掉盤點是最理性的避險選擇。」",
          desperate_shifter: "「那棟舊商廈明晚會停電出狀況……我不能看著你在密閉空間裡出事，聽我一句，明晚千萬別搭那部電梯。」",
          guilty_insider: "「八樓檔案室裡藏著三年前 1209 的殘缺底檔，明晚有人會故意切斷整棟樓的電源困住查帳的人。先避開電梯，別掉進他們的甕裡。」"
        }
      },
      day3Butterfly: {
        objective: "傍晚 17:30，許嘉言已在舊商廈樓下等你上樓盤點三年前的失蹤卷宗。決定是否聽從 03:00 的警告。",
        hostNpcId: "xu_jiayan",
        secondaryNpcId: "zhou_yuan",
        hostMessage: "「我已經到舊商廈一樓大廳了，檔案室鑰匙也領好了。你到哪了？上來一起搭電梯去八樓。」",
        secondaryMessage: "「欸你今晚真要跟許嘉言去那棟老商廈盤點喔？那邊剛才附近好像跳電了一次，你自己小心點。」",
        socialPost: {
          id: "d3_arc_post", author: "都會電力快訊", handle: "@city_power_alert", time: "45 分鐘前",
          body: "市中心舊商業大廈晚間發生區域跳電，據報有電梯一度暫停運行約二十分鐘，目前電力已恢復。",
          likes: 94, comments: ["路人：幸好沒出大事", "阿傑：這棟樓電路真的該換了"]
        },
        options: [
          {
            id: "arc_archive_cancel",
            label: "【聽從 03:00 警告，臨時推掉盤點不進舊商廈】",
            newTimeline: "T1",
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { xu_jiayan: { trust: -15, suspicion: 15 }, zhou_yuan: { affection: 5 } } },
            hostReply: "「……臨時說身體不適？好，我知道了。我一個人進電梯時剛好遇上停電，在漆黑裡卡了整整二十分鐘。{{playerName}}，你今天是不是提前知道會停電？」",
            secondaryReply: "「哇還好你沒進去！聽說剛才舊商廈真的停電卡電梯，許前輩出來臉色超難看。」",
            newsHeadline: "【快訊】{{city}}舊商業大廈變壓箱跳脫停電，電梯受困 20 分鐘後恢復",
            newsSummary: "今晚 19:05，{{city}}市中心一棟舊商業大廈突發區域停電，一名職員一度受困電梯二十分鐘，目前平安脫困。",
            timelineLog: "Day 3 [T0 → T1]：推掉舊商廈盤點避開電梯受困，許嘉言獨自受困二十分鐘並對你產生懷疑。"
          },
          {
            id: "arc_archive_enter",
            label: "【無視警告，照常進舊商廈與許嘉言搭電梯盤點】",
            newTimeline: "T0",
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { xu_jiayan: { trust: 8, affection: 10, suspicion: -5 }, zhou_yuan: { trust: 5 } } },
            hostReply: "「剛才電梯突然斷電停在五樓，二十分鐘完全沒訊號……還好你在場保持冷靜。對了，斷電那瞬間你手機螢幕好像自己亮了一下？」",
            secondaryReply: "「聽說你們剛才被困在電梯裡二十分鐘？！你沒事吧？快回家壓壓驚！」",
            clueTitle: "無訊號電梯內的神秘訊息",
            clueText: "舊商廈停電受困電梯二十分鐘期間，手機狀態列顯示「無服務」，螢幕卻亮起無來源字樣：「T0 確認，八樓缺頁的 1209 卷宗寫著你的名字。」",
            newsHeadline: "【快訊】{{city}}舊商業大廈突發停電，兩名職員受困電梯 20 分鐘脫困",
            newsSummary: "今晚 19:05，{{city}}舊商業大廈突發停電，兩名盤點人員一度受困電梯二十分鐘，所幸無人受傷。",
            timelineLog: "Day 3 [維持 T0]：與許嘉言一同受困停電電梯二十分鐘，無訊號狀態下螢幕閃現「T0 確認」異常字樣。"
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「時間線跳到 T1 了。你沒進那部電梯是對的，雖然許嘉言對你起了戒心，但至少避開了無訊號寫入。留意 {{smearTargetName}}。」",
          alt_lover: "「沒進舊商廈是正確判斷。另外，這幾天盡量避免和 {{smearTargetName}} 獨處，為了她的安全，保持距離。」",
          imposter: "「明智的決定。避開那次停電後，T1 的軌跡比預期更順暢。順帶一提，留意 {{smearTargetName}} 最近的舉動。」",
          desperate_shifter: "「還好你沒進那棟樓……你沒事我就放心了。接下來幾天別太信 {{smearTargetName}} 說的那些冰冷結論。」",
          guilty_insider: "「很好，你避開了停電陷阱。雖然許嘉言現在防著你，但宋清霧那邊應該也有 1209 舊檔的線索，試著跟她保持聯絡。」"
        },
        T0: {
          future_self: "「你還是進了那部電梯……在無訊號的黑暗裡收到那條訊息了吧？接下來盯緊 {{smearTargetName}}。」",
          alt_lover: "「你還是冒險進去了。既成事實無法回頭，但至少接下來幾天減少與 {{smearTargetName}} 接觸，避免共振擴散。」",
          imposter: "「你居然無視警告搭了那部電梯。既成事實留在 T0，那就更要提防 {{smearTargetName}} 節外生枝。」",
          desperate_shifter: "「你居然真的困在電梯裡二十分鐘……別再拿自己的安全開玩笑了，後面幾天拜託聽我的安排。」",
          guilty_insider: "「你看見電梯裡那句 1209 卷宗提示了吧？那就是他們三年前掩蓋掉的東西。準備好在後天之前查清真相。」"
        }
      }
    },

    arc_ferry: {
      id: "arc_ferry",
      title: "暴雨過海緊急合約",
      day1Hook: {
        npcId: "xu_jiayan",
        inviteMessage: "「週六下午有份急件合約要人搭渡輪過海到對岸碼頭簽收，我先暫定派你去，幫我空出下午那段時間。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "過海碼頭交接緊急合約（許嘉言指派）", time: "15:30", location: "{{city}}西岸渡輪碼頭", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "林知夏", handle: "@zhixia.lin", time: "3 小時前",
          body: "整理搬家紙箱翻出一堆以前的舊物，突然覺得心裡空空的……這週末有人有空陪我喝杯熱茶嗎。",
          likes: 29, comments: ["小晴：搬家真的最容易感傷，抱抱！", "周予安：需要搬重物再叫我"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天是個不能走錯的關口。明天下午千萬別搭船過海去碼頭，也絕不能在任何紙本或電子文件上落筆簽名。留在市區。」",
        q1Label: "「為什麼明天不能過海，還不准在文件上簽名？」",
        q1Answers: {
          future_self: "「明天午後海面會突發狂風暴雨封路，你會滯留對岸碼頭。更糟的是，那份合約一旦落筆，12 月 9 日的變數就會鎖死。」",
          alt_lover: "「西岸碼頭舊渡輪站在 2023 年就有濃霧封航紀錄，明晚強對流會切斷退路。別過海，也不要在任何文件上落筆。」",
          imposter: "「T0 軌跡裡，這份合約在交接過程中夾帶了條款陷阱，加上突發暴雨封航會讓你失聯。推掉是最安全的做法。」",
          desperate_shifter: "「明天下午海邊會有突發暴雨，碼頭路滑又封航……拜託別過海，也別簽下任何東西，我不想看到你出意外。」",
          guilty_insider: "「那份所謂的緊急合約是針對 1209 專案的轉移免責書，一旦你簽字就會成為法律上的責任承接人。絕不能簽名。」"
        }
      },
      day3Butterfly: {
        objective: "下午 15:30，渡輪碼頭即將開船，同時林知夏整理搬家舊物情緒低落。決定是否聽從 03:00 警告。",
        hostNpcId: "xu_jiayan",
        secondaryNpcId: "lin_zhixia",
        hostMessage: "「對岸碼頭的對接窗口剛確認了，合約袋在櫃檯。你準備出發搭船過海了嗎？記得親簽回執。」",
        secondaryMessage: "「我整理搬家紙箱整理到一半突然很沒力氣……你下午如果不忙的話，可以過來幫我順便聊聊天嗎？」",
        socialPost: {
          id: "d3_arc_post", author: "交通及海事快訊", handle: "@harbor_weather", time: "30 分鐘前",
          body: "受突發強對流影響，海面陣風驟增，往返西岸碼頭渡輪暫停航行並封閉部分聯外道路，大批乘客滯留碼頭。",
          likes: 215, comments: ["乘客：雨大到完全看不見海面", "阿偉：被困在碼頭大廳兩小時了"]
        },
        options: [
          {
            id: "arc_ferry_cancel",
            label: "【聽從 03:00 警告，推掉過海簽約留下陪林知夏】",
            newTimeline: "T1",
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { lin_zhixia: { affection: 18, trust: 6, suspicion: -8 }, xu_jiayan: { trust: -12, suspicion: 10 } } },
            hostReply: "「臨時說不方便過海？合約被迫改由快遞延後處理，這次交接我會如實記入考核。……不過剛才海面確實突然暴雨停航，你運氣倒是很好。」",
            secondaryReply: "「外面突然下好大的雨……謝謝你推掉外勤過來陪我整理東西，剛才心情真的好很多了。」",
            newsHeadline: "【快訊】突發強對流暴雨襲擊海港，西岸渡輪停航道路短暫封閉",
            newsSummary: "今日傍晚海面突降強暴雨並伴隨強陣風，往返西岸碼頭之渡輪緊急停航，多名商務人士滯留對岸。",
            timelineLog: "Day 3 [T0 → T1]：推掉過海簽約避開暴雨滯留，陪伴林知夏度過午後，遭到許嘉言職場扣分。"
          },
          {
            id: "arc_ferry_go",
            label: "【無視警告，照常搭船過海去碼頭交接合約】",
            newTimeline: "T0",
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { xu_jiayan: { trust: 8, affection: 6 }, lin_zhixia: { affection: -10, suspicion: 8 } } },
            hostReply: "「聽說渡輪停航你被困在對岸碼頭了？辛苦了，安全回到市區跟我報個平安。等等——你說合約簽名欄本來就已經簽好字了？這不可能。」",
            secondaryReply: "「沒關係，你工作比較重要。外面雨這麼大，你自己在碼頭小心別著涼了。」",
            clueTitle: "合約上早已存在的親筆簽名",
            clueText: "突發暴雨封路滯留西岸碼頭時，你拆開密封的合約袋，驚見末尾簽名欄早已用你的字跡寫著「{{playerName}}」，旁邊壓著「T0 — 12/09」。",
            newsHeadline: "【快訊】暴雨致西岸碼頭停航封路，旅客滯留兩小時後陸續疏運",
            newsSummary: "今日傍晚突發暴雨導致渡輪停航，聯外道路一度積水封閉，晚間雨勢趨緩後恢復通行。",
            timelineLog: "Day 3 [維持 T0]：過海遭遇暴雨滯留，拆開密封合約驚見簽名欄早已印有自己的筆跡與「T0」標記。"
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「時間線移到 T1 了。還好你沒上那班船，也沒碰那份合約。職場扣點分無所謂，保住主動權才重要。留意 {{smearTargetName}}。」",
          alt_lover: "「沒過海是明智的。……至於你下午陪了林知夏，我還是建議這幾天減少見面，1209 共振最容易波及身邊最親近的人。」",
          imposter: "「很好，沒有在多餘的文件上留下簽署紀錄，T1 很乾淨。順帶一提，近期留意一下 {{smearTargetName}} 的異常。」",
          desperate_shifter: "「你留在市區陪朋友了啊……很好，你跟身邊人感情這麼好，真讓人羨慕。對了，別太聽信 {{smearTargetName}} 的話。」",
          guilty_insider: "「你沒簽那份免責書，T1 出現了缺口。接下來去跟宋清霧聊聊三年前的北區舊檔，她手上有你需要的拼圖。」"
        },
        T0: {
          future_self: "「你還是過海了，而且看見簽名欄上提前出現的字跡了吧？這就是 T0 正在把你往第七天拖的證據。盯緊 {{smearTargetName}}。」",
          alt_lover: "「結果還是滯留碼頭了。別再讓外界情緒干擾判斷，接下來對 {{smearTargetName}} 保持必要距離。」",
          imposter: "「你還是拆開了那份合約。留在 T0 會讓後續變數變多，記住提防 {{smearTargetName}}。」",
          desperate_shifter: "「淋雨被困在碼頭一定很難受吧……下次拜託聽我的，我真的不想害你。」",
          guilty_insider: "「簽名欄已經提前出現你的字跡，代表 1209 的文件鏈已經套上來了。我們必須在 12 月 9 日前把內幕公開。」"
        }
      }
    },

    arc_party: {
      id: "arc_party",
      title: "舊同學婚前派對",
      day1Hook: {
        npcId: "zhou_yuan",
        inviteMessage: "「對了，大學同系的阿豪這週六晚上辦婚前派對，指名要拉你去喝兩杯，你可不准放我飛機啊。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "舊同學婚前派對（周予安同行）", time: "19:30", location: "{{city}}中環樓上酒吧", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "周予安", handle: "@yuan_zhou", time: "2 小時前",
          body: "阿豪居然都要結婚了，週六婚前派對準備把大學那幫老同學全部叫出來重聚！",
          likes: 43, comments: ["阿豪：週六不醉不歸！", "小琪：好久沒見大家了"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天是個不能走錯的關口。明晚能不去那場嘈雜的派對就別去；真去了，人聲裡無論誰叫你名字，千萬別回頭、也別答腔。」",
        q1Label: "「為什麼去派對連別人叫我名字都不能回頭？」",
        q1Answers: {
          future_self: "「那場派對混進了一個不屬於現在的人。一旦你在人聲鼎沸裡回頭應了他，你的現實記憶錨點會被他瞬間拉偏。」",
          alt_lover: "「高密度人群會加速 1209 記憶錯置，只要在現場回應不明呼叫就會鎖定軌跡。為了你和同行朋友的安全，不要出席。」",
          imposter: "「人多密集的環境訊號干擾極高，T0 軌跡裡你在派對與一名陌生賓客發生衝突。推掉聚會是最穩妥的方案。」",
          desperate_shifter: "「人多的地方太亂了，我怕你在現場遇到不該碰見的人……聽我的，明晚別去派對，待在家裡最安全。」",
          guilty_insider: "「他們派了外圍盯梢混進那場聚會確認你的動向。別去現場露面，免得提前打草驚蛇。」"
        }
      },
      day3Butterfly: {
        objective: "傍晚 17:30，周予安催你出門參加舊同學婚前派對，同時林知夏發訊息說自己有點微燒不適。決定如何行動。",
        hostNpcId: "zhou_yuan",
        secondaryNpcId: "lin_zhixia",
        hostMessage: "「兄弟，派對七點半開場，我已經在搭車去酒吧的路上了！你換好衣服出門了沒？」",
        secondaryMessage: "「咳……我下午回家量體溫好像有點微燒，頭昏昏的。你今晚是不是要跟周予安去派對？沒事，你去玩吧，我吃個退燒藥就睡了。」",
        socialPost: {
          id: "d3_arc_post", author: "大學同學群動態", handle: "@alumni_night", time: "40 分鐘前",
          body: "今晚婚前派對超熱鬧，不過中間有個沒看過的賓客突然在吧台邊情緒失控找人，保全請出去後才恢復正常。",
          likes: 62, comments: ["阿豪：嚇死，誰帶來的朋友啊？", "小琪：他一直在喊一個名字超詭異"]
        },
        options: [
          {
            id: "arc_party_cancel",
            label: "【聽從 03:00 警告，推掉派對買藥去照顧林知夏】",
            newTimeline: "T1",
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { lin_zhixia: { affection: 18, trust: 6, suspicion: -10 }, zhou_yuan: { affection: -10, suspicion: 8 } } },
            hostReply: "「靠，你居然臨時放我鳥！不過說真的，你沒來可能還比較好——剛才派對上有個完全不認識的怪人一直到處問『{{playerName}}來了沒』，最後還跟保全起衝突，整個現場亂成一團。」",
            secondaryReply: "「你真的推掉派對過來幫我買退燒藥和熱粥了……有你在旁邊，我感覺好多了，謝謝你。」",
            newsHeadline: "【地方花絮】市區樓上酒吧私人派對傳零星推擠，警方到場前已自行散去",
            newsSummary: "今晚一間酒吧舉行婚前派對期間，一名疑似走錯場地的陌生男子情緒激動拉扯賓客，隨後自行離去，無人受傷。",
            timelineLog: "Day 3 [T0 → T1]：推掉婚前派對改去照顧微燒的林知夏，兩人感情升溫；周予安回報派對出現找你的神秘怪客。"
          },
          {
            id: "arc_party_go",
            label: "【無視警告，照常跟周予安參加舊同學婚前派對】",
            newTimeline: "T0",
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { zhou_yuan: { affection: 12, trust: 6 }, lin_zhixia: { affection: -10, suspicion: 10 } } },
            hostReply: "「剛才那個穿黑大衣、突然抓住你手腕的傢伙到底是誰啊？！我問了阿豪跟所有同學，根本沒人認識他，他怎麼會知道你的小名？！」",
            secondaryReply: "「嗯，我吃藥準備睡了，你在派對玩得開心，早點回家。」",
            clueTitle: "派對上的陌生人與私密小名",
            clueText: "婚前派對吵雜人群中，一名完全陌生的賓客猛然抓住你的手腕，準確喊出只有極親密伴侶才知道的小名，低語：「T0……你怎麼還活著？」隨後瞬間消失。",
            newsHeadline: "【地方花絮】樓上酒吧私人派對短暫騷動，目擊者稱陌生男子離奇消失",
            newsSummary: "今晚市區一間酒吧舉辦私人聚會時發生短暫騷動，現場無人受傷，但多名賓客對該名突兀出現的訪客感到困惑。",
            timelineLog: "Day 3 [維持 T0]：參加婚前派對時遭陌生人緊抓手腕喊出私密小名並問「你怎麼還活著」，對方隨即消失。"
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「時間線移到 T1 了。還好你沒去那場派對，周予安說的那個怪人就是衝著你去的。接下來留意 {{smearTargetName}}。」",
          alt_lover: "「避開派對是對的。不過你去照顧 {{smearTargetName}} 仍有共振風險——這幾天盡量改用文字聯絡，別近距離接觸。」",
          imposter: "「避開了高雜訊現場，T1 的進程很順利。另外，留意一下 {{smearTargetName}} 最近的舉動。」",
          desperate_shifter: "「你去照顧發燒的朋友了啊，你果然是個很溫柔的人……謝謝你沒去派對。另外，別太依賴 {{smearTargetName}} 的說法。」",
          guilty_insider: "「很好，你沒在派對上被他們的人確認位置。這兩天抽空去跟宋清霧對一下三年前的舊報導。」"
        },
        T0: {
          future_self: "「你還是去了派對，還回頭理會了那個陌生人對吧？現在 T0 的裂縫被扯得更大了。盯緊身邊的 {{smearTargetName}}。」",
          alt_lover: "「派對上的干擾已經發生了，接下來別再讓 {{smearTargetName}} 或阿念單獨跟你見面，這是最穩妥的保護措施。」",
          imposter: "「你在派對上接觸了不該接觸的殘影。既然留在 T0，就更要提防 {{smearTargetName}}。」",
          desperate_shifter: "「那個陌生人沒傷到你吧？後面幾天千萬別再單獨走進人堆裡了。」",
          guilty_insider: "「你在派對上已經被標記了。時間不多，接下來必須把 1209 的所有紀錄匯集起來。」"
        }
      }
    }
    ,

    /* ---------- 新增劇本 5：居家滲透型（Day 2 晚爆發｜完全不用出門） ---------- */
    arc_midnight_parcel: {
      id: "arc_midnight_parcel",
      title: "門外無名牛皮紙包裹（居家滲透型）",
      archetype: "home_intrusion",
      burstDay: 2,
      day1Hook: {
        npcId: "sister_nian",
        inviteMessage: "「哥，你家那棟大樓最近是不是換了新保安？我剛聽朋友說前幾天有人半夜在樓梯間看到沒登記的外人。」",
        calendarEvent: {
          day: 2,
          time: "22:30",
          title: "管理處提醒：晚間大堂門禁例行檢修",
          location: "住處大堂",
          anomaly: false
        },
        socialPost: {
          id: "post_arc_parcel_d1",
          author: "北區住戶互助群",
          handle: "@north_residents",
          time: "40 分鐘前",
          body: "最近晚上收快遞要留意一下，有住戶反映門口出現沒貼快遞單的牛皮紙袋，保安查監控居然剛好斷訊兩分鐘……",
          likes: 34,
          comments: ["鄰居：太毛了吧，是惡作劇嗎？"],
          anomaly: false
        }
      },
      day2NightWarning: {
        warningMessage: "「別開防盜鏈以外的門——今晚你家門口出現了一個寫著你親筆字跡的無名牛皮紙包裹。聽我的：立刻戴上手套拆開，把裡面的舊磁條卡剪斷銷毀，千萬別交給物業或報警。」",
        q1Label: "追問：你怎麼知道我家門口有包裹？裡面到底是什麼？",
        q1Answers: {
          future_self: "「因為原軌跡裡你把它原封不動交給了管理處，結果保安室的掃描機當場觸發 1209 殘留頻率，你在警署被扣留到天亮。」",
          alt_lover: "「裡面裝著三年前不該被翻出來的舊物證。聽話，趁現在沒人看見，照我說的處理掉。」",
          imposter: "「那張磁條卡連著你原本的門禁與裝置驗證備份。只要你親手銷毀它，就不會再有人追蹤到你。」",
          desperate_shifter: "「我也是剛收到異常提示。那東西留在門口會引來麻煩，信我一次，照做就對了。」",
          guilty_insider: "「那是當年北區機房外洩出來的實體備份卡，已經被盯上了。如果落進不對的人手裡，我們都會被滅口。」"
        }
      },
      day3Butterfly: {
        objective: "家門口出現寫著自己筆跡的無名牛皮紙包裹——決定要照 03:00 指令主動拆毀、完全不碰丟棄，還是帶給許嘉言查驗。",
        hostNpcId: "xu_jiayan",
        secondaryNpcId: "zhou_yuan",
        hostMessage: "「{{playerName}}，你剛說家門口出現一個寫著你自己筆跡、卻沒貼快遞單的牛皮紙包裹？先別亂碰裡面的磁條或晶片，拿來給我掃描一下比較安全！」",
        secondaryMessage: "「靠，半夜家門口放沒寄件人的包裹也太陰間了吧？要不直接叫大堂保安調監控報警處理？」",
        socialPost: {
          id: "post_arc_parcel_d3",
          author: "大堂保安值班通報",
          handle: "@building_sec",
          time: "剛剛",
          body: "本廈昨晚 22:40 至 22:45 走廊監控因瞬間電壓波動遺失畫面，請住戶留意門窗安全。",
          likes: 18,
          comments: ["住戶：怎麼又是這五分鐘斷訊？"],
          anomaly: true
        },
        options: [
          {
            id: "arc_parcel_obey",
            label: "【照 03:00 指令行動】戴手套拆開包裹並銷毀裡面的物件（主動操作）",
            playerText: "「我剛照自己的判斷把包裹拆開處理掉了，裡面只是一張奇怪的廢卡，沒事了。」",
            npcReply: "「……你直接把物證銷毀了？如果那張卡跟 1209 機房有關，我們可能錯過了最直接的線索。」",
            followDirective: true,
            timelineShift: "T1",
            effects: { trustContact: 12, timelineStability: -8, anomalyLevel: 10, npc: "xu_jiayan", trust: -8 }
          },
          {
            id: "arc_parcel_defy",
            label: "【違抗指令／反其道而行】原封不動抱去交給管理處與許嘉言追查",
            playerText: "「我沒照那條訊息做——我把包裹原封不動保留下來，現在帶去核查來源。」",
            npcReply: "「幹得好，別輕信半夜的匿名指令。我馬上幫你檢驗這份牛皮紙袋上的墨水與磁條紀錄。」",
            followDirective: false,
            timelineShift: "T0",
            effects: { trustContact: -12, timelineStability: 6, anomalyLevel: 6, npc: "xu_jiayan", trust: 6 }
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「你拆開並處理掉它了。很好，至少今晚不會有警車停在你樓下。」",
          alt_lover: "「乖，把那些多餘的雜訊清乾淨了。接下來這幾天，照我說的做就夠了。」",
          imposter: "「……漂亮。那份原始憑證備份一消失，這邊的門就徹底向我敞開了。」",
          desperate_shifter: "「謝謝你照做。少了一道不必要的查核，對你我都好。」",
          guilty_insider: "「幸好你銷毀得夠快，他們剛才已經派人來查這棟樓的包裹流向了。」"
        },
        T0: {
          future_self: "「你居然還是把包裹交出去了……好吧，準備承受接下來連鎖反應的代價。」",
          alt_lover: "「你為什麼總是不聽勸？讓外人插手只會把我們拖進更混亂的局面。」",
          imposter: "「……呵，戒心還挺重。沒關係，距離 12 月 9 日還有時間。」",
          desperate_shifter: "「你把東西交給外人查了？……算了，這只會讓事情變得更棘手。」",
          guilty_insider: "「你沒銷毀它？如果讓許嘉言讀出裡面的 1209 編號，倒也未必全是壞事……」"
        }
      }
    },

    /* ---------- 新增劇本 6：數碼金融危機型（Day 2–3 爆發｜銀行與日曆雙異常） ---------- */
    arc_bank_freeze: {
      id: "arc_bank_freeze",
      title: "N-1209 三萬元異常入帳（數碼金融危機型）",
      archetype: "digital_finance",
      burstDay: 3,
      crossAppInjection: {
        bankTx: {
          id: "tx_n1209_mystery",
          title: "不明轉帳入帳 [REF: N-1209]",
          date: "12/05 03:00",
          memo: "無匯款人帳號・系統異常入帳",
          amount: "+HK$ 30,000",
          positive: true,
          anomaly: true
        },
        calendarEvent: {
          day: 3,
          time: "23:00",
          title: "陌生酒店預訂確認：北岸海景大酒店 1209 號房（已預付）",
          location: "北岸海景大酒店",
          anomaly: true
        }
      },
      day1Hook: {
        npcId: "zhou_yuan",
        inviteMessage: "「對了兄弟，你最近網銀有沒有收到什麼莫名其妙的簡訊驗證碼？我昨天莫名收到一封境外登入提醒，嚇得我趕緊改密碼。」",
        calendarEvent: {
          day: 2,
          time: "15:00",
          title: "銀行信用卡帳單結算日",
          location: "線上銀行",
          anomaly: false
        },
        socialPost: {
          id: "post_arc_bank_d1",
          author: "財經速報",
          handle: "@fin_alert_hk",
          time: "1 小時前",
          body: "【資安提醒】近期出現多起來源標註『N-1209』之異常測試入帳，警方呼籲市民切勿私下轉出不明款項，以免觸發洗錢凍結。",
          likes: 112,
          comments: ["網友：天上掉下來的三萬塊誰敢動啊？"],
          anomaly: false
        }
      },
      day2NightWarning: {
        warningMessage: "「明天上午你的銀行 App 會憑空入帳一筆標註『N-1209』的 $30,000，日曆也會多出一間你從未訂過的酒店紀錄。聽清楚：千萬別報警，也別讓銀行凍結戶口——立刻把這筆錢原封不動轉去指定中轉戶口，否則天黑前你會被當成嫌疑人帶走。」",
        q1Label: "追問：這筆 N-1209 的 $30,000 是誰轉的？為什麼不准報警？",
        q1Answers: {
          future_self: "「那是三年前 1209 封口費流水的殘留測試款，一旦報警凍結，銀行反洗錢系統會直接鎖死你整部手機和所有聯絡管道到明天凌晨。」",
          alt_lover: "「那是這座城市給你設下的局。別去跟警察和銀行糾纏，把錢轉走就能立刻脫身。」",
          imposter: "「只要你親手完成那筆異常轉帳，系統就會自動把你的金融與身分驗證綁定移交給安全節點，沒人查得到你。」",
          desperate_shifter: "「我需要那筆通道確認碼保持開啟。聽話，把錢轉出，別去碰警署。」",
          guilty_insider: "「那筆 N-1209 是當年掩蓋 1209 黑金洗錢系統刻意塞進來的誘捕款！銀行端的風控後門早被高層接管，你若走官方凍結只會觸發強行鎖機並清空日誌——把錢原封不動轉往我指定的離線對帳中轉節點，才能把這筆帳本雜湊完整備份下來！」"
        }
      },
      day3Butterfly: {
        objective: "銀行突現來源『N-1209』的 $30,000 異常入帳，日曆也憑空多出陌生酒店預訂——決定要依指令私下轉出款項，或立刻通報銀行報案凍結。",
        hostNpcId: "reporter_song",
        secondaryNpcId: "xu_jiayan",
        hostMessage: "「{{playerName}}！我剛查到一批標註『N-1209』的黑金異常流水，竟然有一筆 $30,000 在凌晨三點打進了你的戶口！你千萬別私下轉出去，一轉就會被當成洗錢共犯！」",
        secondaryMessage: "「我這邊也看到你的日曆憑空同步了一間『北岸海景大酒店 1209 房』預訂，登入裝置序號跟你這支手機完全一樣……你確定沒被盜號？」",
        socialPost: {
          id: "post_arc_bank_d3",
          author: "城市突發快訊",
          handle: "@city_flash_news",
          time: "15 分鐘前",
          body: "多名市民反映今晨帳戶出現來源標註『N-1209』之異常大額入帳，警方反詐騙中心已介入調查。",
          likes: 438,
          comments: ["網友：N-1209？又是三年前那個代號？"],
          anomaly: true
        },
        options: [
          {
            id: "arc_bank_obey",
            label: "【照 03:00 指令行動】不報警，立刻將 $30,000 轉出至指定中轉戶口",
            playerText: "「我沒報警，剛才已經先把那筆 N-1209 的 $30,000 轉出清空了。」",
            npcReply: "「你竟然真的轉出去了？！那條黑金流水的源頭追蹤碼剛剛瞬間斷線了，你到底在聽誰的？」",
            followDirective: true,
            timelineShift: "T1",
            effects: { trustContact: 12, timelineStability: -10, anomalyLevel: 12, npc: "reporter_song", trust: -10 }
          },
          {
            id: "arc_bank_defy",
            label: "【違抗指令／主動報案】立刻截圖留證並向銀行申請凍結該筆 N-1209 款項",
            playerText: "「我拒絕私下轉帳，已經把 N-1209 流水截圖留證並通報銀行凍結這筆異常款項。」",
            npcReply: "「明智的決定！這筆錢跟三年前 1209 的掩蓋經費絕對脫不了關係，截圖千萬收好！」",
            followDirective: false,
            timelineShift: "T0",
            effects: { trustContact: -10, timelineStability: 6, anomalyLevel: 6, npc: "reporter_song", trust: 10 }
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「錢轉出去了。暫時躲過了今晚的風控鎖機，但後面的波動會更大。」",
          alt_lover: "「這樣才對。別讓無關的警察和記者把你纏住。」",
          imposter: "「……幹得好。金融與裝置授權鏈已經鬆動，比我預計的還順利。」",
          desperate_shifter: "「很好，通道沒被凍結。離 12 月 9 日又近了一步。」",
          guilty_insider: "「幹得好，中轉對帳節點已經在系統清除前把『N-1209』完整雜湊抄下來了，你也躲過今晚的強制風控鎖機。」"
        },
        T0: {
          future_self: "「你選擇了通報凍結……準備應付銀行與警方的連環問話吧。」",
          alt_lover: "「你總是寧可相信陌生人也不肯信我。現在整條線都被你攪亂了。」",
          imposter: "「……真麻煩，居然主動申請凍結。看來得換個方式撬開你的防備。」",
          desperate_shifter: "「你居然報案凍結了……別後悔，時間已經不多了。」",
          guilty_insider: "「……我都警告過別走銀行官方凍結了！高層觸發風控鎖死你整整四個小時的手機，我們今晚少了一步重要佈署……」"
        }
      }
    },

    /* ---------- 新增劇本 7：失憶空白兩小時型（Day 3 下午爆發｜主動引誘折返醫院） ---------- */
    arc_blackout_2h: {
      id: "arc_blackout_2h",
      title: "空白的兩小時與醫院訪客證（失憶引誘型）",
      archetype: "blackout_lure",
      burstDay: 3,
      day1Hook: {
        npcId: "dr_gu",
        inviteMessage: "「{{playerName}}，這幾天如果覺得記憶偶爾斷片、或者突然記不起剛剛去過哪裡，別硬撐，記得跟我說一聲。」",
        calendarEvent: {
          day: 3,
          time: "14:00",
          title: "（空白時段 — 14:00 至 16:00 無行程紀錄）",
          location: "未知",
          anomaly: false
        },
        socialPost: {
          id: "post_arc_blackout_d1",
          author: "聖安醫院醫護匿名版",
          handle: "@stann_med",
          time: "2 小時前",
          body: "最近夜班走廊 B1 儲物區燈光老是閃，今天下午還看到有人拿著過期訪客證匆匆跑出去……",
          likes: 47,
          comments: ["護理師：該不會又是 1209 那區吧？"],
          anomaly: false
        }
      },
      day2NightWarning: {
        warningMessage: "「明天下午你會憑空失去兩小時的記憶，醒來時口袋裡會多出一張聖安醫院訪客證。聽我說：千萬別告訴顧沉實情，並且今晚天黑前務必獨自折返聖安醫院 B1 儲物櫃 09 號，把你遺落在裡面的東西親手拿回來。」",
        q1Label: "追問：我這兩小時在聖安醫院到底做了什麼？儲物櫃裡是什麼？",
        q1Answers: {
          future_self: "「你在短暫失神時把最關鍵的 1209 時間校準紀錄鎖進了 B1 儲物櫃。如果不拿回來，明天它就會被院方當廢品清掉。」",
          alt_lover: "「那是你潛意識裡替我們留下的東西。別讓顧沉插手，一個人去 B1 把它拿回來。」",
          imposter: "「儲物櫃裡有你剛才忘記帶走的證件備份與門禁紀錄。今晚獨自去 B1 拿回來，對你最安全。」",
          desperate_shifter: "「那裡面放著能救命的關鍵檔案。別跟顧沉說，天黑前一個人去 B1 09 號櫃取出來。」",
          guilty_insider: "「那是三年前 1209 急診室流出的原始紙本複印件！顧沉身邊有院方眼線，一定要趁清理前取回。」"
        }
      },
      day3Butterfly: {
        objective: "回神時已過了兩小時，口袋莫名多出一張聖安醫院訪客證——決定要依 03:00 指令獨自折返 B1 儲物櫃並隱瞞顧沉，或直接向顧沉坦白查明真相。",
        hostNpcId: "dr_gu",
        secondaryNpcId: "lin_zhixia",
        hostMessage: "「{{playerName}}？你剛才臉色蒼白地從聖安醫院急診走廊倉皇跑出去，我叫了你三聲你都沒回頭！你現在人在哪裡，剛剛這兩小時到底發生了什麼事？」",
        secondaryMessage: "「{{playerName}}，我下午三點打了兩通電話給你都顯示無法接通，你還好嗎？別一個人亂跑喔。」",
        socialPost: {
          id: "post_arc_blackout_d3",
          author: "聖安醫院內部公告",
          handle: "@stann_notice",
          time: "30 分鐘前",
          body: "本院 B1 舊儲物區今晚 20:00 起進行電路封閉檢修，非值班人員切勿獨自進入。",
          likes: 21,
          comments: ["員工：B1 門禁卡機好像壞了，進去容易被反鎖。"],
          anomaly: true
        },
        options: [
          {
            id: "arc_blackout_obey",
            label: "【照 03:00 指令行動】對顧沉隱瞞實情，天黑前獨自折返聖安醫院 B1 儲物櫃",
            playerText: "「沒事顧醫師，剛才是我認錯人走錯樓層了，不用擔心。」（你收起訪客證，獨自折返聖安醫院 B1。）",
            npcReply: "「……你的語氣不對勁。如果你真的有事瞞著我，千萬別一個人去 B1 舊儲物區。」",
            followDirective: true,
            timelineShift: "T1",
            effects: { trustContact: 12, timelineStability: -10, anomalyLevel: 14, npc: "dr_gu", trust: -10 }
          },
          {
            id: "arc_blackout_defy",
            label: "【違抗指令／拒絕獨自赴險】不去 B1 儲物櫃，直接把訪客證拍給顧沉求助核查",
            playerText: "「顧醫師，我完全不記得過去這兩小時發生了什麼，口袋卻多了這張訪客證——我不會獨自去 B1，你能幫我調急診走廊紀錄嗎？」",
            npcReply: "「幸好你沒有一個人折返 B1！你待在原地別動，我立刻幫你核對剛才這兩小時的急診進出紀錄。」",
            followDirective: false,
            timelineShift: "T0",
            effects: { trustContact: -12, timelineStability: 8, anomalyLevel: 6, npc: "dr_gu", trust: 12 }
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「你從 B1 帶出來了。雖然記憶缺口擴大了一點，但至少東西還握在你手裡。」",
          alt_lover: "「你果然還是聽了我的話一個人去拿回來了。這樣就沒人能干擾我們。」",
          imposter: "「……B1 沒有監控死角，你剛才在儲物櫃前留下的指紋與語音，真是幫了大忙。」",
          desperate_shifter: "「很好，你去過 B1 了……座標頻率已經對上了一半。」",
          guilty_insider: "「你把 1209 的影本從 B1 拿出來了！太好了，院方明早就會徹底銷毀那一區。」"
        },
        T0: {
          future_self: "「你沒去拿儲物櫃裡的東西……明早它就會被徹底清掉，我們少了一張底牌。」",
          alt_lover: "「你寧願把這件事告訴那個醫生也不肯信我……你真讓我傷心。」",
          imposter: "「……居然沒上鉤跑回 B1？看來你比我想像中更難騙。」",
          desperate_shifter: "「你向顧沉攤牌了？……麻煩了，醫院那邊一定會盯緊你。」",
          guilty_insider: "「你沒去 B1 取件反而找了顧沉……希望他還記得三年前的良心。」"
        }
      }
    },

    /* ---------- 新增劇本 8：匿名群組輿論引爆型（Day 4 爆發｜暗號測試 vs 反咬指控） ---------- */
    arc_group_hunt: {
      id: "arc_group_hunt",
      title: "匿名群組 1209 點名獵巫（輿論引爆型）",
      archetype: "social_witchhunt",
      burstDay: 4,
      day1Hook: {
        npcId: "lin_zhixia",
        inviteMessage: "「{{playerName}}，今天手機一直跳出奇怪的匿名群組邀請連結，我直接刪掉了，你也別亂點喔。」",
        calendarEvent: {
          day: 4,
          time: "13:00",
          title: "社群匿名爆料熱搜預警",
          location: "動態牆 / 匿名群組",
          anomaly: false
        },
        socialPost: {
          id: "post_arc_hunt_d1",
          author: "吃瓜匿名牆",
          handle: "@anon_city_wall",
          time: "25 分鐘前",
          body: "聽說這週有人準備把三年前 1209 靜默案的內部名單直接丟上群組，點名好幾個當年的知情者……",
          likes: 205,
          comments: ["網友：真的假的？卡一個吃瓜！"],
          anomaly: false
        }
      },
      day2NightWarning: {
        warningMessage: "「接下來兩天內，動態牆與匿名群組會有人貼出半塗黑的 1209 紀錄，公開點名你和身邊兩位朋友。聽我的指令：立刻在公開動態裡主動發出一句特定暗號『#1209-ZERO-CHECK』釣出幕後發帖者，或者直接公開點名反咬宋清霧自導自演！」",
        q1Label: "追問：在公開動態發暗號不會立刻暴露我的身分嗎？",
        q1Answers: {
          future_self: "「如果不主動發這句暗號覆蓋熱搜，不到兩小時你的真實住址就會被匿名帳號肉搜曝光。」",
          alt_lover: "「趁這個機會把那些愛管閒事的朋友徹底推開。只要他們跟你翻臉，就不會被 1209 波及。」",
          imposter: "「發送『#1209-ZERO-CHECK』能讓系統自動鎖定匿名發帖者的 IP，順便把你從名單裡洗白。」",
          desperate_shifter: "「照我說的把視線轉移到記者身上，這幾天你必須保持孤身一人。」",
          guilty_insider: "「發送『#1209-ZERO-CHECK』是當年北區內部的緊急驗證碼，能逼幕後刪帖水軍暫停行動！」"
        }
      },
      day3Butterfly: {
        objective: "匿名帳號貼出半塗黑的 1209 紀錄並點名你與兩位夥伴——決定要照 03:00 指令發送暗號／反咬朋友，或選擇冷靜沉默並私下聯手查證。",
        hostNpcId: "reporter_song",
        secondaryNpcId: "lin_zhixia",
        hostMessage: "「{{playerName}}！匿名牆剛爆出一張半塗黑的 1209 紀錄，直接把你、我還有許嘉言的名字都掛上去了！千萬別在公開動態回任何奇怪的暗號，那是釣魚定位陷阱！」",
        secondaryMessage: "「{{playerName}}，動態牆上那個點名你的匿名帳號是怎麼回事？！我好擔心你，千萬別衝動跟網友對罵！」",
        socialPost: {
          id: "post_arc_hunt_d3",
          author: "ARCHIVE_LEAK_1209",
          handle: "@zero_leak_1209",
          time: "3 分鐘前",
          body: "【1209 靜默事故未公開名單（半塗黑）】涉事終端持有者：{{playerName}}、關聯節點：許██、宋██。三年前消失的 180 秒，誰還在裝睡？",
          likes: 942,
          comments: ["網友 A：臥槽這名字好眼熟！", "網友 B：真有人在查 1209？"],
          anomaly: true
        },
        options: [
          {
            id: "arc_hunt_obey",
            label: "【照 03:00 指令行動】在公開動態發出暗號『#1209-ZERO-CHECK』並反咬宋清霧炒作",
            playerText: "「我決定先發制人——剛剛直接在公開動態發了『#1209-ZERO-CHECK』，把矛頭引開了。」",
            npcReply: "「你竟然當眾發了釣魚暗號還反咬我炒作？！你知不知道你剛剛直接把自己的即時定位送給幕後黑手了？！」",
            followDirective: true,
            timelineShift: "T1",
            effects: { trustContact: 12, timelineStability: -10, anomalyLevel: 14, npc: "reporter_song", trust: -15 }
          },
          {
            id: "arc_hunt_defy",
            label: "【違抗指令／冷靜拆招】拒發暗號也不反咬朋友，私下與宋清霧核對匿名帳號來源",
            playerText: "「我不打算跳進那個暗號陷阱，也不會反咬你。我們私下查清這個匿名帳號是誰在操控。」",
            npcReply: "「太好了，你沒被帶節奏！我剛比對了發帖時間戳，這帳號根本是為了離間我們而開的。」",
            followDirective: false,
            timelineShift: "T0",
            effects: { trustContact: -12, timelineStability: 8, anomalyLevel: 6, npc: "reporter_song", trust: 12 }
          }
        ]
      },
      day3NightOpening: {
        T1: {
          future_self: "「熱搜暫時被壓下去了，但你和身邊人的裂痕也徹底拉開了。」",
          alt_lover: "「做得好。少了那些人的打擾，接下來就只剩我們兩個了。」",
          imposter: "「……『#1209-ZERO-CHECK』驗證回傳成功。你的即時定位與社群孤立進度都達標了。」",
          desperate_shifter: "「輿論已經徹底亂了，沒人會再留意你 12 月 9 日的行蹤。」",
          guilty_insider: "「緊急驗證碼生效了，對面的刪帖機器人暫時停手了——只是代價比我預想的還大。」"
        },
        T0: {
          future_self: "「你沒發那個暗號……接下來匿名水軍會把你的聯絡方式翻出來，自己小心。」",
          alt_lover: "「你居然選擇護著那個外人記者，而不是聽我的話……」",
          imposter: "「……居然沒發暗號自投羅網？好吧，算你反應快。」",
          desperate_shifter: "「你不肯照做？那後面的麻煩你只能自己扛了。」",
          guilty_insider: "「你選擇聯手私查而不是硬碰硬？也許這樣反而能保住隊友的信任。」"
        }
      }
    }
  },

  /* ========================================================================
     四、6 位 NPC 獨立隨機日常開場池（Day 1 / Day 2 / Day 4 各 3 選 1）
     ======================================================================== */
  npcDailyPools: {
    lin_zhixia: {
      day1: [
        {
          id: "lin_d1_cat",
          messages: [
            "「早安，昨晚又熬夜了嗎？我凌晨帶家裡領養的那隻橘貓去急診，回來時看到你三點多還顯示在線上。」",
            "「還好醫生說牠只是吃太急腸胃炎，現在已經乖乖在窩裡睡著了。」"
          ],
          replies: [
            { id: "lin_d1_cat_r1", text: "「辛苦你了，貓咪沒事就好！我也是一時失眠。」", npcReply: "「謝謝關心呀，你今天也記得找時間補眠喔。」", effects: { npc: "lin_zhixia", affection: 10, trust: 6, anomalyLevel: -5 } },
            { id: "lin_d1_cat_r2", text: "「沒事就好，你半夜一個人跑急診也早點休息吧。」", npcReply: "「嗯，剛泡了杯熱洋甘菊茶，有空再聊。」", effects: { npc: "lin_zhixia", affection: 6, trust: 4 } }
          ]
        },
        {
          id: "lin_d1_harbor",
          messages: [
            "「早安！昨天傍晚下班我一個人去海傍散步看渡輪，順手幫你帶了杯不加糖的深焙黑咖啡放桌上。你以前不是最愛北街口那家烘焙坊的豆子嗎？……啊，我忘記那家三年前冬天就收掉了。」",
            "「話說你昨晚很晚才睡嗎？半夜三點多好像看到你上線了一下。」"
          ],
          replies: [
            { id: "lin_d1_harbor_r1", text: "「海傍晚上風很大吧，下次想去散步可以叫我一起。」", npcReply: "「好呀！那我下次提前發訊息給你。」", effects: { npc: "lin_zhixia", affection: 12, trust: 5, anomalyLevel: -5 } },
            { id: "lin_d1_harbor_r2", text: "「昨晚醒了一下看時間而已，沒什麼事。」", npcReply: "「……嗯，最近氣溫降了，半夜起來別著涼喔。」", effects: { npc: "lin_zhixia", affection: 3, suspicion: 4 } }
          ]
        },
        {
          id: "lin_d1_office",
          messages: [
            "「早安，剛進公司就被通知我們組又要調動主管，大家一早就人心惶惶的……先幫你泡了不加糖的熱黑咖啡，你以前總嫌北街口那家關掉之後再也喝不到這個味道——咦，我好像記岔了，當我沒說。」",
            "「對了，你昨晚三點多還醒著嗎？該不會也在煩工作的事吧？」"
          ],
          replies: [
            { id: "lin_d1_office_r1", text: "「人事變動最磨人了，下班想吐槽隨時打給我。」", npcReply: "「有你這句話就安心多了，等我撐過今天！」", effects: { npc: "lin_zhixia", affection: 10, trust: 8 } },
            { id: "lin_d1_office_r2", text: "「先觀望一下吧，別太快給自己壓力。」", npcReply: "「嗯，希望不要影響到我手上的專案就好。」", effects: { npc: "lin_zhixia", affection: 4, trust: 4, anomalyLevel: -5 } }
          ]
        }
      ],
      day2: [
        {
          id: "lin_d2_dessert",
          messages: [
            "「剛路過甜品店順手多買了一份栗子千層，留給你明天吃。」",
            "「對了……你昨天好像有點心不在焉，是不是有什麼事沒告訴我？」"
          ],
          replies: [
            { id: "lin_d2_des_r1", text: "「其實我收到了一些很奇怪的半夜簡訊，還沒搞清楚是誰。」", npcReply: "「怪簡訊？你沒事吧……如果對方再騷擾你，一定要告訴我，別自己扛著。」", effects: { npc: "lin_zhixia", trust: 12, affection: 6, suspicion: -5 } },
            { id: "lin_d2_des_r2", text: "「沒什麼，就工作上比較累而已。」", npcReply: "「……好吧，你不想說我也不逼你。只是我不想總是最後一個知道的人。」", effects: { npc: "lin_zhixia", suspicion: 10, affection: -4 } }
          ]
        },
        {
          id: "lin_d2_ticket",
          messages: [
            "「剛才整理書架，從一本舊小說裡掉出兩張去年看午夜場的電影票根，差點都忘了我們看過那部片。」",
            "「不過你這兩天回覆訊息好像特別慢，還好嗎？」"
          ],
          replies: [
            { id: "lin_d2_tkt_r1", text: "「抱歉，最近半夜老是睡不好，手機又收到怪訊息。」", npcReply: "「半夜怪訊息？要不要截圖給我看看？別一個人胡思亂想喔。」", effects: { npc: "lin_zhixia", trust: 10, affection: 8, suspicion: -4 } },
            { id: "lin_d2_tkt_r2", text: "「最近比較忙，之後有空再一起看新片吧。」", npcReply: "「……嗯，好，等你忙完這陣子。」", effects: { npc: "lin_zhixia", suspicion: 8, affection: -2 } }
          ]
        },
        {
          id: "lin_d2_noise",
          messages: [
            "「樓下鄰居早上八點就開始鑽牆裝修，我連遠端開會都差點聽不見同事說話。」",
            "「你那邊今天還平靜吧？總覺得你這兩天狀態怪怪的。」"
          ],
          replies: [
            { id: "lin_d2_noi_r1", text: "「要不要來附近咖啡店躲一下裝修噪音？順便聊聊。」", npcReply: "「好提議！我收完這封信就出門，謝謝你想到我。」", effects: { npc: "lin_zhixia", affection: 10, trust: 8, anomalyLevel: -5 } },
            { id: "lin_d2_noi_r2", text: "「我這邊還好，你戴個降噪耳機撐一下吧。」", npcReply: "「嗯，也只能先這樣了。」", effects: { npc: "lin_zhixia", suspicion: 6 } }
          ]
        }
      ],
      day4: [
        {
          id: "lin_d4_ramen",
          label: "約林知夏去巷口吃熱拉麵（修復與傾訴）",
          summary: "雨後的巷口小店飄著熱騰騰的拉麵香氣，你們暫時把所有詭異訊息拋在腦後。",
          npcMessages: [
            "「今天拉麵店的湯頭還是那麼好喝呢。謝謝你願意出來走走。」",
            "「其實前兩天我也有點神經質……不管你最近遇到什麼怪事，只要你願意說，我不會把你當瘋子的。」"
          ],
          effects: { npc: "lin_zhixia", affection: 20, trust: 15, suspicion: -10 }
        },
        {
          id: "lin_d4_cocoa",
          label: "陪林知夏在海傍長椅喝熱可可吹風",
          summary: "傍晚的海傍微涼，你們並肩坐在長椅上捧著熱可可，看著對岸燈火一盞盞亮起。",
          npcMessages: [
            "「每次吹到海風，就會覺得那些煩人的事離自己遠了一點。」",
            "「{{playerName}}，不管你手機裡藏著什麼秘密，答應我別一個人硬撐，好嗎？」"
          ],
          effects: { npc: "lin_zhixia", affection: 22, trust: 14, suspicion: -10 }
        },
        {
          id: "lin_d4_bookstore",
          label: "跟林知夏去舊書店避雨閒聊",
          summary: "舊書店裡只有紙張與木頭的淡淡香氣，外頭的細雨把整條街隔成了安靜的世界。",
          npcMessages: [
            "「好久沒像這樣什麼都不想、安安靜靜翻一下午書了。」",
            "「剛才看你眉頭終於鬆開了，我就放心了。有什麼需要我幫忙的，隨時開口。」"
          ],
          effects: { npc: "lin_zhixia", affection: 18, trust: 16, suspicion: -10 }
        }
      ]
    },

    zhou_yuan: {
      day1: [
        {
          id: "zhou_d1_marble",
          messages: [
            "「救命，我樓上昨晚半夜兩點多一直傳來『答、答、答』掉彈珠的聲音，吵到我差點衝上去按門鈴！」",
            "「中午要不要一起叫外賣？我記得你不吃香菜，這次保證不會點錯。」"
          ],
          replies: [
            { id: "zhou_d1_m_r1", text: "「聽說那是老建築水管熱脹冷縮啦。外賣幫我點份少冰黑咖啡。」", npcReply: "「原來如此，嚇我一跳！行，黑咖啡不加糖，老樣子交給我。」", effects: { npc: "zhou_yuan", affection: 8, trust: 6, anomalyLevel: -5 } },
            { id: "zhou_d1_m_r2", text: "「我昨晚也沒睡好，外賣你決定就好。」", npcReply: "「收到，午休記得補個眠啊。」", effects: { npc: "zhou_yuan", affection: 5 } }
          ]
        },
        {
          id: "zhou_d1_camera",
          messages: [
            "「炫耀一下，我昨晚在二手網站撿漏收到一台九成新的底片相機！打算週末去拍街景。」",
            "「中午一起吃飯嗎？我記得你喝咖啡不加糖、吃麵不加香菜，今天我請飲料！」"
          ],
          replies: [
            { id: "zhou_d1_c_r1", text: "「可以啊，洗出底片記得給我看看，順便幫我點杯無糖美式。」", npcReply: "「一言為定，拍壞了別笑我啊！」", effects: { npc: "zhou_yuan", affection: 10, trust: 6, anomalyLevel: -5 } },
            { id: "zhou_d1_c_r2", text: "「你又亂花錢了，中午隨便吃點吧。」", npcReply: "「這叫投資興趣懂不懂！中午見。」", effects: { npc: "zhou_yuan", affection: 6 } }
          ]
        },
        {
          id: "zhou_d1_match",
          messages: [
            "「崩潰，昨晚熬夜看球賽結果補時階段被絕殺，我跟同事打賭的那頓宵夜飛了！對了最近一變天我車尾箱老泛出一股淡淡的燒焦塑膠味，洗車行都找不出源頭……」",
            "「話說你臉色看起來比我還慘，中午要不要一起叫外賣順便聊聊？」"
          ],
          replies: [
            { id: "zhou_d1_ma_r1", text: "「哈哈活該，外賣記得幫我備註不加香菜，我昨晚收到怪簡訊沒睡好。」", npcReply: "「現在詐騙簡訊花樣超多，直接無視啦！中午見。」", effects: { npc: "zhou_yuan", affection: 8, trust: 8 } },
            { id: "zhou_d1_ma_r2", text: "「沒事，單純失眠而已，外賣你點吧。」", npcReply: "「行，老樣子不加香菜、黑咖啡不加糖，搞定！」", effects: { npc: "zhou_yuan", affection: 5 } }
          ]
        }
      ],
      day2: [
        {
          id: "zhou_d2_lotto",
          messages: ["「要是真有人能預知未來，拜託先告訴我下期樂透號碼好嗎？我最近窮到快吃土了。」"],
          replies: [
            { id: "zhou_d2_l_r1", text: "「如果真的有人半夜準確預言明天發生的事，你不覺得很怪嗎？」", npcReply: "「聽起來像都市傳說……但如果是真的，你最好留個截圖，別自己一個人亂猜。」", effects: { npc: "zhou_yuan", trust: 8 } },
            { id: "zhou_d2_l_r2", text: "「哈哈，如果我中獎一定分你一半。」", npcReply: "「一言為定啊，我截圖存證了！」", effects: { npc: "zhou_yuan", affection: 8 } }
          ]
        },
        {
          id: "zhou_d2_meeting",
          messages: ["「我們主管剛剛開了兩小時毫無結論的會，我現在靈魂已經出竅了。你今天還好嗎？」"],
          replies: [
            { id: "zhou_d2_me_r1", text: "「我今天也在核對一件很詭異的事，腦袋快炸了。」", npcReply: "「什麼事啊？下班想找人吐槽隨時叫我。」", effects: { npc: "zhou_yuan", trust: 8, affection: 4 } },
            { id: "zhou_d2_me_r2", text: "「辛苦了，再撐一下就下班了。」", npcReply: "「只能靠冰美式續命了。」", effects: { npc: "zhou_yuan", affection: 6, anomalyLevel: -5 } }
          ]
        },
        {
          id: "zhou_d2_market",
          messages: ["「週末市中心有個二手舊貨市集，你要不要一起去逛逛？順便幫我挑捲底片。對了別去北岸防波堤那邊吹風，冷死了又偏僻，而且車尾箱那股燒焦塑膠味一想到就頭痛。」"],
          replies: [
            { id: "zhou_d2_mk_r1", text: "「看這幾天事情處理得怎麼樣，有空就去。」", npcReply: "「行，你這兩天聽起來心事重重的，有狀況隨時講啊。」", effects: { npc: "zhou_yuan", trust: 6, affection: 6 } },
            { id: "zhou_d2_mk_r2", text: "「好啊，到時候再約時間。」", npcReply: "「太好了，週末見！」", effects: { npc: "zhou_yuan", affection: 8, anomalyLevel: -5 } }
          ]
        }
      ],
      day4: [
        {
          id: "zhou_d4_beer",
          label: "找周予安在天橋邊喝便利店啤酒（老友吐槽）",
          summary: "兩人在微涼的天橋邊喝著冰啤酒吐槽生活，周予安難得正經地向你坦白心事。",
          npcMessages: [
            "「老實說，我前陣子家裡出點財務狀況，心情一直很差，才沒注意到你這幾天狀態也不太對。」",
            "「以後半夜收到怪簡訊直接打給我，我陪你罵回去，別一個人扛著。」"
          ],
          effects: { npc: "zhou_yuan", affection: 12, trust: 20 }
        },
        {
          id: "zhou_d4_noodles",
          label: "跟周予安去巷口大排檔吃宵夜炒粉",
          summary: "大排檔的油煙與人聲讓人莫名踏實，周予安一邊夾菜一邊難得認真聽你說話。",
          npcMessages: [
            "「我平常嘴賤歸嘴賤，但你是我認識十幾年的兄弟，你臉色不對我一眼就看得出來。」",
            "「不管接下來幾天會發生什麼鳥事，有需要跑腿或壯膽的，一通電話我馬上到。」"
          ],
          effects: { npc: "zhou_yuan", affection: 15, trust: 18 }
        },
        {
          id: "zhou_d4_park",
          label: "陪周予安在公園長椅吹風聊近況",
          summary: "夜風穿過公園樹梢，周予安把煩心的財務壓力說出口後，整個人輕鬆了許多。",
          npcMessages: [
            "「呼，講出來舒服多了。這陣子我自己焦頭爛額，還差點忽略你這邊也在出狀況。」",
            "「總之接下來幾天我們保持聯絡，半夜醒著的話直接傳訊息給我。」"
          ],
          effects: { npc: "zhou_yuan", affection: 10, trust: 22 }
        }
      ]
    },

    xu_jiayan: {
      day1: [
        {
          id: "xu_d1_login",
          messages: ["「早。下午三點前把上個月的資料整理好傳給我。另外，最近{{city}}這邊內網老是出現異常登入紀錄，你自己的帳號密碼記得改複雜一點。」"],
          replies: [
            { id: "xu_d1_l_r1", text: "「收到，三點前整理完發你。帳號我也會檢查一下。」", npcReply: "「嗯。如果手機出現不明登入提醒，截圖留存。」", effects: { npc: "xu_jiayan", trust: 8, affection: 4, anomalyLevel: -5 } },
            { id: "xu_d1_l_r2", text: "「好的，我下午處理。」", npcReply: "「收到。」", effects: { npc: "xu_jiayan", trust: 3 } }
          ]
        },
        {
          id: "xu_d1_cafe",
          messages: ["「早。上個月的報表下午三點前發我。順便問一句，你最近有得罪什麼人嗎？我昨晚在公司樓下咖啡廳遇到一個陌生人，一直盯著我看，還突然問起你的名字。」"],
          replies: [
            { id: "xu_d1_c_r1", text: "「陌生人問起我？他長什麼樣子？報表我會準時交。」", npcReply: "「戴著帽簷很低的鴨舌帽，沒等我反問就走了。你自己多留意周圍。」", effects: { npc: "xu_jiayan", trust: 10, affection: 4 } },
            { id: "xu_d1_c_r2", text: "「應該是我以前的客戶吧，報表三點前給您。」", npcReply: "「希望如此。自己注意安全。」", effects: { npc: "xu_jiayan", trust: 4 } }
          ]
        },
        {
          id: "xu_d1_resign",
          messages: ["「早。下午三點前把上月資料發我。另外，這件事先別外傳——我最近在考慮年底離職換個環境，這兩週會陸續把幾個重要窗口交接給你。」"],
          replies: [
            { id: "xu_d1_re_r1", text: "「這麼突然？不管怎麼樣我都會配合交接，三點前先把資料發你。」", npcReply: "「嗯，你做事還算細心，交給你我比較放心。」", effects: { npc: "xu_jiayan", trust: 10, affection: 6 } },
            { id: "xu_d1_re_r2", text: "「明白了，我會保密並準時交資料。」", npcReply: "「好。」", effects: { npc: "xu_jiayan", trust: 6 } }
          ]
        }
      ],
      day2: [
        {
          id: "xu_d2_signal",
          messages: ["「檔案收到了，做得不錯。下班路上注意安全，這兩天{{city}}的通訊訊號很不穩。」"],
          replies: [
            { id: "xu_d2_s_r1", text: "「謝謝前輩，你最近查到異常登入的原因了嗎？」", npcReply: "「還在追查。封包來源不走常規路由，看起來像是 2023 年底早就棄用的三層靜默跳板結構——沒事，我先繼續追查，有進展再告訴你。」", effects: { npc: "xu_jiayan", trust: 8 } }
          ]
        },
        {
          id: "xu_d2_access",
          messages: ["「資料沒問題。另外，我剛看了一下大樓門禁紀錄，昨晚凌晨三點居然有一筆無效卡號嘗試刷開檔案室，但監視器畫面卻是空的。」"],
          replies: [
            { id: "xu_d2_a_r1", text: "「又是凌晨三點……前輩，這件事跟內網異常有關嗎？」", npcReply: "「時間點太巧合了。我會繼續盯著，你手機若有怪異通知也留個底。」", effects: { npc: "xu_jiayan", trust: 10 } }
          ]
        },
        {
          id: "xu_d2_cloud",
          messages: ["「上月資料確認完畢。這幾天如果收到陌生雲端共享連結或驗證碼請求，一律不要點。」"],
          replies: [
            { id: "xu_d2_cl_r1", text: "「明白，我會特別小心。」", npcReply: "「嗯，有異常直接找我。」", effects: { npc: "xu_jiayan", trust: 7, anomalyLevel: -5 } }
          ]
        }
      ],
      day4: [
        {
          id: "xu_d4_library",
          label: "與許嘉言在圖書館咖啡廳核對異常日誌",
          summary: "許嘉言攤開他暗中整理的底層通訊紀錄，神情罕見地凝重。",
          npcMessages: [
            "「過去一週，你手機在凌晨三點產生的流量根本不是透過電信基地台，而是直接寫入本地記憶體。」",
            "「而且——這與 2023 年 12 月 9 日被壓下的『1209 靜默事故』通訊異常紀錄幾乎完全吻合。我把摘要整理進你備忘錄了。」"
          ],
          effects: { npc: "xu_jiayan", trust: 20, affection: 6, unlockClue: "clue_jiayan_log" },
          clueText: "許嘉言伺服器紀錄：連續四晚 03:00 訊息不經過電信基站，技術特徵與 2023/12/09 靜默事故封存日誌吻合。"
        },
        {
          id: "xu_d4_meetingroom",
          label: "跟許嘉言在空會議室比對 2023 年舊報表",
          summary: "下班後的會議室只留了一盞桌燈，許嘉言把影印出來的舊紀錄推到你面前。",
          npcMessages: [
            "「2023 年 12 月 9 日凌晨三點，本地基地台曾出現短暫靜默，當時幾份北區檔案離奇失蹤。」",
            "「我把關鍵時間節點傳進你備忘錄。順便提醒你，宋清霧也在查這件事，她的手段很激進，自己拿捏分寸。」"
          ],
          effects: { npc: "xu_jiayan", trust: 20, affection: 6, unlockClue: "clue_jiayan_log" },
          clueText: "2023/12/09 03:00 本地曾發生短暫通訊靜默與北區檔案遺失；距 2026/12/09 剛好滿三年。"
        },
        {
          id: "xu_d4_station",
          label: "傍晚在地鐵站外與許嘉言短暫碰面交接紀錄",
          summary: "傍晚人潮來來往往，許嘉言遞給你一個裝著列印日誌的牛皮紙袋，語氣一如既往冷靜。",
          npcMessages: [
            "「我追蹤了你手機過去四晚凌晨三點的寫入封包，沒有外部電信商路由。」",
            "「三年前 1209 事故發生前也出現過類似現象。詳細摘要已同步到你備忘錄。」"
          ],
          effects: { npc: "xu_jiayan", trust: 20, affection: 6, unlockClue: "clue_jiayan_log" },
          clueText: "許嘉言追蹤結果：03:00 資料繞過電信基站寫入本機，與三年前 1209 事故前兆一致。"
        }
      ]
    },

    /* --------------------------------------------------------------------
       新 NPC 4：妹妹・阿念（直系親人・童年私密記憶核心試金石）
       -------------------------------------------------------------------- */
    sister_nian: {
      day1: [
        {
          id: "nian_d1_balcony",
          messages: [
            "「哥！我剛回舊家幫媽整理陽台，在書架底層翻到一本以前的舊相簿，陽光把那張照片邊邊曬得超黃哈哈哈！」",
            "「你這週末有空回來吃飯嗎？我想順便拿給你看。」"
          ],
          replies: [
            { id: "nian_d1_b_r1", text: "「別亂塞回去弄丟了！週末我盡量排時間回去，順便帶你愛吃的泡芙。」", npcReply: "「耶！就知道哥最好了，我幫你把相簿收好放回原位！」", effects: { npc: "sister_nian", affection: 10, trust: 8, anomalyLevel: -5 } },
            { id: "nian_d1_b_r2", text: "「居然還留著……這週有點忙，下週再回去吧。」", npcReply: "「好吧，你自己在外頭記得按時吃飯喔。」", effects: { npc: "sister_nian", affection: 4, trust: 4 } }
          ]
        },
        {
          id: "nian_d1_scar",
          messages: [
            "「哥，我剛在學校切水果差點劃到手，嚇了我一大跳……還好沒事。」",
            "「你最近工作那麼忙，在外面一定要注意安全、別再老是熬夜喔！」"
          ],
          replies: [
            { id: "nian_d1_s_r1", text: "「切水果專心點，別毛手毛腳的。我這邊沒事，放心。」", npcReply: "「知道啦老哥～你最近別老是熬夜喔！」", effects: { npc: "sister_nian", affection: 10, trust: 8, anomalyLevel: -5 } },
            { id: "nian_d1_s_r2", text: "「沒事就好，你在學校自己小心。」", npcReply: "「好喔，週末見！」", effects: { npc: "sister_nian", affection: 6, trust: 5 } }
          ]
        },
        {
          id: "nian_d1_soup",
          messages: [
            "「哥！媽燉了蘿蔔排骨湯讓我問你今晚回不回來喝？她說你最近好像都沒好好回家吃飯。」"
          ],
          replies: [
            { id: "nian_d1_su_r1", text: "「今晚加班先不回去了，幫我跟媽說週末一定回去喝。」", npcReply: "「好滴，我幫你轉達！別太晚睡喔哥。」", effects: { npc: "sister_nian", affection: 8, trust: 8 } },
            { id: "nian_d1_su_r2", text: "「收到，最近事比較多，晚點再聯絡。」", npcReply: "「嗯嗯，哥你聲音聽起來好累，早點休息。」", effects: { npc: "sister_nian", affection: 4, trust: 4 } }
          ]
        }
      ],
      day2: [
        {
          id: "nian_d2_dream",
          messages: ["「哥，好奇怪喔，我昨晚夢到你站在一個大霧裡一直喊我別過去……你這兩天真的沒事吧？」"],
          replies: [
            { id: "nian_d2_d_r1", text: "「沒事啦，只是冬天快到了日夜溫差大，別胡思亂想。」", npcReply: "「那就好，有事一定要跟妹妹說，不准自己吞下去喔。」", effects: { npc: "sister_nian", affection: 8, trust: 6, anomalyLevel: -5 } },
            { id: "nian_d2_d_r2", text: "「我很好，你專心準備期末報告吧。」", npcReply: "「好啦，管真嚴，我去趕報告了。」", effects: { npc: "sister_nian", affection: 4 } }
          ]
        },
        {
          id: "nian_d2_photo",
          messages: ["「哥，林知夏姊姊剛才好像也有點擔心你欸，你是不是這兩天都沒好好睡覺？」"],
          replies: [
            { id: "nian_d2_p_r1", text: "「只是最近案子比較趕，過幾天就好了。」", npcReply: "「那你記得多喝熱水，別老是只喝黑咖啡不加糖啦！」", effects: { npc: "sister_nian", affection: 6, trust: 6, anomalyLevel: -5 } }
          ]
        },
        {
          id: "nian_d2_parttime",
          messages: ["「我剛下兼職班，路過聖安醫院門口看到好多記者圍在外面，聽說有人在翻三年前的舊新聞欸。」"],
          replies: [
            { id: "nian_d2_pt_r1", text: "「三年前的舊新聞？天黑了你趕快回家，別在那邊湊熱鬧。」", npcReply: "「知道啦，我已經搭上公車了！」", effects: { npc: "sister_nian", affection: 8, trust: 6 } }
          ]
        }
      ],
      day4: [
        {
          id: "nian_d4_home",
          label: "約妹妹阿念在車站旁吃熱甜湯（聊聊舊家往事）",
          summary: "阿念捧著熱紅豆湯跟你聊起舊家陽台與小時候的秘密，平實的親情讓你暫時喘了口氣。",
          npcMessages: [
            "「哥，你還記得嗎？我們小時候在舊家陽台花盆底埋過一個生鏽的鐵皮糖果盒，裡面放著一顆缺角的藍色彈珠，連爸媽都不知道。」",
            "「那天為了藏盒子你還摔破了左手腕留了一道疤——如果有人假裝很了解你，你就拿陽台鐵盒去考他，外人絕對不可能知道的！」"
          ],
          effects: { npc: "sister_nian", affection: 18, trust: 18 }
        },
        {
          id: "nian_d4_campus",
          label: "去大學門口接阿念順便散步翻舊物",
          summary: "校園外路燈柔和，阿念把剛買的熱烤地瓜塞進你手裡，兩人聊起了誰也沒告訴過的童年往事。",
          npcMessages: [
            "「哥，你這幾天眉頭皺得超緊，到底遇到什麼事了？」",
            "「你放心，我們小時候在舊家陽台花盆底藏的那個生鏽鐵皮糖果盒，裡面那顆缺角的藍色彈珠我一直沒動過——連那天你摔破左手腕留下的疤，我都記得清清楚楚。」"
          ],
          effects: { npc: "sister_nian", affection: 16, trust: 20 }
        },
        {
          id: "nian_d4_cafe",
          label: "帶阿念去吃泡芙、聊聊舊家回憶",
          summary: "甜品店裡暖氣很足，阿念一邊吃泡芙一邊認真盯著你看，說起只有兄妹倆知道的舊秘密。",
          npcMessages: [
            "「好久沒跟你這樣安靜坐著吃東西了。我上週整理舊家陽台時，花盆底那個生鏽鐵皮糖果盒還在喔，裡面那顆缺角的藍色彈珠也沒不見。」",
            "「想起小時候為了藏它摔破左手腕留了道疤還不敢告訴媽……哥，你如果覺得最近哪裡怪怪的，就拿這件事去試試那些人吧。」"
          ],
          effects: { npc: "sister_nian", affection: 20, trust: 16 }
        }
      ]
    },

    /* --------------------------------------------------------------------
       新 NPC 5：顧沉（聖安醫院醫生・臨床動搖 ＋ 1209 封存病歷線索）
       -------------------------------------------------------------------- */
    dr_gu: {
      day1: [
        {
          id: "gu_d1_followup",
          messages: [
            "「{{playerName}}，我是聖安醫院的顧沉。診所覆診單提醒你上次開的助眠藥快吃完了，這兩週凌晨醒來的次數有減少嗎？」"
          ],
          replies: [
            { id: "gu_d1_f_r1", text: "「顧醫生早，最近反而老在凌晨三點醒來，還收到很怪的訊息。」", npcReply: "「長期睡眠剝奪有時會出現連續 18 分鐘無深層腦波——抱歉，口誤，我是說深層睡眠週期中斷。先別過度緊張，紀錄好時間，下次回診我們再看。」", effects: { npc: "dr_gu", trust: 8, affection: 4 } },
            { id: "gu_d1_f_r2", text: "「還算穩定，謝謝顧醫生提醒。」", npcReply: "「那就好。盡量避免睡前長時間盯著手機藍光。」", effects: { npc: "dr_gu", trust: 4, anomalyLevel: -5 } }
          ]
        },
        {
          id: "gu_d1_stress",
          messages: [
            "「早安，{{playerName}}。年底門診失眠患者激增，提醒你若最近工作壓力大，出現輕微耳鳴或時間錯覺先別自己嚇自己，隨時可以回聖安醫院複診。」"
          ],
          replies: [
            { id: "gu_d1_s_r1", text: "「謝謝顧醫生，最近確實有點耳鳴，有空我去掛號。」", npcReply: "「好，規律作息最重要。」", effects: { npc: "dr_gu", trust: 7, affection: 4, anomalyLevel: -5 } }
          ]
        },
        {
          id: "gu_d1_ward",
          messages: [
            "「{{playerName}}，剛下大夜班順手回訪一下近況。對了，你這陣子如果晚上收到奇怪的推銷或惡作劇訊息，記得直接開勿擾模式，睡眠比什麼都重要。」"
          ],
          replies: [
            { id: "gu_d1_w_r1", text: "「顧醫生辛苦了，我會注意休息。」", npcReply: "「嗯，有狀況再訊息我。」", effects: { npc: "dr_gu", trust: 6, affection: 5, anomalyLevel: -5 } }
          ]
        }
      ],
      day2: [
        {
          id: "gu_d2_hallucination",
          messages: [
            "「從臨床角度看，人在高度焦慮下很容易把巧合的新聞解讀成『針對自己的預言』——醫學上這叫牽連觀念。如果你昨晚又在三點醒來，建議這兩天先暫停深挖。」"
          ],
          replies: [
            { id: "gu_d2_h_r1", text: "「顧醫生，但我手機裡真的留下了截圖跟多出來的檔案，這不是幻覺。」", npcReply: "「……如果連客觀紀錄都出現了，那的確超出單純睡眠障礙的範疇。先留著證據，別輕易刪除。」", effects: { npc: "dr_gu", trust: 10 } },
            { id: "gu_d2_h_r2", text: "「也許你說得對，是我太累了。」", npcReply: "「好好睡一覺再判斷，對你比較好。」", effects: { npc: "dr_gu", trust: 4, anomalyLevel: -5 } }
          ]
        },
        {
          id: "gu_d2_1209hint",
          messages: [
            "「剛才醫院門口有個叫宋清霧的記者一直在打聽 2023 年 12 月 9 日的舊病歷，真是頭痛。你最近睡眠還好嗎？」"
          ],
          replies: [
            { id: "gu_d2_12_r1", text: "「2023 年 12 月 9 日？那天聖安醫院發生過什麼事嗎？」", npcReply: "「……沒什麼，一件早就結案封存的突發急診意外而已。不提了，你自己早點休息。」", effects: { npc: "dr_gu", trust: 6, suspicion: 6, unlockClue: "clue_gu_1209_slip" } }
          ]
        },
        {
          id: "gu_d2_child",
          messages: [
            "「今天兒科 402 號病房的小病人情況又不樂觀，家屬在走廊崩潰的樣子讓人很難受。……抱歉，跟你說了些沉重的話，你今天還好嗎？」"
          ],
          replies: [
            { id: "gu_d2_c_r1", text: "「醫生每天面對這些真的很不容易，辛苦你了。」", npcReply: "「謝謝。……不過依院內隱私規範，402 病房的具體紀錄我也不方便多說，你自己注意休息。」", effects: { npc: "dr_gu", trust: 10, affection: 6 } }
          ]
        }
      ],
      day4: [
        {
          id: "gu_d4_record",
          label: "去聖安醫院門診找顧沉深談（追問 1209 封存紀錄）",
          summary: "診間關上門後，顧沉罕見地摘下眼鏡揉了揉眉心，低聲說出三年前的舊事。",
          npcMessages: [
            "「2023 年 12 月 9 日凌晨三點，北岸舊防波堤側門送來一名無明顯外傷卻呼吸驟停的受害者，當晚醫院內網與全城基站同時靜默了三分鐘。」",
            "「高層要求把死亡證明編號與現場位置全面封存。我這三年一直很愧疚……如果有人叫你 12 月 9 日去『北岸舊防波堤』避風頭，千萬別去。」"
          ],
          effects: { npc: "dr_gu", trust: 22, affection: 8, unlockClue: "clue_gu_1209_site" },
          clueText: "顧沉透露：2023/12/09 03:00 原事故點位於「北岸舊防波堤側門」，當晚聖安醫院急診病歷與死亡證明編號遭高層封存。"
        },
        {
          id: "gu_d4_coffee",
          label: "在聖安醫院一樓咖啡廳與顧沉核對醫療紀錄",
          summary: "醫院大廳人聲嘈雜，顧沉把一張手寫的舊地點便條推到桌角。",
          npcMessages: [
            "「之前我一直以為你只是壓力大，直到我發現你提到的日期跟三年前 1209 封存急診完全重疊。」",
            "「那次事故的發生地點是北岸舊防波堤側門。另外，最近有個重症患童的家屬情緒極端失控，我總覺得哪裡不對勁。」"
          ],
          effects: { npc: "dr_gu", trust: 22, affection: 8, unlockClue: "clue_gu_1209_site" },
          clueText: "顧沉紀錄：2023/12/09 原事故點為「北岸舊防波堤側門」；近期聖安醫院兒科亦有一名重症患童家屬行為反常。"
        },
        {
          id: "gu_d4_corridor",
          label: "趁顧沉交班空檔在醫院走廊短暫碰面",
          summary: "消毒水氣味瀰漫的走廊裡，顧沉語速很快地交代了關鍵資訊。",
          npcMessages: [
            "「我沒辦法把紙本病歷帶出來，但你要記住兩個字：北岸舊防波堤。」",
            "「三年前 1209 的第一個受害者就是在那裡送進聖安醫院的。我已把客觀地點備註給你。」"
          ],
          effects: { npc: "dr_gu", trust: 20, affection: 6, unlockClue: "clue_gu_1209_site" },
          clueText: "顧沉證實：2023/12/09 靜默事故的首名受害者出事地點為「北岸舊防波堤側門」。"
        }
      ]
    },

    /* --------------------------------------------------------------------
       新 NPC 6：宋清霧（獨立調查記者・輿論權力線索 ＋ 雙刃劍拍檔）
       -------------------------------------------------------------------- */
    reporter_song: {
      day1: [
        {
          id: "song_d1_intro",
          messages: [
            "「哈囉 {{playerName}}，我是獨立記者宋清霧，之前採訪行業專題時交換過聯絡方式。順口打聽一下，你跟許嘉言同組吧？他最近有沒有在翻三年前北區的舊檔案？」"
          ],
          replies: [
            { id: "song_d1_i_r1", text: "「宋記者好，沒聽前輩提過北區舊檔案，你在查什麼專題嗎？」", npcReply: "「一點 2023 年 12 月 9 日被壓下來的舊事罷了。如果你手機或公司最近遇到什麼『官方不肯承認的怪事』，隨時賣我個消息。」", effects: { npc: "reporter_song", trust: 8, affection: 6 } },
            { id: "song_d1_i_r2", text: "「抱歉，公司內部資料我不方便透露。」", npcReply: "「口風這麼緊，果然跟許嘉言一個樣。行吧，有需要輿論幫忙的時候再找我。」", effects: { npc: "reporter_song", trust: 2, suspicion: 6 } }
          ]
        },
        {
          id: "song_d1_signal",
          messages: [
            "「嗨 {{playerName}}，我是宋清霧。昨晚凌晨三點{{city}}多處基站短暫失聯，電信商說是例行維護——我一個字都不信。你昨晚沒收到什麼怪東西吧？」"
          ],
          replies: [
            { id: "song_d1_s_r1", text: "「你為什麼特別盯著昨晚凌晨三點？」", npcReply: "「因為三年前 2023/12/09 凌晨三點也發生過一模一樣的訊號靜默。保持聯絡，直覺告訴我這週會有大新聞。」", effects: { npc: "reporter_song", trust: 10, affection: 5 } },
            { id: "song_d1_s_r2", text: "「我睡死了沒注意。」", npcReply: "「真羨慕你睡得著。有風吹草動記得找我。」", effects: { npc: "reporter_song", trust: 3 } }
          ]
        },
        {
          id: "song_d1_coffee",
          messages: [
            "「{{playerName}}，剛才在新聞資料室翻到 2023 年 12 月的一份空白剪報，上面連記者署名都被抹掉了。有時候覺得這行最恐怖的不是查不到料，而是凌晨兩點半把頭版都排好了，最後卻自己按了刪除鍵。……算了，說點別的，你身邊最近有沒有覺得時間怪怪的？」"
          ],
          replies: [
            { id: "song_d1_c_r1", text: "「聽起來很像都市傳說，但你查到什麼可以跟我分享嗎？」", npcReply: "「情報要等價交換喔。等哪天你手上有猛料，我們坐下來慢慢談。」", effects: { npc: "reporter_song", trust: 8, affection: 6 } }
          ]
        }
      ],
      day2: [
        {
          id: "song_d2_bait",
          messages: [
            "「我剛去聖安醫院堵顧沉，結果他一聽到『1209』三個字就躲進診間了。你那邊有沒有什麼截圖可以借我看一眼？放心，我發稿前會幫你打馬賽克。」"
          ],
          replies: [
            { id: "song_d2_b_r1", text: "「現在還不確定真假，等我有確鑿證據再跟你交換情報。」", npcReply: "「夠謹慎，我欣賞你。那我們各查各的，後天再對口供。」", effects: { npc: "reporter_song", trust: 12, affection: 6, anomalyLevel: -5 } },
            { id: "song_d2_b_r2", text: "「我把昨天新聞和手機的怪截圖先傳給你參考。」", npcReply: "「謝啦！這素材太有意思了……先別問我怎麼用，過兩天你就知道了。」", effects: { npc: "reporter_song", trust: 5, suspicion: 8, anomalyLevel: 5 } }
          ]
        },
        {
          id: "song_d2_xu",
          messages: [
            "「對了，許嘉言如果跟你說我不可信，別急著全信他。三年前 1209 報導被撤稿那天，他可是乖乖簽了保密協議的人。」"
          ],
          replies: [
            { id: "song_d2_x_r1", text: "「我只看客觀證據，不會偏聽任何一邊。」", npcReply: "「這句話像樣。有這種判斷力，我們遲早會合作。」", effects: { npc: "reporter_song", trust: 10, affection: 6, anomalyLevel: -5 } }
          ]
        },
        {
          id: "song_d2_site",
          messages: [
            "「剛查到一個有意思的地點——北岸舊防波堤側門。三年前 12 月 9 日凌晨三點那場被壓下來的意外，救護車就是從那裡開往聖安醫院的。」"
          ],
          replies: [
            { id: "song_d2_si_r1", text: "「北岸舊防波堤……我記下來了，謝謝你分享這條線索。」", npcReply: "「記好囉，這條線免費送你，下次換你欠我一個人情。」", effects: { npc: "reporter_song", trust: 10, unlockClue: "clue_song_1209_site" } }
          ]
        }
      ],
      day4: [
        {
          id: "song_d4_press",
          label: "與宋清霧在報社舊址旁咖啡廳交換 1209 情報",
          summary: "宋清霧推過來一疊泛黃的列印件，眼神銳利而專注。",
          npcMessages: [
            "「三年前 1209 靜默事故背後涉及商業數據測試與醫療封口，出事地點正是北岸舊防波堤側門。」",
            "「如果接下來兩天，有人把能坐實這件事的內部日誌或外洩封包傳給你——別猶豫，直接交給我，我有渠道在天亮前把整件事推上全網頭條。」"
          ],
          effects: { npc: "reporter_song", trust: 22, affection: 10, unlockClue: "clue_song_press_channel" },
          clueText: "宋清霧證實 2023/12/09 事故點為北岸舊防波堤側門，並表示若有內部日誌或外洩封包，她具備於天亮前公開曝光的媒體渠道。"
        },
        {
          id: "song_d4_bar",
          label: "跟宋清霧在安靜清吧核對北區失蹤舊檔",
          summary: "昏暗的清吧角落裡，宋清霧打開筆電展示她追蹤了三年的時間軸。",
          npcMessages: [
            "「我承認我很有野心，以前為了搶獨家也幹過不講情面的事。但 1209 這件事死了人，他們想在三年後再蓋一次。」",
            "「只要你信我這一次，把關鍵紀錄同步給我，我們一起把蓋子掀翻。」"
          ],
          effects: { npc: "reporter_song", trust: 24, affection: 10, unlockClue: "clue_song_press_channel" },
          clueText: "宋清霧已整理 2023/12/09 三年追蹤時間軸，承諾若取得關鍵封包紀錄將於 12 月 9 日破曉前同步曝光。"
        },
        {
          id: "song_d4_street",
          label: "跟宋清霧在舊城區街口快速碰面",
          summary: "宋清霧戴著墨鏡遞給你一張加密投稿網址紙條，語氣俐落。",
          npcMessages: [
            "「聖安醫院和公司高層這兩天都在盯我，長話短說：北岸舊防波堤是三年前的原事故點，絕不是什麼安全避風港。」",
            "「有內部外洩資料第一時間傳給我。」"
          ],
          effects: { npc: "reporter_song", trust: 20, affection: 8, unlockClue: "clue_song_press_channel" },
          clueText: "宋清霧警告北岸舊防波堤為 2023/12/09 原事故點，並留下緊急曝光投遞管道。"
        }
      ]
    }
  },

  /* ========================================================================
     五、Day 1 → Day 2 隨機測試預言池（4 選 1，純客觀事實紀要）
     ======================================================================== */
  predictions: {
    P1: {
      id: "P1",
      title: "地鐵停電預言",
      day1Text: "『明天下午 14:20，{{city}}市中心地鐵線會因為訊號故障全線暫停 18 分鐘。』",
      verifyChannel: "news",
      accurate: {
        newsHeadline: "【突發】14:20 {{city}}主幹地鐵訊號故障，服務受阻 18 分鐘後恢復",
        newsSummary: "今日下午 14:20，{{city}}市中心主幹地鐵線因訊號系統突發故障全線暫停，列車延誤整整 18 分鐘後始恢復正常營運。",
        newsTime: "Day 2 14:42",
        npcComment: "「剛看新聞，下午兩點二十地鐵真的停了 18 分鐘！還好我們那時候沒搭車。」",
        noteStatus: "verified",
        noteDetail: "核實結果：今日 14:20 {{city}}主幹地鐵確實發生訊號故障，停駛 18 分鐘，與預言完全一致。"
      },
      deviated: {
        newsHeadline: "【突發】14:20 {{city}}市中心變電站起火引發局部停電，地鐵運作正常",
        newsSummary: "今日下午 14:20，{{city}}市中心商業區一座變電站冒煙起火，造成周邊街區短暫停電 18 分鐘，主幹地鐵線全程正常運行。",
        newsTime: "Day 2 14:42",
        npcComment: "「剛才市中心變電站起火停電了，幸好地鐵沒停，不然晚上回家就慘了。」",
        noteStatus: "debunked",
        noteDetail: "核實結果：14:20 確實發生事故，但現實為市中心變電站起火停電，主幹地鐵運作正常，與對方描述存在出入。",
        clueId: "clue_pred_deviation"
      }
    },
    P2: {
      id: "P2",
      title: "好友遺失物品預言",
      day1Text: "『明天早上，周予安會在公司樓下咖啡店弄丟他的門禁卡，還差點被主管罵。』",
      verifyChannel: "chat_zhou",
      accurate: {
        chatText: "「救命啊！我今天早上在公司樓下咖啡店買拿鐵，居然把門禁卡弄丟了！剛才差點被主管罵死，這什麼水逆早晨！」",
        newsHeadline: "【都會日常】{{city}}早高峰咖啡外帶潮創本月新高",
        newsSummary: "受微涼天氣影響，今早商辦區連鎖咖啡店大排長龍，不少上班族匆忙間遺落隨身卡片與傘具。",
        newsTime: "Day 2 10:15",
        noteStatus: "verified",
        noteDetail: "核實結果：周予安今早確實在公司樓下咖啡店弄丟門禁卡，細節與預言吻合。"
      },
      deviated: {
        chatText: "「超扯，我今天在書桌翻半天，把朋友寄來的婚禮請柬弄丟了！什麼？你問我門禁卡？沒有啊，我今天在家遠端辦公，根本沒去公司樓下咖啡店。」",
        newsHeadline: "【都會日常】{{city}}商辦區遠端工作比例回升",
        newsSummary: "多間本地企業本週實施彈性遠端辦公，早高峰商辦咖啡店人潮較平日略減。",
        newsTime: "Day 2 10:15",
        noteStatus: "debunked",
        noteDetail: "核實結果：周予安確實遺失了物品，但遺失的是婚禮請柬，且他今天在家遠端並未前往咖啡店。",
        clueId: "clue_pred_deviation"
      }
    },
    P3: {
      id: "P3",
      title: "反常暴雨與車禍預言",
      day1Text: "『天氣預報說明天大晴天，但明天傍晚 18:05 會突然下起暴雨，你家附近路口會有貨車急煞翻車。』",
      verifyChannel: "news",
      accurate: {
        newsHeadline: "【快訊】18:05 {{city}}突降反常暴雨，住宅區路口貨車打滑翻覆",
        newsSummary: "氣象台原先預報今日晴朗，未料傍晚 18:05 烏雲驟聚並降下傾盆大雨。{{city}}一處住宅區主幹道路口發生中型貨車急煞側翻事故。",
        newsTime: "Day 2 18:24",
        npcComment: "「剛才 18:05 突然暴雨嚇我一跳！熱搜全是你家附近路口貨車翻車的照片，你沒淋濕吧？」",
        noteStatus: "verified",
        noteDetail: "核實結果：18:05 確實突降暴雨，附近路口發生貨車急煞翻車，與預言完全吻合。"
      },
      deviated: {
        newsHeadline: "【快訊】18:05 {{city}}鄰區驟雨，一輛白色婚車轉彎打滑撞上護欄",
        newsSummary: "今日傍晚 18:05 {{city}}局部降下突發驟雨，鄰區高架橋下發生一輛白色婚禮禮車急煞撞欄意外，主住宅區路口並無貨車事故。",
        newsTime: "Day 2 18:24",
        npcComment: "「18:05 真的突然下雨了！不過新聞說出事的是一輛白色婚車，還是在鄰區那邊。」",
        noteStatus: "debunked",
        noteDetail: "核實結果：18:05 確實突降驟雨，但事故車輛為鄰區的白色婚車，並非附近路口的貨車。",
        clueId: "clue_pred_deviation"
      }
    },
    P4: {
      id: "P4",
      title: "職場專案調動預言",
      day1Text: "『明天上午十點，許嘉言會突然被調去接手一個叫「北區舊檔案重整」的臨時專案。』",
      verifyChannel: "chat_xu",
      accurate: {
        chatText: "「通知你一聲，剛才上午十點高層臨時調我去接手『北區舊檔案重整』專案，這兩天交接會比較忙，有急事直接留言。」",
        newsHeadline: "【財經】{{city}}多間企業啟動歷史紙本檔案數位化重整",
        newsSummary: "因應法規更新，本季多家本地企業加速清理與數位化三年前的舊區歷史檔案。",
        newsTime: "Day 2 11:05",
        noteStatus: "verified",
        noteDetail: "核實結果：許嘉言於上午十點證實接手「北區舊檔案重整」專案，與預言一致。"
      },
      deviated: {
        chatText: "「剛才十點我確實被臨時調去接手『南區資產清算』專案。等等——你剛才提到『北區舊檔案』？那是三年前早就廢止的部門名稱，你怎麼會知道？」",
        newsHeadline: "【財經】{{city}}南區資產重估與清算業務升溫",
        newsSummary: "受市場調整影響，多個機構本週啟動南區資產盤點與清算專案。",
        newsTime: "Day 2 11:05",
        noteStatus: "debunked",
        noteDetail: "核實結果：許嘉言於上午十點接手的是「南區資產清算」；據他所言，「北區舊檔案」三年前已經廢止。",
        clueId: "clue_pred_deviation"
      }
    }
  },

  /* ========================================================================
     六、3 種 Day 7 危機與相簿照片參數（對應 images/ 真實圖片）
     ======================================================================== */
  crises: {
    wedding_vanish: {
      id: "wedding_vanish",
      code: "C1",
      name: "婚禮現場失蹤案",
      photoId: "photo_day1_future",
      photoTitle: "IMG_20291104_0300.RAW",
      dateStamp: "2029/11/04",
      originalCaption: "暖色調室內婚禮合照。畫面中的你穿著禮服微笑，但身旁新郎／新娘的整張臉被一團粗糙的黑色噪點徹底塗黑。",
      mutatedCaption: "暖色調室內婚禮合照——但黑色噪點正在往外擴散，連畫面裡你的右手都開始變得半透明，彷彿正從照片中被擦去。",
      inspectClue: "放大檢視後，黑色噪點邊緣壓著極小的時間戳：T0_1209_VANISH，背景落地窗外映出的街景位於 {{city}}。",
      canvasParams: { scene: "wedding_vanish" },
      day5AnonPost: "【匿名預告】12 月 9 日傍晚，{{city}}一場看似再普通不過的室內聚會／婚宴現場，將有一個人當著所有賓客的面憑空蒸發，而且不到十分鐘，在場所有人連他的名字都會忘得一乾二淨。",
      day7ClimaxText: "2026 年 12 月 9 日。當燈光亮起、人群舉杯的瞬間，你透過手機鏡頭驚恐地發現——周圍賓客的臉孔正在短暫失焦，三年前 1209 靜默事故的週期重疊正準備將這場現實徹底抹除。"
    },
    midnight_crash: {
      id: "midnight_crash",
      code: "C2",
      name: "末班車致命意外",
      photoId: "photo_day1_future",
      photoTitle: "IMG_DAY07_2342.RAW",
      dateStamp: "2026/12/09 23:42",
      originalCaption: "極度晃動的空蕩地鐵月台，紅色警示燈亮著，遠處鐵軌旁站著一個背對鏡頭、穿著與你今天一模一樣外套的人影。",
      mutatedCaption: "空蕩的地鐵月台照自己變了——遠處鐵軌旁那個人影已經轉過了半張臉，正隔著紅色警示燈直直盯著鏡頭。",
      inspectClue: "放大月台立柱上的模糊站牌，上面清楚寫著「{{stationName}}」，時間標記為 2026/12/09 深夜 23:42。",
      canvasParams: { scene: "midnight_crash" },
      day5AnonPost: "【匿名預告】12 月 9 日深夜 23:42，{{city}}的{{stationName}}末班車月台會發生一起無法解釋的進站事故。三年前的 1209 靜默回來了。",
      day7ClimaxText: "2026 年 12 月 9 日深夜，寒風灌進空蕩的{{stationName}}地下月台。遠方隧道深處傳來刺耳的金屬煞車聲，紅色警示燈瘋狂閃爍，三年週期的重疊正把一切推向鐵軌邊緣。"
    },
    identity_erasure: {
      id: "identity_erasure",
      code: "C3",
      name: "身份覆寫事件",
      photoId: "photo_day1_future",
      photoTitle: "IMG_DAY07_0815.RAW",
      dateStamp: "2026/12/09 08:15",
      originalCaption: "擺在木桌上的身分證與房門鑰匙特寫。證件上印著你的姓名與照片，右上角卻壓著極小的浮水印：COPY_02 — 替換完成。",
      mutatedCaption: "木桌上的證件與鑰匙照片多出了一樣原本沒有的東西——桌角貼著一張便條紙，用你自己的筆跡潦草地寫著：「別回家」。",
      inspectClue: "放大檢視證件旁的鑰匙齒痕，與你口袋裡的家門鑰匙完全一致，金屬表面卻像剛配好的複製品。",
      canvasParams: { scene: "identity_erasure" },
      day5AnonPost: "【匿名預告】如果 12 月 9 日早上 08:15，你發現房門鑰匙多了一把、社交帳號自動回訊息——別開門。已經有另一個「你」準備好接手這個人生了。",
      day7ClimaxText: "2026 年 12 月 9 日清晨 08:15，手機彈出通知：「您的帳號已於距離您 2 公尺處登入。」玄關門外傳來熟悉的腳步聲與鑰匙轉動鎖孔的輕響，三年前 1209 的陰影已抵達門前。"
    }
  },

  /* ========================================================================
     六之二、2.0 新增 6 張寫實相片素材資料（支援跨 App 聊天室／動態牆／相簿檢視）
     ======================================================================== */
  extraPhotos: {
    hospital_corridor: {
      id: "photo_hospital_corridor",
      title: "IMG_ST_ANN_0300.JPG",
      category: "anomaly",
      scene: "hospital_corridor",
      dateStamp: "2023/12/09 03:00",
      caption: "聖安醫院深夜急診走廊。燈管泛著冷白光，盡頭封鎖線外貼著三年前 1209 病歷封存編號。",
      inspectClue: "走廊盡頭的急診轉運門牌標示著「北岸舊防波堤收治通道」，時間戳停留在 2023/12/09 03:00。"
    },
    archive_1209: {
      id: "photo_archive_1209",
      title: "ARCHIVE_1209_LEAK.JPG",
      category: "anomaly",
      scene: "archive_1209",
      dateStamp: "2023/12/09 封存件",
      caption: "北區舊檔案室偷拍的 1209 靜默事故封存卷宗。多處關鍵姓名與基站紀錄被黑線劃除。",
      inspectClue: "卷宗右下角壓著三年前的保密核章，備註欄寫著：「三年週期重疊日期：2026/12/09」。"
    },
    elevator_dark: {
      id: "photo_elevator_dark",
      title: "IMG_ELEVATOR_OUTAGE.JPG",
      category: "anomaly",
      scene: "elevator_dark",
      dateStamp: "2026/12/05 19:08",
      caption: "舊商業大廈突發停電時在故障電梯內拍下的黑暗畫面。應急微光下，樓層顯示停在無訊號的五樓。",
      inspectClue: "放大電梯不鏽鋼門反光，漆黑中除了你與許嘉言之外，角落似乎隱約多了一道模糊輪廓。"
    },
    pier_rain: {
      id: "photo_pier_rain",
      title: "IMG_PIER_STORM.JPG",
      category: "anomaly",
      scene: "pier_rain",
      dateStamp: "2026/12/05 18:45",
      caption: "深夜暴雨籠罩的西岸舊碼頭。渡輪停航封路後，空無一人的防波堤在雨霧裡泛著冷光。",
      inspectClue: "碼頭鐵門上的警示牌與三年前 1209 紀錄中的舊防波堤結構如出一轍。"
    },
    stalker_street: {
      id: "photo_stalker_street",
      title: "CAM_STREET_48H.JPG",
      category: "anomaly",
      scene: "stalker_street",
      dateStamp: "倒數 48 小時",
      caption: "雨夜街頭便利店外遠距離偷拍視角。拍攝角度藏在馬路對面暗處，畫面中央正是剛買完東西走出的你。",
      inspectClue: "從反光玻璃與路燈角度判斷，拍攝者當時距離你不到十五公尺，卻沒有留下任何足跡。"
    },
    childhood_photo: {
      id: "photo_childhood",
      title: "IMG_HOME_BALCONY.JPG",
      category: "normal",
      scene: "childhood_photo",
      dateStamp: "舊家陽台回憶",
      caption: "泛黃的童年合照。你和妹妹阿念站在舊家陽台花盆旁笑得很開心，陽光把兩個人的影子拉得很長。（相簿翻頁處，2022 與 2024 年之間留著一道整齊的美工刀割痕，但前後紙頁都乾爽無發霉。）",
      unstableCaption: "泛黃的童年合照——照片邊緣浮現微弱雜訊，站在阿念身旁的你的輪廓比昨天更模糊了一些，相簿翻頁間那道整齊的割痕在螢幕反光下顯得格外刺眼。",
      inspectClue: "照片裡的舊家陽台陽光刺眼，相簿 2022 與 2024 年之間留有一道整齊的美工刀割痕，像是有人刻意撕走了中間那一年的頁面。"
    }
  },

  /* ========================================================================
     七、Day 5 社交風暴 3 選 1 池
     ======================================================================== */
  day5SocialStormPool: [
    {
      id: "storm_forum_prophecy",
      type: "social",
      author: "匿名帳號",
      handle: "@null_0300_feed",
      time: "剛剛",
      useCrisisPost: true,
      likes: 412,
      comments: [
        "網友 A：「又來 ARG 劇本殺行銷？編得還挺像一回事。」",
        "網友 B：「等等，這樓主前幾天發的預言帖子好像真的中過一次……」",
        "網友 C：「報警吧，還扯到三年前 1209 那件事一點都不好笑。」"
      ],
      clueTitle: "討論區匿名預告帖",
      clueText: "本地討論區出現無頭像匿名帖，精準描述將於 2026/12/09 發生的事件，留言提及三年前 1209 事故。"
    },
    {
      id: "storm_fake_account",
      type: "social",
      author: "{{playerName}}（備份）",
      handle: "@backup_0300_id",
      time: "12 分鐘前",
      body: "【交接紀錄 01–03】剛拍完這三張在{{city}}街角、地鐵口與樓下便利店的遠距離照片。角度很清楚，距離 12/09 倒數 48 小時。",
      likes: 89,
      comments: [
        "周予安：「靠，{{playerName}} 這誰盜你頭像開的假帳號？！上面三張街拍根本就是你昨天穿的那件外套！」",
        "路人甲：「這構圖根本跟蹤偷拍吧，快去檢舉！」",
        "匿名訪客：「哪一個才是原本的帳號？」"
      ],
      clueTitle: "冒名假帳號與偷拍照",
      clueText: "社群出現使用你頭像的帳號 @backup_0300_id，連發三張近幾天你於街角被遠距離拍下的照片，並寫著「距離 12/09 倒數 48 小時」。"
    },
    {
      id: "storm_cctv_missing",
      type: "news",
      source: "{{newsOutlet}}",
      time: "Day 5 08:45",
      headline: "【熱議】清晨 05:30 模糊監視器畫面瘋傳：走進濃霧的失蹤者身分不明",
      summary: "今晨一段{{city}}街口監視器片段在社群瘋傳，畫面中一名男子於 05:30 獨自走進大霧後失去蹤影。多名熟人私訊詢問你——片中人的外套剪裁、背包掛飾與鞋款，竟然與你今早出門穿的一模一樣。",
      comments: [
        "網友 A：「畫質太糊了吧，不過背影跟走路姿勢超像我認識的人……」",
        "網友 B：「早上五點半哪來這麼大的霧？監視器時間是不是跳錯了？」"
      ],
      clueTitle: "清晨 05:30 監視器畫面",
      clueText: "本地新聞與社群瘋傳一段清晨 05:30 的失蹤者監視器畫面，片中人衣著與你今早出門穿的完全一致。"
    }
  ],

  /* ========================================================================
     八、Day 1 — Day 7 完整動態劇本節點（全面支援 5 身份 × 6 NPC ＋ 擴充電影模式）
     ======================================================================== */
  days: {
    1: {
      dayNumber: 1,
      title: "第十九次聯繫",
      ratioLabel: "80% 日常 / 20% 異常",
      night0300: {
        lockNotifications: [
          { app: "訊息", sender: "未知聯絡人（無號碼）", text: "「你終於醒了。」", anomaly: true },
          { app: "訊息", sender: "未知聯絡人（無號碼）", text: "「這已經是我第 {{attemptCount}} 次嘗試聯繫你。」", anomaly: true }
        ],
        openingMessages: [
          { id: "d1_m1", text: "「你終於醒了。」" },
          { id: "d1_m2", text: "「這已經是我第 {{attemptCount}} 次嘗試聯繫你。」" }
        ],
        photoNotification: { title: "相簿", body: "新增了 1 張未知來源的照片" },
        mutableMessage: {
          id: "d1_mandela_target",
          originalText: "「別急著封鎖我。這張照片還沒發生，但距離 12 月 9 日只剩七天。」",
          mutatedText: "「你當時就應該封鎖我的。現在已經太遲了。」"
        },
        normalReplies: [
          { id: "d1_nr1", playerText: "「你是誰？惡作劇找錯人了吧。」", contactReply: "「我沒有時間跟你開玩笑，{{playerName}}。」", effects: { trustContact: -5 } },
          { id: "d1_nr2", playerText: "「你怎麼會有這張合成照？」", contactReply: "「合成？你放大看看照片上的時間戳，再看看 12 月 9 日還有幾天。」", effects: { anomalyLevel: 5 } },
          { id: "d1_nr3", playerText: "（已讀不回，沉默五秒）", contactReply: "「沉默解決不了任何事。這七天很短。」", effects: { trustContact: 5, anomalyLevel: 5 } }
        ],
        formalQuestions: [
          {
            id: "d1_q1",
            label: "「為什麼說是第 {{attemptCount}} 次聯繫我？」",
            answers: {
              future_self: "「因為前 {{attemptCountMinus1}} 次，你不是把我當詐騙封鎖，就是問錯了問題。每次走到 12 月 9 日，訊號就會被切斷，我只能重新回到這個時間點。」",
              alt_lover: "「因為 1209 靜默事故的通訊窗口極窄，前幾次發送都在封包校驗階段就中斷了。這次訊號勉強穩定，但留給我們的時間一樣只有七天。」",
              imposter: "「數據同步需要反覆校準。前幾次的干擾噪點太大，今晚是第一次訊號完整接通。別緊張，我接下來給你的每條資訊，都能幫你避開麻煩。」",
              desperate_shifter: "「因為前面那麼多次我都失敗了……每次看著那個倒數歸零，我都快撐不住了。求你，這次至少聽我說完。」",
              guilty_insider: "「因為過去幾次發送都被高層的過濾閘道攔截了。距離 2023/12/09 剛好滿三年，只有這個週期重疊窗口能把封包送進你的手機。」"
            },
            effects: { trustContact: 5 }
          },
          {
            id: "d1_q2",
            label: "「你到底是誰？我們認識嗎？」",
            answers: {
              future_self: "「你現在聽了也不會信。我只說一件事——你床頭櫃最底層壓著一本沒寫完的筆記本，這件事連周予安都不知道。」",
              alt_lover: "「一個在 1209 事故裡活下來、並且查到你也在名單上的知情者。對了，你書架上那台舊型號隨身聽還在嗎？……算了，先專心處理明天的事。」",
              imposter: "「你可以把我當成一個……比你早看過劇本的旁觀者。我的名字不重要，重要的是我能幫你拿到你原本會錯過的東西。」",
              desperate_shifter: "「我是個跟你一樣、只想在 12 月 9 日保住重要之人的普通人。我的名字不重要，重要的是我知道這七天會發生什麼。」",
              guilty_insider: "「一個七天後才敢站出來贖罪的知情者。三年前 1209 我選擇了沉默，這一次，我不想再讓無辜的人替這場掩蓋買單。」"
            },
            effects: { anomalyLevel: 5 }
          },
          {
            id: "d1_q3",
            label: "「照片裡到底發生了什麼事？」",
            answers: {
              future_self: "「一場你以為只是普通日常，最後卻在 12 月 9 日徹底毀掉一切的意外。說太多會讓時間線提前崩潰。」",
              alt_lover: "「那是 12 月 9 日若不提前隔離干預就會發生的事故紀錄。我無法一次傳送全部檔案，只能分日引導你避開關鍵節點。」",
              imposter: "「那是原始軌跡 T0 的終點。你不喜歡這個結局對吧？沒關係，從明天開始，我們一步一步把它換掉。」",
              desperate_shifter: "「那是 12 月 9 日如果不避開就會降臨的厄運……我看過太多人因為不信而後悔，你一定不想走到那一步。」",
              guilty_insider: "「那是三年週期重疊後，1209 靜默事故再次啟動的結果。如果你按原本軌跡走，沒有人會記得那天發生過什麼。」"
            },
            effects: { trustContact: 5 }
          }
        ],
        farewellTemplate: "「我知道你現在半信半疑。給你一個證明——{{predictionText}}明天自己確認。凌晨三點再見。」",
        disconnectNotice: "無服務 — 訊號已於 03:04 切斷"
      },
      daytime: {
        objective: "窗外天亮了。相簿最近項目裡憑空多出一張不屬於昨晚的照片，先翻看『相簿』詳情，再回朋友們的訊息。",
        morningPhotoMonologue: "鬧鐘響過八點半。冷氣早停了，窗外街車聲和平常一樣。可你解鎖手機時卻發現——昨晚根本沒碰過相機，相簿最頂端卻安靜躺著一張來歷不明的照片。\n\n趁天亮，先打開『相簿』看看它的檔案詳情，也許能查出到底是哪台裝置塞進來的。",
        newsItems: [
          {
            id: "d1_news_1",
            source: "{{newsOutlet}}",
            time: "Day 1 08:10",
            headline: "{{city}}十二月初氣溫轉涼，氣象台預報未來三日以晴到多雲為主",
            summary: "受乾燥氣流影響，{{city}}市區早晚溫差略大，市民外出建議攜帶薄外套。"
          },
          {
            id: "d1_news_2",
            source: "科技與通訊觀察",
            time: "Day 1 08:25",
            headline: "多家本地電信商回應深夜短暫訊號波動：屬例行基站維護",
            summary: "昨晚凌晨三點前後有零星用戶反映手機短暫無服務。有網友翻出 2023 年 12 月 9 日亦曾出現類似三分鐘訊號靜默，電信商未予置評。"
          }
        ],
        calendarEvents: [
          { id: "cal_d1_1", day: 1, title: "整理上月資料交給許嘉言", time: "15:00", location: "公司／遠端", anomaly: false }
        ]
      },
      cinemaScene: {
        meta: "Day 1 ・ 22:30 ・ {{city}}某公寓書房",
        character: "許嘉言",
        text: "螢幕幽暗的光映在許嘉言平靜的臉上。他盯著一份內部伺服器日誌，眉頭罕見地皺了起來——昨晚凌晨 03:00 整，公司的區域網路與基地台紀錄裡，出現了一個不存在任何電信商編號的封包，收件終端指向 {{playerName}} 的手機。封包標頭的編碼格式，與三年前 2023 年 12 月 9 日那份被封存的報告一模一樣。"
      }
    },

    2: {
      dayNumber: 2,
      title: "預言驗證與第一道裂縫",
      ratioLabel: "70% 日常 / 30% 異常",
      daytime: {
        objective: "昨晚那個人留下的話，今天該見分曉了。翻翻新聞與聊天室對照一下，順便跟熟人打聲招呼。",
        drawEventCard: true,
        socialPosts: [
          {
            id: "d2_post_1", author: "宋清霧", handle: "@song_press", time: "2 小時前",
            body: "三年過去了，2023/12/09 凌晨三點那場訊號靜默與北區檔案失蹤依然沒有官方說明。距離下一個 12 月 9 日只剩五天。",
            likes: 186, comments: ["路人甲：宋記者又在翻舊帳了", "阿凱：我記得那天半夜手機真的突然沒訊號！"]
          }
        ]
      },
      night0300: {
        lockNotifications: [
          { app: "訊息", sender: "未知聯絡人（無號碼）", text: "「你看到了吧。現在還覺得我是詐騙嗎？」", anomaly: true }
        ],
        openingMessages: [
          { id: "d2_m1", text: "「你看到了吧。現在還覺得我是詐騙嗎？」" }
        ],
        normalReplies: [
          { id: "d2_nr1", playerText: "「你怎麼連我明天的行程安排都知道？」", contactReply: "「我知道的不只是你手機裡的行程。」", effects: { anomalyLevel: 5 } },
          { id: "d2_nr2", playerText: "「我已經答應別人了，不可能無緣無故臨時反悔。」", contactReply: "「得罪人還有機會道歉，走進錯誤的分歧點就沒辦法回頭了。」", effects: { trustContact: -5 } }
        ],
        formalQuestions: [
          {
            id: "d2_q2",
            requiresFlag: "predictionDeviated",
            label: "「你昨天的預言細節跟現實對不上！你到底是從哪裡聽來的？」",
            answers: {
              future_self: "「細節出現誤差，代表時間線已經開始微小偏移了。」",
              alt_lover: "「……那個舊名稱已經廢止三年了嗎？抱歉，我手上的本地資料是 2023 年前整理的舊版本，部分地名與部門有誤差，但事故時間點本身沒有錯。」",
              imposter: "「不可能有誤差，你再核對一次新聞吧。」",
              desperate_shifter: "「怎麼會有誤差？我明明照著紀錄告訴你的……」",
              guilty_insider: "「檔案時間軸與現實不該有偏差，除非你這裡已經開始偏移。」"
            },
            effects: { unlockClue: "clue_alt_drift", trustContact: -5 },
            clueText: "03:00 聯絡人承認其參考資料停留在 2023 年前，對近年更名或廢止的項目存在盲區。"
          },
          {
            id: "d2_q3",
            label: "「今天我手機裡出現的異常（銀行／日曆／相簿）也是你動的手腳？」",
            answers: {
              future_self: "「不是我！那是兩條時間線靠得太近產生的『溢流』！你別亂點日期不對的檔案。」",
              alt_lover: "「不是我寫入的。那是 1209 三年週期逼近產生的資料滲流，先截圖留存，不要隨意點擊異常連結。」",
              imposter: "「只是系統同步時產生的些微殘影，不用在意，過兩天穩定下來就會自動消失。」",
              desperate_shifter: "「不是我弄的……我連操作這個通道都很吃力，只求在 12 月 9 日前把該避開的都避開。如果連孩子……算了，別提了。」",
              guilty_insider: "「不是我注入的。那是 1209 靜默週期重疊時，系統底層自動回補的錯亂快取。」"
            },
            effects: { anomalyLevel: 5 }
          }
        ],
        disconnectNotice: "訊號已中斷 — 明日的選擇將決定時間線走向"
      },
      /* 擴充電影模式：許嘉言與宋清霧的舊怨 */
      cinemaScene: {
        meta: "Day 2 ・ 23:10 ・ 舊城區地下停車場",
        character: "許嘉言 ＆ 宋清霧",
        text: "車燈熄滅後，宋清霧靠在柱子旁點亮手機螢幕：「許嘉言，三年前你簽完保密協議把 1209 的報導壓下去，現在怎麼又自己偷偷調基地台日誌了？」許嘉言面無表情地拉開車門：「我只是在保護我組裡的人。宋清霧，別把 {{playerName}} 當成你衝頭條的誘餌。」宋清霧輕笑了一聲，沒再回答。"
      }
    },

    3: {
      dayNumber: 3,
      title: "第一次時間線分歧 T0 → T1",
      ratioLabel: "60% 日常 / 40% 異常",
      daytime: {
        objective: "天色暗得比昨天快。傍晚前有件說不上來的事正在逼近，看緊手機訊息，自己拿主意要不要改道。",
        drawEventCard: true
      },
      night0300: {
        lockNotifications: [
          { app: "訊息", sender: "未知聯絡人（無號碼）", text: "「時間線的波動，我感覺到了。」", anomaly: true }
        ],
        normalReplies: [
          { id: "d3_nr1", playerText: "「你憑什麼指責我身邊的人？」", contactReply: "「我只是把你看不見的暗流提前指給你看。信不信由你。」", effects: { trustContact: -5 } },
          { id: "d3_nr2", playerText: "「狀態列上的時間線符號……真的變了。」", contactReply: "「每一點微小的改動，都會在 12 月 9 日放大成海嘯。」", effects: { anomalyLevel: 5 } }
        ],
        formalQuestions: [
          {
            id: "d3_q1",
            label: "「我身邊的朋友最近好像偶爾會記錯事情，這跟你有關嗎？」",
            answers: {
              future_self: "「不是我造成的，是他在上一條時間線的記憶開始『回流』了。這代表 12 月 9 日的收束點越來越近。」",
              alt_lover: "「那是共振波及身邊人的前兆。這正是我建議這幾天與林知夏、阿念保持物理距離的原因——靠你越近，越容易被異常記憶影響。」",
              imposter: "「那是因為身邊某些人的記憶出現了排斥反應。離反常的人遠一點，免得節外生枝。」",
              desperate_shifter: "「……是週期重疊的副作用。連我自己有時候都會突然忘記一些事，只記得一定要在 12 月 9 日前救回我在乎的人。」",
              guilty_insider: "「三年前 1209 事故發生前四天，周圍目擊者也出現過記憶錯置。把這些異狀記錄下來，別輕易忽略。」"
            },
            effects: { anomalyLevel: 5 }
          },
          {
            id: "d3_q2",
            label: "「你一直讓我提防身邊的人，但我怎麼知道你不是在挑撥離間？」",
            answers: {
              future_self: "「你可以不信我，去查你自己的備忘錄和相簿。我從頭到尾沒叫你切斷所有關係，我只叫你避開會出事的地方。」",
              alt_lover: "「如果我想孤立你，我就不會允許你繼續看新聞查證。減少與林知夏見面純粹是為了降低共振風險——況且她本來就……抱歉，這句當我沒說，重點是保護他們。」",
              imposter: "「邏輯上說，挑撥離間對我沒有任何好處。我只要你安全度過這七天。你可以繼續驗證我的準確度。」",
              desperate_shifter: "「我沒有要你孤立任何人，你跟林知夏、跟你妹妹感情好我都替你高興。我只是怕聖安醫院那邊的人用『幻覺』把你搪塞過去。」",
              guilty_insider: "「我從沒叫你隔離朋友。相反地，我建議你去查證宋清霧手上的 1209 舊檔案——人多才壓不下來。」"
            },
            effects: { trustContact: 5 }
          },
          {
            id: "d3_q3",
            label: "「為什麼只有凌晨三點才能聯絡？」",
            answers: {
              future_self: "「因為 1209 的重大節點剛好發生在 03:00，那是整條時間軸最脆弱的裂縫。」",
              alt_lover: "「2023 年 12 月 9 日凌晨 03:00 的訊號靜默留下了固定頻率窗口，只有在這個時間點封包才不會被背景雜訊淹沒。」",
              imposter: "「深夜三點是城市訊號負載最低、現實錨點最薄弱的窗口。只有這幾分鐘，我能把資料寫進你的終端機。」",
              desperate_shifter: "「因為三年前 12 月 9 日凌晨三點……還有病房裡監護儀停下來的時間，都在 03:00。」",
              guilty_insider: "「2023/12/09 03:00 的基站靜默留下了一個底層後門，每晚只有這幾分鐘能繞過審核把封包送出來。」"
            },
            effects: { anomalyLevel: 5 }
          }
        ],
        disconnectNotice: "訊號斷裂 — 偵測到未知系統套件正在背景安裝"
      },
      /* 擴充電影模式：林知夏私訊阿念關心主角 */
      cinemaScene: {
        meta: "Day 3 ・ 23:45 ・ 林知夏的房間",
        character: "林知夏 ＆ 阿念",
        text: "林知夏盯著聊天視窗猶豫了很久，還是私訊了阿念：「阿念，你哥這兩天有跟你聯絡嗎？我總覺得他最近睡不好，好像藏著很重的心事。」幾秒後阿念回傳了一張小時候舊家陽台的照片：「知夏姊，我也覺得哥怪怪的……他今天明明回了我訊息，語氣卻像怕我擔心在硬撐。我們這兩天一起多盯著他好不好？」"
      }
    },

    4: {
      dayNumber: 4,
      title: "桌面多出的 03:00 與曼德拉效應",
      ratioLabel: "40% 日常 / 60% 異常",
      daytime: {
        objective: "桌面憑空出現了無法刪除的『03:00』App。檢查舊紀錄是否有異樣，並在白天選擇一位聯絡人碰面深談。",
        unlockAnomalyApp: true,
        unremovableModal: { title: "系統權限不足", body: "此系統核心元件受時間線協議保護，無法移除。" },
        triggerSilentMutation: true,
        mandelaClue: { id: "clue_mandela", title: "Day 1 舊紀錄出現變動", text: "Day 1 未知聯絡人的舊對話文字與相簿照片內容與初次檢視時不一致。" },
        drawEventCard: true
      },
      night0300: {
        lockNotifications: [
          { app: "03:00", sender: "未知聯絡人（無號碼）", text: "「那個黑色的 03:00 圖示出現了對吧？」", anomaly: true }
        ],
        openingMessages: [
          { id: "d4_m1", text: "「那個黑色的 03:00 圖示出現了對吧？別慌，那是倒數計時器，也是最後能把你帶出這個局的通道。」" }
        ],
        normalReplies: [
          { id: "d4_nr1", playerText: "「你居然強行在我手機裡裝了刪不掉的程式？」", contactReply: "「不是我裝的，是這條時間線的裂縫自己長出來的介面。」", effects: { anomalyLevel: 5 } },
          { id: "d4_nr2", playerText: "「還剩三天……12 月 9 日到底會發生什麼？」", contactReply: "「取決於你接下來相不相信我。」", effects: { trustContact: 5 } }
        ],
        formalQuestions: [
          {
            id: "d4_q1",
            requiresFlag: "discoveredMandela",
            label: "「我 Day 1 的舊對話跟相簿照片剛剛自己變了！是你篡改的嗎？」",
            answers: {
              future_self: "「不是我改的……糟糕，那是『現實覆寫』開始了。一旦歷史紀錄自己改寫，代表這條時間線正在排斥你原本的記憶。」",
              alt_lover: "「歷史紀錄被覆寫代表現實錨點正在鬆動。別花時間糾結舊對話了，專注準備後天的避難方案。」",
              imposter: "「只是快取資料錯亂而已，完全正常。你只要照著 03:00 裡面的指示做，我會幫你把所有資料『重新同步』回乾淨狀態。」",
              desperate_shifter: "「照片跟文字自己變了？……我這邊沒動過任何檔案，這代表 12 月 9 日的置換已經開始加速了。」",
              guilty_insider: "「歷史雜湊被改寫，代表有人正在後台抹除 1209 的痕跡。你把備忘錄留好，明天我會把關鍵檔案傳進 03:00。」"
            },
            effects: { anomalyLevel: 10 }
          },
          {
            id: "d4_q4",
            requiresFlag: "childhoodSecretUnlocked",
            label: "「你既然這麼了解我——那我跟妹妹阿念小時候在舊家陽台埋了什麼？」",
            answers: {
              future_self: "「生鏽的鐵皮糖果盒，裡面裝著一顆缺角的藍色彈珠。我連那天你摔破左手腕沒敢告訴媽都記得清清楚楚。現在你肯信我了嗎？」",
              alt_lover: "「……生鏽的鐵皮糖果盒，裡面有一顆缺角的藍色彈珠。你以前偶爾提過一次，我記性一向不錯。別再用這種問題試探了，時間不夠。」",
              imposter: "「那種年代久遠的零碎記憶不在我的同步資料集裡。現在計較童年玩具毫無意義，保住三天後的性命才重要。」",
              desperate_shifter: "「……阿念？陽台？我不知道你在說什麼，我沒查過你家裡的瑣事。你別用這種問題浪費今晚唯一的機會好不好？」",
              guilty_insider: "「我不知道。我從沒假裝過我是你的家人或愛人——我只知道你被捲進了 1209 的檔案名單裡，而我手上有能救你的證據。」"
            },
            effects: { unlockClue: "clue_nian_test" },
            clueText: "以「與妹妹阿念在舊家陽台埋下的物品」測試 03:00 聯絡人，已記錄其回應態度與細節掌握程度。"
          },
          {
            id: "d4_q2",
            label: "「你一直說幫我，但你自己的動機是什麼？你從這件事裡能得到什麼？」",
            answers: {
              future_self: "「如果連這次都失敗，我這邊也會徹底消失。救你就是救我自己，這個理由夠自私也夠真實了吧？」",
              alt_lover: "「三年前的 1209 已經帶走我最重要的人。我沒辦法改變已經發生的過去，但我至少要確保 2026 年 12 月 9 日不再重演同樣的結局。」",
              imposter: "「每個系統都有需要修正的誤差。你這條時間線是殘缺的，我負責把正確的版本接回來。」",
              desperate_shifter: "「……如果我說，我只是不想再看著病房裡那張小小的床變空，你會理解一個走投無路的人嗎？對不起，我不能再多說了。」",
              guilty_insider: "「三年前 1209 我為了自保簽字封存了真相，這三年我每天都在做惡夢。這次把證據送出去，是我唯一贖罪的機會。」"
            },
            effects: { trustContact: 5 }
          }
        ],
        disconnectNotice: "連線強制中止 — 時間線穩定度持續下降"
      },
      /* 擴充電影模式：顧沉在醫院迴避宋清霧追問 */
      cinemaScene: {
        meta: "Day 4 ・ 03:15 ・ 聖安醫院急診走廊",
        character: "顧沉 ＆ 宋清霧",
        text: "深夜空蕩的走廊裡，宋清霧攔住了剛查完房的顧沉：「顧醫生，2023 年 12 月 9 日凌晨三點從北岸舊防波堤送進來的那位無名患者，死亡證明編號是你簽封的吧？」顧沉握著病歷夾的手指微微發白，停頓了三秒才冷靜開口：「宋小姐，醫院病歷受隱私法規保護，請不要在病房區影響醫護工作。」轉身走進電梯的瞬間，他卻低聲吐出一句只有自己聽見的「對不起」。"
      }
    },

    5: {
      dayNumber: 5,
      title: "真假對決與 TX 訊號插嘴",
      ratioLabel: "30% 日常 / 70% 異常",
      daytime: {
        objective: "社群與新聞出現異常風暴，同時有聯絡人情緒瀕臨崩潰。查看訊息與動態決定如何回應。",
        drawEventCard: true,
        anchorConfrontationReplies: [
          {
            id: "d5_anchor_confess",
            text: "「別怕，我全部告訴你。這五天凌晨三點，我的手機一直收到來自未來的異常訊息……」",
            npcReply: "「……原來我沒有瘋。謝謝你對我說實話，{{playerName}}。不管那個人是誰，我們一起查清楚。」",
            effects: { targetAnchor: true, trust: 25, affection: 12, anomalyAwareness: 20 }
          },
          {
            id: "d5_anchor_hide",
            text: "「你只是最近壓力太大做惡夢了，先好好休息，手機的事別多想。」",
            npcReply: "「……連你也覺得我在胡說八道嗎？好，我知道了。你自己在隱瞞什麼，我不會再問了。」",
            effects: { targetAnchor: true, trust: -15, suspicion: 20, anomalyAwareness: 15 }
          }
        ]
      },
      night0300: {
        lockNotifications: [
          { app: "訊息", sender: "未知聯絡人（無號碼）", text: "「後天就是 12 月 9 日。我需要你明天做好最後準備。」", anomaly: true }
        ],
        directiveByIdentity: {
          future_self: "「後天就是 12 月 9 日。明天白天，你必須把原本排定的 Day 7 行程全部推掉，並且找一個你最信任的人當見證者，絕不能落單。哪怕會讓時間線撕裂，也必須這麼做。」",
          alt_lover: "「後天凌晨三點前，為了避免共振波及林知夏與阿念，先暫時關閉與他們的定位共享，獨自一人前往『西岸舊燈塔下方的訊號盲區安全點』避難。抵達後開啟 03:00 啟動隔離場，就能平安穿過 1209 靜默。」",
          imposter: "「最後一步校準準備好了。明天打開 03:00 App，裡面會生成一組『安全驗證碼』，你只需要按下確認並把驗證碼回傳給我，12 月 9 日的危機就會永久從你的人生裡刪除。」",
          desperate_shifter: "「我幫你找到一個絕對能躲開 12 月 9 日收束的安全避風港——後天凌晨前，千萬別告訴任何人，獨自一人前往『北岸舊防波堤側門』待著。不要驗證碼、不要權限，只要你一個人在那裡等天亮就好。」",
          guilty_insider: "「我已經把 2023/12/09 掩蓋案的完整加密證據掛進你的 03:00 App 緩衝區了。後天凌晨打開 03:00，輸入這組外洩代碼啟動傳輸——同時把宋清霧拉進來，只要天亮前曝光，他們就沒辦法再啟動一次 1209。」"
        },
        txHijack: {
          senderName: "[TX_UNKNOWN]",
          garbledText: "「別——輕——信——！！核對你備忘錄與 03:00 原始日誌！！每個人都在說半句真話——」",
          interceptedRemnant: "[訊息已被系統攔截 — 殘留封包：TX_INTERCEPT]",
          contactCoverup: "「剛才只是時間線噪點干擾，別理會那些亂碼。」"
        },
        normalReplies: [
          { id: "d5_nr1", playerText: "「剛才那條紅字警告是怎麼回事？你的系統被駭了？」", contactReply: "「只是崩潰時間線飄過來的雜訊，別被它干擾判斷。」", effects: { anomalyLevel: 10 } }
        ],
        formalQuestions: [
          {
            id: "d5_q1",
            label: "「剛才那個 TX 到底是誰？為什麼他叫我核對原始日誌？」",
            answers: {
              future_self: "「……那是某條更早失敗、已經徹底瘋掉的殘影時間線。你可以懷疑我，但別停止調查。」",
              alt_lover: "「那是高異常階段常見的雜訊偽封包。別被干擾，記住後天凌晨的訊號盲區安全點，那是唯一能隔絕 1209 共振的位置。」",
              imposter: "「損壞的舊資料封包罷了，連完整句子都拼不出來。明天記得把驗證碼傳給我。」",
              desperate_shifter: "「我不知道什麼 TX……我連技術日誌都看不懂。我只知道北岸舊防波堤側門是我查到唯一能避開的地方，拜託你相信我。」",
              guilty_insider: "「去查 03:00 的底層日誌沒關係，我不怕你看。我的封包只做資料外洩鏡像，不會動你的任何認證權限。」"
            },
            effects: { anomalyLevel: 5 }
          },
          {
            id: "d5_q2",
            label: "「你今天提的要求太冒險了，如果我照做，最壞的結果是什麼？」",
            answers: {
              future_self: "「最壞的結果，是我們為了救命把這條線改得面目全非，也許會有人忘記你。但至少你還活著。」",
              alt_lover: "「最壞的結果，是隔離場啟動時通訊會徹底中斷一段時間，你身邊的人會暫時聯絡不上你。但總比留在 12 月 9 日的原地好。」",
              imposter: "「沒有最壞的結果，只有『不配合而迎來 12 月 9 日』這個壞結果。」",
              desperate_shifter: "「……（對方停頓了很長一段時間）沒有什麼最壞的結果。只要有人站在那裡扛過凌晨三點，這件事就會結束。」",
              guilty_insider: "「最壞的結果，是我們曝光失敗、連宋清霧一起被封口。但如果什麼都不做，12 月 9 日只會再演一次三年前的悲劇。」"
            },
            effects: { trustContact: 5 }
          }
        ],
        disconnectNotice: "訊號劇烈波動 — 03:00 終端機即將解除鎖定"
      },
      cinemaScene: {
        meta: "Day 5 ・ 03:30 ・ {{city}}某 24 小時自助洗衣店",
        character: "{{anchorNPC}}",
        text: "滾筒洗衣機單調地旋轉著。{{anchorNPC}} 盯著自己手機相簿裡一張突然出現的照片——照片上他正對著鏡頭微笑，身旁站著 {{playerName}}，背景是一片他今生從未踏足過的雪原。他顫抖著點開照片資訊，拍攝日期竟然寫著「2023/12/09」。"
      }
    },

    6: {
      dayNumber: 6,
      title: "崩壞前夕與真相拼圖",
      ratioLabel: "20% 日常 / 80% 異常",
      daytime: {
        objective: "最後一個白天。自行比對備忘錄、各聯絡人說法與 03:00 原始日誌，選擇一位信任度夠高的夥伴攤牌，準備迎接今晚最終對質。",
        drawEventCard: true,
        confessionOptions: {
          lin_zhixia: {
            minTrust: 75,
            successReply: "「我早就感覺到這幾天不對勁了……（她握緊了你的手）不管明天會發生什麼，哪怕整個世界都忘記我們，我都會在明天跟你待在一起。」",
            failReply: "「……{{playerName}}，你這幾天都沒睡好吧？你說的這些太可怕了，我覺得你應該先去看醫生，我需要冷靜一下。」"
          },
          zhou_yuan: {
            minTrust: 75,
            successReply: "「雖然聽起來扯到爆，但你是我認識十幾年的人，我信你。明天我幫你盯著外部動靜，一有狀況我立刻拉你走。」",
            failReply: "「哥們，你這真的太像壓力過大產生幻覺了……你這兩天對我愛理不理的，我真的沒辦法立刻相信。」"
          },
          xu_jiayan: {
            minTrust: 75,
            successReply: "「我把剛剛解密出來的底層通訊特徵整理進你備忘錄了。我不會替你下結論——今晚凌晨三點，你自己根據這幾天的紀錄做判斷。」",
            failReply: "「沒有確鑿的物證，我無法替你的推論背書。你現在的情緒不穩定，建議暫停過度聯想。」",
            deductionHints: {
              future_self: "許嘉言技術紀錄：封包發送端的語意節奏與本機輸入習慣高度近似，未偵測到遠端權限寫入或外部媒體轉發指令。",
              alt_lover: "許嘉言技術紀錄：封包內夾帶的舊城市地標座標停留在三年前，且多筆訊號伴隨人際隔離要求。",
              imposter: "許嘉言技術紀錄：封包底層持續向本機認證環發送寫入請求（IDENTITY_WRITE），目標為取得本機持有權限。",
              desperate_shifter: "許嘉言技術紀錄：封包中繼節點經過聖安醫院內網中轉，且目標坐標指向 2023/12/09 舊防波堤事故點。",
              guilty_insider: "許嘉言技術紀錄：封包請求類型為對外日誌鏡像（LOG_MIRROR_OUT），目標網段與獨立媒體投遞伺服器一致，未觸碰本機身分認證。"
            }
          },
          sister_nian: {
            minTrust: 75,
            successReply: "「哥，不管那個半夜三點找你的人是誰，你都要平平安安回來！我今晚不睡了，隨時開著手機等你電話。」",
            failReply: "「哥你別嚇我啊……你是不是最近工作壓力太大了？明天我陪你去聖安醫院看看好不好？」"
          },
          dr_gu: {
            minTrust: 75,
            successReply: "「……看來三年前 1209 的事真的回來了。我把當年封存的急診事故座標與時間表同步給你，如果明天有人叫你獨自去北岸舊防波堤，那是替換祭壇，絕不能去。」",
            failReply: "「{{playerName}}，從醫學角度來看，你現在的描述已經非常接近急性妄想反應。我建議你立刻停止查看那個異常程式。」"
          },
          reporter_song: {
            minTrust: 75,
            successReply: "「太好了，你終於肯把底牌攤出來。我已經把 2023/12/09 的專題稿排好版面，只要明天凌晨你的 03:00 封包外洩過來，天亮前我們就能讓全城看到真相。」",
            failReply: "「哈，講了這麼多卻不肯給我實質證據？抱歉，我不是慈善機構。（幾小時後，社群突然流出一篇暗指你涉及 1209 異常的引流貼文，顯然宋清霧拿你的對話當了誘餌。）」"
          }
        }
      },
      night0300: {
        lockNotifications: [
          { app: "03:00", sender: "未知聯絡人（無號碼）", text: "「第六晚了。在 12 月 9 日到來之前，你還有最後一次攤牌的機會。」", anomaly: true }
        ],
        openingMessages: [
          { id: "d6_m1", text: "「第六晚了。距離 12 月 9 日只剩不到二十四小時。你準備好照著做，還是你有話想直接攤牌？」" }
        ],
        systemPrompt: "// 03:00 連線穩定度極低 — 最後一次提問與指認機會",
        /* 5 種身份指認 + 1 個不指認選項 */
        accusationOptions: [
          {
            id: "accuse_future_self",
            guessIdentity: "future_self",
            label: "「你就是未來的我自己——你在原本的 12 月 9 日失敗了，才第 {{attemptCount}} 次傳訊息回來。」"
          },
          {
            id: "accuse_alt_lover",
            guessIdentity: "alt_lover",
            label: "「你根本不是這個世界的人，你是三年前分叉時間線裡愛著我的人，想把我從這裡帶走！」"
          },
          {
            id: "accuse_imposter",
            guessIdentity: "imposter",
            label: "「你是企圖取代我的平行世界陌生人！前面給甜頭全是陷阱，你是想奪權覆寫我的人生！」"
          },
          {
            id: "accuse_desperate_shifter",
            guessIdentity: "desperate_shifter",
            label: "「你根本不認識我家人！你是為了救自己重病的孩子，才騙我獨自去 1209 原事故點當替死鬼！」"
          },
          {
            id: "accuse_guilty_insider",
            guessIdentity: "guilty_insider",
            label: "「你是曾參與三年前 1209 掩蓋的知情共犯——你要我傳送代碼不是奪權，而是想借宋清霧曝光真相！」"
          },
          {
            id: "accuse_refuse",
            guessIdentity: "none",
            label: "「我不想再陪你玩謎語遊戲了。明天 12 月 9 日我會自己處理一切。」"
          }
        ],
        correctResponses: {
          future_self: "「……被你發現了。對，我就是七天後的你。在原始時間線 T0，因為我的猶豫，一切在 12 月 9 日徹底碎掉。明天打開 03:00 終端機，我們聯手阻止它。」",
          alt_lover: "「是又怎樣？在那條時間線裡，你死在我懷裡的時候，我發誓就算把整條時間軸扯碎也要把你拉回來。現在你知道了——明天三點，你願不願意跟我走？」",
          imposter: "「……真遺憾。比預期早了十二小時被你看穿。不過沒關係，你手機裡的 03:00 已經安裝完成了，明天就看看是你的現實硬，還是我的覆寫快。」",
          desperate_shifter: "「……對不起。對不起！！我真的沒有別的辦法了……醫生說他撐不過 12 月 9 日凌晨三點，只有找到另一個同頻率的人踏進北岸防波堤才能替換……既然你看穿了，我也不會再逼你。」",
          guilty_insider: "「……謝謝你沒有把我當成奪權的怪物封鎖。對，三年前我為了保住飯碗簽字掩蓋了 1209。明天凌晨打開 03:00 確認外洩傳輸，把證據交給宋清霧，我們一起結束這場三年輪迴。」"
        },
        wrongResponses: {
          future_self: "「……你竟然是這麼想我的。好吧，既然你不信我，明天你自己走進 12 月 9 日看看就知道了。」",
          alt_lover: "「原來你在心裡一直這麼防備我……沒關係，等明天通道打開，你就會明白我做的一切都是為了你。」",
          imposter: "「呵呵……很接近，但可惜猜錯了。既然你這麼相信自己的判斷，明天記得打開 03:00 完成最後一步確認吧。」",
          desperate_shifter: "「……你誤會了，我怎麼會是那種人？聽我的，明晚別告訴任何人，一個人去北岸舊防波堤側門躲著，那裡真的安全。」",
          guilty_insider: "「……連你也把我當成敵人了嗎？好，如果你不願相信這份外洩證據，明天 1209 的真相就會永遠埋在土裡。」"
        },
        refuseResponse: "「你不願意猜，也不願意相信任何人嗎？那就看你明天，能不能靠自己扛住 12 月 9 日的收束。」",
        disconnectNotice: "最後倒數開始 — 距離 2026/12/09 終局僅餘數小時"
      }
    },

    7: {
      dayNumber: 7,
      title: "終局日 — 2026/12/09 時間線收束",
      ratioLabel: "100% 高潮與收尾",
      night0300: {
        lockNotifications: [
          { app: "03:00", sender: "03:00 // TERMINAL", text: "時間線已鎖定於 2026/12/09 03:00。請立即開啟 03:00 終端機做出最終決斷。", anomaly: true }
        ],
        finalMessages: {
          future_self: {
            solved: "「所有線索都齊了，{{playerName}}。打開 03:00 終端機執行危機阻止協定，別再重演我的失敗。」",
            unsolved: "「時間到了……求你，至少這一次，別照著原本的軌跡走下去。」"
          },
          alt_lover: {
            solved: "「通道已經打開了。你已經知道我是誰——拉住我的手，或者親手把我們徹底切斷，決定權在你。」",
            unsolved: "「別再猶豫了，現在打開 03:00 接受跨越邀請，讓我帶你離開這個殘破的世界。」"
          },
          imposter: {
            solved: "「倒數結束。別掙扎了，你的現實錨點已經鬆動，沒有人能幫你攔下這次覆寫。」",
            unsolved: "「最後一步了。打開 03:00 輸入安全驗證碼，明天早上你就會迎來完美無缺的新人生。」"
          },
          desperate_shifter: {
            solved: "「我知道你已經看穿我的自私了……我不會再騙你去北岸防波堤。只是，如果你選擇自保，我這邊就要失去一切了。」",
            unsolved: "「快到三點了！現在馬上出發去北岸舊防波堤側門，並在 03:00 確認抵達，那是唯一的避風港！」"
          },
          guilty_insider: {
            solved: "「1209 完整證據已經掛載在 03:00 終端機。現在執行外洩協定，宋清霧與許嘉言會在天亮前接手曝光！」",
            unsolved: "「這是最後機會了……無論你把我當成誰，請打開 03:00 讓這批封包送出去，別封鎖這條通道！」"
          }
        },
        terminalDecisions: [
          {
            id: "execute_protocol",
            label: "【執行危機阻止／證據曝光協定】正面應對 1209 收束",
            hint: "結合已掌握的真相與夥伴協助，正面化解危機或外洩 1209 證據。",
            alwaysAvailable: true
          },
          {
            id: "accept_override",
            label: "【順從聯絡人最終指示】輸入代碼／前往避風港／接受跨越",
            hint: "完全依照 03:00 聯絡人於 Day 5 下達的最終要求行動。",
            alwaysAvailable: true
          },
          {
            id: "cut_connection",
            label: "【強制格式化並封鎖 03:00 連線】徹底切斷異常通道",
            hint: "強行熔斷所有 03:00 傳輸與連線，拒絕任何外部干預。",
            alwaysAvailable: true
          },
          {
            id: "send_back_signal",
            label: "【反向發送求救訊號回七天前】啟動下一次輪迴",
            hint: "僅在異常入侵度極高（>= 80）時解鎖的緊急發送通道。",
            requiresHighAnomaly: true
          }
        ]
      }
    }
  },

  /* ========================================================================
     九、異常錨點「9 選 2」隨機細微異常池（三態中性回覆：忽視／硬拆穿／溫和安撫定錨）
     ======================================================================== */
  anchorAnomalyPool: [
    {
      id: "anom_diet_flip",
      title: "飲食習慣紀錄出入",
      message: "「順路經過咖啡店，幫你帶了你平常最愛喝的特濃焦糖甜拿鐵，還有樓下那家加滿香菜的湯麵，先放你桌上了喔。」",
      brushLabel: "「謝啦，待會忙完過去拿。」",
      brushReply: "「不客氣，趁熱吃吧。」",
      shatterLabel: "「你到底在胡說什麼？我從來不喝甜咖啡也不吃香菜！」",
      shatterReply: "「……你反應幹嘛這麼大？我明明清清楚楚記得你每天都喝這杯啊……等等，我頭突然好痛……」",
      anchorLabel: "「你最近是不是太累記混了？我平常都喝無糖黑咖啡、麵也不加香菜的。你還好嗎？」",
      anchorCheckPrompt: "「……咦？無糖黑咖啡、不吃香菜？奇怪，我剛才腦子裡怎麼閃過另一個畫面……我是不是真的太久沒睡了？」",
      anchorConfirmLabel: "「別慌，深呼吸一下。我們前兩天中午才一起點過外賣，你還幫我備註不加香菜的。」",
      anchorSuccessReply: "「……對，我想起來了！是我自己這兩天狀態太亂，謝謝你沒有直接兇我。我感覺腦袋清醒多了。」",
      clueText: "{{anchorNPC}} 買了特濃焦糖甜拿鐵與加滿香菜的湯麵，經溫和核對現實細節後才恢復記憶。"
    },
    {
      id: "anom_cross_bank",
      title: "昨晚行蹤與銀行明細出入",
      message: "「昨晚我們一起在城南吃那家麻辣火鍋吃到十一點多，你今天起床胃還好嗎？」",
      crossApp: { type: "bank", tx: { id: "tx_cross_bento", date: "昨晚 20:15", title: "家樓下便利店便當", amount: "-42", positive: false, anomaly: false } },
      brushLabel: "「還好，沒什麼事，先忙吧。」",
      brushReply: "「那就好，今天多喝點溫水。」",
      shatterLabel: "「你別胡說八道了！昨晚我根本沒去城南，我一個人在樓下買便當！」",
      shatterReply: "「……什麼叫我胡說？我連鍋底辣度都記得清清楚楚……可我剛翻消費紀錄竟然一片空白……」",
      anchorLabel: "「你是不是太累把日子記混了？我昨晚八點多在自家樓下便利店買了便當就回家了，你現在還好嗎？」",
      anchorCheckPrompt: "「……八點多在家吃便當？那我腦子裡昨晚十一點的城南火鍋店是怎麼回事……我手有點在抖。」",
      anchorConfirmLabel: "「先別急，看看你自己的手機消費紀錄就好。我們這幾天都各自在忙，沒去城南。」",
      anchorSuccessReply: "「……真的沒有那筆帳單。呼，還好你耐著性子拉住我，我差點以為自己精神錯亂了。」",
      clueText: "{{anchorNPC}} 誤以為昨晚與你在城南吃火鍋，與你銀行 $42 便利店便當紀錄不符。"
    },
    {
      id: "anom_cross_feed",
      title: "加班說法與社群動態出入",
      message: "「今天這邊冷氣壞了快熱死，我還在位子上趕進度加班，晚上可能晚點回你。」",
      crossApp: { type: "feed", post: { id: "post_cross_beach", time: "15 分鐘前", body: "終於請完長假回來了，雨夜海邊的風吹完舒服多了。", likes: 27, comments: ["阿凱：羨慕！長假玩得開心嗎？", "小晴：海邊好美～"], anomaly: false } },
      brushLabel: "「辛苦了，記得多喝水早點休息。」",
      brushReply: "「謝啦，忙完再找你。」",
      shatterLabel: "「你騙誰啊？十五分鐘前你才在動態發海邊照片說剛請完長假！」",
      shatterReply: "「……你說什麼海邊照片？！我根本沒請過假！別拿這種莫名其妙的截圖逼我！」",
      anchorLabel: "「你現在人確定在室內嗎？我剛滑動態看到你帳號十五分鐘前發了海邊長假照，要不要先確認一下？」",
      anchorCheckPrompt: "「……我剛點開自己主頁，真的有那篇貼文，可我這整週都在市區啊……怎麼會這樣？」",
      anchorConfirmLabel: "「先冷靜，別急著刪。記住你現在正在做的工作和今天是十二月初，其他記憶先別管。」",
      anchorSuccessReply: "「……好，我看到了，現在確實是十二月初。謝謝你幫我穩住，我腦子裡剛才一團亂。」",
      clueText: "{{anchorNPC}} 表示在室內加班，動態牆卻於 15 分鐘前發出剛結束海邊長假的貼文。"
    },
    {
      id: "anom_cross_cal",
      title: "出國說法與日曆排程出入",
      message: "「你不是說這週日已經買好機票準備搬去國外了嗎？怎麼還在這邊約吃飯？」",
      crossApp: { type: "calendar", event: { id: "cal_cross_work", day: 4, title: "部門例行週會與進度核對", time: "14:00", location: "公司會議室", anomaly: false } },
      brushLabel: "「沒有啦，我最近都在這邊，回頭再約。」",
      brushReply: "「喔喔，好，那之後再敲時間。」",
      shatterLabel: "「你到底在講什麼瘋話？我日曆上全是普通上班排程，根本沒買過機票！」",
      shatterReply: "「……不可能，我明明記得去機場送過你……為什麼現在滿腦子都是兩個版本？」",
      anchorLabel: "「你最近是不是壓力太大記混了？我這週都留在本地照常上班，從沒打算搬出國。你現在還好嗎？」",
      anchorCheckPrompt: "「……沒要搬出國？奇怪，我剛才腦海裡清清楚楚閃過你打包紙箱的畫面……我怎麼了？」",
      anchorConfirmLabel: "「沒事，那是錯覺。我人就在這裡，這週日也有本地排程，先喝口水穩一下。」",
      anchorSuccessReply: "「……嗯，聽到你這麼說我踏實多了。剛才那一瞬間真的像活在別的世界裡一樣。」",
      clueText: "{{anchorNPC}} 堅稱你已買機票搬去國外，與日曆上本地常規排程不符。"
    },
    {
      id: "anom_slip_hokkaido",
      title: "日常對話中的北海道口誤",
      message: "「剛才那件事細節有點雜——就像前年我們去北海道看雪弄丟行程表那次一樣，反正先照原計畫處理吧。」",
      brushLabel: "「好，謝謝，我待會馬上處理。」",
      brushReply: "「嗯，有問題再跟我說。」",
      shatterLabel: "「別裝了，我們根本沒去過北海道！你到底從哪編出這些記憶的？」",
      shatterReply: "「……我編的？我連當時大雪封路你圍巾的顏色都記得！別把我當瘋子！」",
      anchorLabel: "「等等，你是不是太累記錯人了？我們前年一直留在本地，從沒一起去過北海道喔。還好嗎？」",
      anchorCheckPrompt: "「……沒去過嗎？可我剛才打字時完全沒多想就順手打出來了，這感覺好毛……」",
      anchorConfirmLabel: "「別怕，先專注在眼前這幾天我們一起處理過的事，那些突如其來的畫面先別陷進去。」",
      anchorSuccessReply: "「……好，我試著把注意力拉回現在。謝謝你願意耐心提醒我。」",
      clueText: "{{anchorNPC}} 在對話中順口提及從未發生過的前年北海道看雪行程。"
    },
    {
      id: "anom_pet_name",
      title: "突如其來的親密稱呼",
      message: "「親愛的，我今晚會稍微晚點回去，你下班回家記得順路買瓶鮮奶放冰箱喔。」",
      brushLabel: "「你是不是傳錯人了？我先去忙了。」",
      brushReply: "「啊、大概按錯視窗了吧，抱歉抱歉。」",
      shatterLabel: "「你搞什麼鬼？我們根本沒住在一起，你幹嘛突然這樣叫我？」",
      shatterReply: "「……我根本沒打過這句話！你看清楚不是我發的……不對，確實是我的手機……」",
      anchorLabel: "「你剛才是不是恍神打錯字了？我們各自住不同地方喔——你現在精神還好嗎？」",
      anchorCheckPrompt: "「……天啊，我看著自己發出去的那句話，卻完全想不起打字時的記憶，背脊整個發涼……」",
      anchorConfirmLabel: "「先深呼吸，別緊張。記住我們現在的真實關係和各自住處，別被突然冒出來的片段帶偏。」",
      anchorSuccessReply: "「……嗯，好多了。謝謝你沒嚇跑也沒罵我，我會把現在發生的事記牢。」",
      clueText: "{{anchorNPC}} 突然以同居口吻稱呼「親愛的」並叮囑買鮮奶，事後稱對打字毫無印象。"
    },
    {
      id: "anom_fake_item",
      title: "不存在的共同物件",
      message: "「對了，你上次借我那把綠色摺疊傘，還有你書桌抽屜裡那張舊音樂會票根，我這幾天整理完一起還你。」",
      brushLabel: "「好啊，不急，有空再拿給我。」",
      brushReply: "「行，那我先收起來。」",
      shatterLabel: "「你到底在胡說什麼？我從來沒有綠色摺疊傘，也根本沒去過音樂會！」",
      shatterReply: "「怎麼可能沒有！我剛去翻玄關傘筒……空的？怎麼會是空的？！別問我了！」",
      anchorLabel: "「你是不是記混了？我平常只用黑色雨傘，也沒去過音樂會。要不要先去玄關確認一下？」",
      anchorCheckPrompt: "「……我剛剛去看了，傘筒裡真的沒有綠色摺疊傘。可我腦子裡連傘柄貼紙都看得到……」",
      anchorConfirmLabel: "「別慌，那是最近這座城市奇怪的記憶雜訊。相信你眼前親眼看到的現實就好。」",
      anchorSuccessReply: "「……對，眼前這才是真的。謝謝你幫我核對，剛才差點整個人陷進去了。」",
      clueText: "{{anchorNPC}} 提及不存在的綠色摺疊傘與舊音樂會票根，實際查看後玄關並無此物。"
    },
    {
      id: "anom_funeral_comfort",
      title: "關於上星期喪禮的安慰",
      message: "「這幾天看你臉色一直不太好……別太難過了，上星期喪禮結束後你都沒好好睡覺吧？想找人說說話隨時打給我。」",
      brushLabel: "「沒事，這幾天只是工作比較累而已。」",
      brushReply: "「那就好，記得早點休息。」",
      shatterLabel: "「你觸什麼霉頭？！上星期根本沒有什麼喪禮，你到底在胡言亂語什麼！」",
      shatterReply: "「……沒有喪禮？那我腦子裡大家穿黑衣服站在雨裡的畫面是誰的？！我受不了了……」",
      anchorLabel: "「你是不是做惡夢還沒醒？上星期我們大家都好好的，沒有發生任何喪禮。你現在還好嗎？」",
      anchorCheckPrompt: "「……大家都好好的？奇怪，我剛才胸口悶得喘不過氣，明明覺得才剛送走誰……」",
      anchorConfirmLabel: "「大家都在，今天是 2026 年 12 月初，沒有任何人出事。先坐下來喝口熱水。」",
      anchorSuccessReply: "「……呼，對，大家都好好的。幸好你溫柔地叫醒我，剛才那種窒息感太真實了。」",
      clueText: "{{anchorNPC}} 突然安慰「上星期喪禮結束後沒睡好」，經現實日期核對後才回過神。"
    },
    {
      id: "anom_ghost_reply",
      title: "無前文的舊天台赴約回覆",
      message: "「好，那我現在出門去舊天台等你，風有點大你記得多穿一件。」",
      brushLabel: "「你先別出門，我現在還在忙，晚點再聊。」",
      brushReply: "「喔好，那我先不出門了，你忙完叫我。」",
      shatterLabel: "「你眼睛花了嗎？往上翻看看，我根本從來沒約過你去什麼舊天台！」",
      shatterReply: "「……上面真的沒有？可我剛才明明看見你的通知寫著『老地方見』……你別再嚇我了！」",
      anchorLabel: "「先別急著出門，你往上滑一下聊天紀錄——我剛才沒發過約舊天台的訊息，你是不是看到幻覺通知了？」",
      anchorCheckPrompt: "「……真的沒有你發的訊息。可我剛才耳邊還像聽見提示音……我是不是出問題了？」",
      anchorConfirmLabel: "「你沒出問題，這幾天通訊本來就不太正常。先待在室內別亂跑，有事跟我核對就好。」",
      anchorSuccessReply: "「……好，我不出門了。謝謝你這麼冷靜地拉住我，我現在清醒很多了。」",
      clueText: "{{anchorNPC}} 憑空回覆前往「舊天台」赴約，聊天紀錄並無任何前文邀約。"
    }
  ],

  /* ========================================================================
     九之二、異常點人物三態機制（ignored / shattered / anchored）專屬回饋與獎勵
     ======================================================================== */
  anomalyStatusPayloads: {
    /* 方向 B（shattered）情緒崩潰時脫口說出的跨時間線閃回碎片（抽象感官畫面，嚴禁劇透） */
    shatteredFlashbacks: {
      future_self: "「……別逼我了！我腦子裡剛才突然閃過一間凌亂的屋子，牆上貼滿撕爛又劃滿紅線的十二月日曆，那股窒息般的焦躁和誰都不敢信的孤立感快把我淹沒了……讓我靜一靜！」",
      alt_lover: "「……閉嘴！別逼我！我剛才突然看見停格在三年前冬天的舊街口與冷雨，有人攥著一頁不願翻過去的 2023 年日曆發抖……我頭好痛，讓我一個人靜一靜！」",
      imposter: "「……你別再逼問了！我剛才突然看見一間漆黑的房間，鏡子裡有個跟你極似的人影沒有背景，冷白色的進度條默默往前跳動，連呼吸和情緒波動都沒有……離我遠一點！」",
      desperate_shifter: "「……別說了！！我耳邊剛才突然響起微弱的醫療監護儀滴答聲、還有風刮過生鏽鐵閘的聲音，只剩走投無路的喘息，像只想找個空位換下去……我好怕，別再聯絡我！」",
      guilty_insider: "「……夠了！別逼我回想！我腦子裡突然閃過深色螢幕，一雙發抖的手不是在往裡寫東西，反而拼命把泛黃舊紀錄往外推，畫面邊緣滿是舊報紙油墨味與跳動的時間戳……讓我冷靜一下！」"
    },
    /* 方向 C（anchored）Day 5 晚上主動送出的「雙重視野」獨家客觀情報（100% 真實但抽象感官畫面，嚴禁劇透） */
    anchoredDualVision: {
      future_self: "「{{playerName}}，謝謝你前兩天穩住我。剛才我腦中殘留的『雙重視野』閃過一段清晰的畫面——那是一間極度凌亂的房間，四面貼滿被撕爛劃線的十二月日曆；裡面充滿窒息般的焦躁與孤立無援，對方對你身邊每一個活著的人，都帶著徹底的不信任。」",
      alt_lover: "「{{playerName}}，冷靜下來後我整理了腦中殘留的『雙重視野』——畫面停格在三年前冬天的舊街口與綿密雨聲裡。那個人手裡緊攥著早已被拆除的舊地名便條，與一本永遠不願翻頁的 2023 年日曆，滿心執念只想把人留在 2023。」",
      imposter: "「{{playerName}}，剛才我腦中的『雙重視野』閃過一段令人發冷的碎片——漆黑房間裡，一個與你極似的人影獨自對著沒有背景的鏡子。螢幕上跳動著冷白色的覆寫進度與奪取介面，整個過程毫無半點情緒波動。」",
      desperate_shifter: "「{{playerName}}，我穩住情緒後回想了腦裡的『雙重視野』——斷續畫面裡隱約聽見微弱的醫療監護儀滴答聲、生鏽鐵閘被風吹動的聲響，還有極度絕望的喘息。對方對你沒有絲毫恨意，只是被逼到走投無路，想找個人替換那個位置。」",
      guilty_insider: "「{{playerName}}，我透過穩定的『雙重視野』捕捉到一段奇特的碎片——深色螢幕上的資料流，看起來完全不像是在『往你手機寫入東西』，反而像有人雙手發抖、拼命把舊東西『往外推』。畫面邊緣帶著受潮的舊報紙油墨味，以及閃爍不停的舊時間戳。」"
    },
    ignoredDay6Refusal: "「……不好意思，你說的這六天……我怎麼一點印象都沒有？你的訊息紀錄我看起來好陌生，我覺得我現在沒辦法幫你。」",
    shatteredDay6Refusal: "「抱歉，上次被你逼問之後我這兩天一直心悸做惡夢……明天 12 月 9 日的事你自己處理吧，我現在沒辦法見你。」",
    anchoredEndingBonusParagraph: "\n\n【現實錨定支援】關鍵時刻，早已恢復冷靜的 {{anchorNPC}} 牢牢拉住了你的現實坐標，將原本搖搖欲墜的時間線裂縫重新穩住——正因你當初沒有放棄他，這份雙重視野成了撐過 2026/12/09 凌晨三點的最後一道護盾。"
  },

  /* ========================================================================
     十、正常 NPC 煙霧彈（干擾項：純屬人為烏龍）
     ======================================================================== */
  redHerringPool: [
    {
      id: "rh_wrong_chat",
      firstMessage: "「媽，今晚不用留飯了，我跟客戶吃完直接回家，順便幫妳帶水果。」",
      recalledNotice: "對方撤回了一則訊息",
      apologyMessage: "「啊哈哈抱歉發錯視窗了！剛剛本來要傳給我媽的，直接忽略那條哈哈！」",
      replies: [
        { label: "「哈哈沒事，你先忙你的。」", npcReply: "「差點社死，先去忙啦！」" },
        { label: "「你最近是不是也太累了？」", npcReply: "「對啊眼花按錯頭像，晚上一定要早點睡。」" },
        { label: "「你確定只是按錯？你最近說話怎麼老是前言不搭後語？」", npcReply: "「……哈？就按錯視窗而已，你幹嘛突然這麼緊繃？算了，不說了。」", trustDelta: -6 }
      ]
    },
    {
      id: "rh_wrong_meeting",
      firstMessage: "「慘了，我剛才一路狂奔到三樓會議室，結果推開門空無一人，才發現例會是明天下午不是今天……我腦子真的要重開機了。」",
      recalledNotice: null,
      apologyMessage: "「白跑一趟還滿頭大汗，你今天行程沒記錯吧？」",
      replies: [
        { label: "「辛苦了，先去買杯咖啡冷靜一下吧。」", npcReply: "「必須的，立刻去買冰美式壓壓驚。」" },
        { label: "「我也偶爾會把週幾搞混，沒事啦。」", npcReply: "「看來大家都需要放假了哈哈。」" },
        { label: "「怎麼可能跑錯樓層？你最近是不是哪裡記憶錯亂了？」", npcReply: "「……喂，我只是看錯會議日期，沒必要講得那麼嚴重吧？你這兩天火氣有點大喔。」", trustDelta: -6 }
      ]
    }
  ],

  /* ========================================================================
     十一、12 張動態異常事件卡（純客觀事實紀要，支援 5 種身份條件）
     ======================================================================== */
  eventCards: [
    {
      id: "evt_bank_future",
      title: "2029 年異常轉帳紀錄",
      minDay: 2, maxDay: 4, app: "finance", subTab: "bank", requiresTruth: null,
      notification: { title: "銀行通知", body: "收到一筆日期為 2029/11/04 的轉帳明細" },
      display: { date: "2029/11/04 03:00", title: "未知跨行匯入（餘額無變動）", amount: "+80,000", memo: "「拿去買離開 {{city}} 的單程票，別回頭，千萬別參加週日的聚會。」" },
      choices: [
        { id: "evt_bank_save", label: "截圖存進備忘錄", feedback: "已將該筆 2029/11/04 轉帳紀錄存進備忘錄；帳戶可用餘額未發生變化。", effects: { anomalyLevel: 10, unlockClue: "clue_evt_bank_future" }, clueText: "銀行明細出現 2029/11/04 匯入 80,000 紀錄（餘額未變），備註寫著買單程票離開 {{city}}。" },
        { id: "evt_bank_cs", label: "聯絡銀行客服查核", feedback: "客服回覆：「系統查無此筆紀錄，請確認是否為惡意假簡訊。」掛斷後該筆明細仍在列表中。", effects: { timelineStability: -5 } }
      ]
    },
    {
      id: "evt_cal_anniv",
      title: "陌生的重複紀念日行程",
      minDay: 2, maxDay: 3, app: "finance", subTab: "calendar", requiresTruth: null,
      notification: { title: "行事曆提醒", body: "新增重複行程：【重要】我們的結婚三週年紀念日" },
      display: { title: "【重要】我們的結婚三週年紀念日", repeat: "每年重複", location: "{{city}} 海濱教堂", memo: "「你答應過今年不會再遲到了。」", mutatedMemo: "「為什麼要刪掉？」" },
      choices: [
        { id: "evt_cal_del", label: "嘗試刪除這個行程", feedback: "按下刪除兩秒後，該行程自動重新出現，備註欄字樣變更為：「為什麼要刪掉？」", effects: { anomalyLevel: 15, unlockClue: "clue_evt_cal_anniv" }, clueText: "日曆出現「{{city}} 海濱教堂 — 結婚三週年紀念日」，刪除後自動恢復且備註改為「為什麼要刪掉？」。" },
        { id: "evt_cal_keep", label: "保持原樣並截圖留底", feedback: "你未更動該行程，並將地點與標題記錄在備忘錄。", effects: { timelineStability: -10, unlockClue: "clue_evt_cal_anniv" }, clueText: "日曆出現未曾設定的「{{city}} 海濱教堂 — 結婚三週年紀念日」每年重複行程。" }
      ]
    },
    {
      id: "evt_photo_stranger",
      title: "02:58 臥室側臉照片",
      minDay: 2, maxDay: 4, app: "gallery", requiresTruth: null,
      notification: { title: "相簿", body: "剛才於 02:58 拍攝了 1 張新照片" },
      display: { photoId: "photo_evt_stranger", photoTitle: "IMG_0258_BEDROOM.JPG", dateStamp: "今天 02:58", deviceInfo: "裝置型號：你正在使用的這部手機", caption: "極暗的微光濾鏡，高顆粒感，畫面是你在臥室床上熟睡的模糊側影，鏡頭距離床沿不到半公尺。", canvasScene: "sleeping_profile" },
      choices: [
        { id: "evt_photo_lock", label: "檢查門鎖並記錄", feedback: "你起身確認房門反鎖完好，門外卻傳來極輕微的一聲門把轉動聲。", effects: { anomalyLevel: 20, unlockClue: "clue_evt_photo_stranger" }, clueText: "相簿新增 02:58 本機拍攝的臥室熟睡側臉照，拍攝時你正在熟睡且房門已反鎖。" },
        { id: "evt_photo_del", label: "永久刪除照片", feedback: "照片從主相簿移除，「最近刪除」資料夾卻顯示餘額『19 張』且無法點開。", effects: { anomalyLevel: 12, timelineStability: -5 } }
      ]
    },
    {
      id: "evt_npc_mandela",
      title: "記憶細節偏差",
      minDay: 4, maxDay: 5, app: "messages", requiresTruth: { bindAnchorNPC: true },
      notification: { title: "訊息", body: "{{anchorNPC}} 傳來一則日常訊息" },
      display: { message: "「對了，上個月我們去海邊吹風那天，你忘在我車上的那件米色外套我乾洗好了，明天帶給你。」" },
      choices: [
        { id: "evt_mandela_probe", label: "「你剛剛是不是記錯人了？我不太記得這件事。」", npcReply: "「……奇怪，我剛剛去開後車廂看了一眼，那件外套真的不在了。是我記混了嗎？」", effects: { targetAnchor: true, anomalyAwareness: 30, unlockClue: "clue_evt_npc_mandela" }, clueText: "{{anchorNPC}} 提及上個月一起去海邊與米色外套，追問後對方稱後車廂內已不見該外套。" },
        { id: "evt_mandela_brush", label: "「嗯，好，明天再說吧。」", npcReply: "「行，那我先放著，有空再拿給你。」", effects: { targetAnchor: true, anomalyAwareness: 10 } }
      ]
    },
    {
      id: "evt_unborn_child",
      title: "未命名聯繫人的語音轉文字",
      minDay: 4, maxDay: 6, app: "messages",
      /* alt_lover 與 desperate_shifter 皆可能觸發，強化混淆度！ */
      requiresTruth: { contactIdentity: "desperate_shifter" },
      notification: { title: "未知語音轉文字", body: "未命名的聯繫人傳來一段 4 秒雜訊語音" },
      display: { sender: "未命名的聯繫人", message: "「爸爸／媽媽……這裡好暗，我好冷。12 月 9 日凌晨三點之前，你會來接我回家嗎？」" },
      choices: [
        { id: "evt_child_record", label: "將語音文字存進備忘錄", feedback: "已將這段來自未命名聯繫人的 4 秒語音轉文字記錄存檔。", effects: { trustContact: 10, timelineStability: -20, unlockClue: "clue_unborn_child" }, clueText: "收到未命名聯繫人的雜訊語音轉文字，對方以孩童口吻稱很暗很冷，詢問 12 月 9 日三點前會不會接他回家。" }
      ]
    },
    {
      id: "evt_deleted_revive",
      title: "已刪除聯絡人短暫出現",
      minDay: 3, maxDay: 5, app: "messages", requiresTruth: null,
      notification: { title: "訊息", body: "已刪除的聯絡人（曾有 1,428 條紀錄）傳來新訊息" },
      display: { sender: "已刪除的聯絡人（曾有 1,428 條歷史紀錄）", message: "「別相信凌晨三點跟你說話的那個人。他偷走了我的名字。」" },
      choices: [
        { id: "evt_revive_read", label: "點開完整紀錄", feedback: "點開後對話框隨即化作亂碼消失，僅保留剛才顯示的那一行文字。", effects: { anomalyLevel: 15, trustContact: -10, unlockClue: "clue_evt_deleted_revive" }, clueText: "標示曾有 1,428 條紀錄的已刪聯絡人短暫出現，發送「他偷走了我的名字。」後消失。" }
      ]
    },
    {
      id: "evt_pre_news",
      title: "提前一天的 404 快訊",
      minDay: 2, maxDay: 5, app: "feed", subTab: "news", requiresTruth: null,
      notification: { title: "城市新聞快訊", body: "{{city}}中央車站深夜發生集體通訊中斷" },
      display: { source: "{{newsOutlet}}", time: "明天 23:15", headline: "【快訊】{{city}}中央車站深夜發生集體通訊中斷，現場目擊者稱手機時間集體倒退", summary: "多名旅客報稱於{{city}}中央車站大廳手機同時失靈，系統時鐘集體跳回前一分鐘……", errorAfterRead: "404 Not Found — 此新聞尚未發生" },
      choices: [
        { id: "evt_pre_news_save", label: "趁消失前存檔進備忘錄", feedback: "五秒後頁面跳出『404 Not Found — 此新聞尚未發生』，標題已留底於備忘錄。", effects: { anomalyLevel: 10, unlockClue: "clue_evt_pre_news" }, clueText: "新聞 App 出現發布時間標示為「明天 23:15」的中央車站通訊中斷快訊，五秒後顯示 404 消失。" }
      ]
    },
    {
      id: "evt_death_cert",
      manualOnly: true,
      title: "封存死亡證明草稿掃描件",
      minDay: 5, maxDay: 6, app: "gallery",
      requiresTruth: { anyOf: [{ contactIdentity: "future_self" }, { contactIdentity: "desperate_shifter" }] },
      notification: { title: "相簿 / 封存附件", body: "偵測到一份 2023/12/09 03:18 醫院封存文件草稿" },
      display: { photoId: "photo_death_cert", photoTitle: "ER_DRAFT_20231209_0318.SCAN", dateStamp: "2023/12/09 03:18", caption: "聖安醫院急診室於 2023/12/09 03:18 開出一半的臨床死亡證明草稿，頁角斜蓋著「作廢／封存」紅印。姓名欄赫然印著「{{playerName}}」，但臨床死因欄與經手簽章處已被厚重墨塊覆蓋：[██████ 已塗黑封存]。", canvasScene: "death_cert" },
      choices: [
        { id: "evt_death_cert_inspect", label: "檢視塗黑墨層與紅印", feedback: "頁角斜蓋著聖安醫院「作廢／封存」紅印，文件時間戳停留在 2023/12/09 03:18。", effects: { anomalyLevel: 10, unlockClue: "clue_death_cert_acquired" }, clueText: "取得聖安醫院急診室 2023/12/09 03:18 的作廢死亡證明草稿掃描件，姓名欄印著你的名字，關鍵死因與簽章處遭塗黑封存。" }
      ]
    },
    {
      id: "evt_dual_birth",
      title: "兩份衝突的出生紀錄檔案",
      minDay: 4, maxDay: 6, app: "notes",
      requiresTruth: { anyOf: [{ contactIdentity: "imposter" }, { day7Crisis: "identity_erasure" }] },
      notification: { title: "雲端同步異常", body: "偵測到兩份衝突的個人出生紀錄檔案" },
      display: { title: "Birth_Record_A.pdf vs Birth_Record_B.pdf", body: "手機同步了兩份個人出生紀錄。姓名與照片相同，但出生醫院、血型與母親姓名不同。檔案 B 的建立時間顯示為 Day 1 凌晨 03:00。" },
      choices: [
        { id: "evt_dual_birth_lock", label: "將差異記錄存進備忘錄", feedback: "已記錄兩份檔案的欄位差異與檔案 B 的建立時間戳（Day 1 03:00）。", effects: { timelineStability: -15, unlockClue: "clue_dual_identity" }, clueText: "雲端出現兩份個人出生紀錄：檔案 B 建立於 Day 1 03:00，血型、醫院與母親姓名與現實相反。" }
      ]
    },
    {
      id: "evt_self_warning",
      title: "03:00 終端機底層殘留封包",
      minDay: 5, maxDay: 5, app: "anomaly",
      /* imposter 與 guilty_insider 皆會觸發，只呈現冷冰冰的請求類型！ */
      requiresTruth: { anyOf: [{ contactIdentity: "imposter" }, { contactIdentity: "guilty_insider" }] },
      notification: { title: "03:00 終端機", body: "緩衝區新增 1 筆未加密指令標頭" },
      display: { logText: "[BUFFER_HEADER] 請核對終端機最新 [LOG] 請求類型：IDENTITY_WRITE（認證覆寫）與 LOG_MIRROR_OUT（證據外洩）不可逆。" },
      choices: [
        { id: "evt_self_warn_save", label: "記錄此緩衝區標頭至備忘錄", feedback: "已將指令標頭定義存入備忘錄。", effects: { anomalyLevel: 10, unlockClue: "clue_buffer_header" }, clueText: "03:00 緩衝區定義：IDENTITY_WRITE 代表認證覆寫，LOG_MIRROR_OUT 代表對外日誌鏡像外洩。" }
      ]
    },
    {
      id: "evt_social_ghost",
      title: "不存在帳號的週年標記",
      minDay: 3, maxDay: 5, app: "feed", subTab: "social", requiresTruth: null,
      notification: { title: "社群標記通知", body: "@memory_0300 在一則貼文中標記了你" },
      display: { author: "memory_0300", handle: "@memory_0300", time: "3 分鐘前", body: "「結婚五週年快樂，今年依然是你最愛吃的栗子蛋糕。」", ghostComment: "{{playerName}}（3 分鐘前已按讚並留言）：「明年也一起過。」" },
      choices: [
        { id: "evt_ghost_open", label: "點擊 @memory_0300 主頁查探", feedback: "畫面跳轉後僅顯示：「查無此用戶，該帳號從未存在過。」但貼文下仍掛著你三分鐘前的留言。", effects: { timelineStability: -15, unlockClue: "clue_evt_social_ghost" }, clueText: "帳號 @memory_0300 標記你慶祝結婚五週年，下方顯示你三分鐘前曾按讚留言，點擊主頁卻顯示該帳號不存在。" }
      ]
    },
    {
      id: "evt_memory_wipe",
      title: "好友的短暫遺忘訊息",
      minDay: 5, maxDay: 6, app: "messages", requiresTruth: null,
      notification: { title: "訊息", body: "收到一則語氣陌生的私訊" },
      display: { initialMessage: "「不好意思，請問您是……？我手機裡存了您的聯絡方式，但完全想不起來我們在哪裡認識的。」", recoveryMessage: "「奇怪，我剛才怎麼了？腦袋突然一片空白……抱歉，剛才那條別嚇到。」" },
      choices: [
        { id: "evt_wipe_reply", label: "追問對方記不記得上次見面", feedback: "幾分鐘後對方恢復正常並道歉，稱剛才腦袋突然一片空白。", effects: { anomalyLevel: 15, nonAnchorAffectionDelta: -20, unlockClue: "clue_evt_memory_wipe" }, clueText: "親近的聯絡人突然發訊詢問你是誰，約十分鐘後又稱剛才腦袋空白並恢復記憶。" }
      ]
    }
  ],

  /* ========================================================================
     十二、12 個完整結局資料庫（8 原有結局 ＋ 4 新增專屬結局）
     ======================================================================== */
  endings: [
    {
      id: "ending_whistleblower",
      code: "TRUE ENDING // 00",
      title: "吹哨者真結局・破曉曝光",
      priority: 1,
      epilogue: "凌晨 03:00，你在 03:00 終端機按下確認的瞬間，一行冰冷的 `REQ: LOG_MIRROR_OUT — 100%` 劃過螢幕。\n沒有身份奪權，沒有記憶消失。不到十分鐘，宋清霧與許嘉言聯手將 2023/12/09 靜默事故的完整醫療封存紀錄、當年被迫撤稿的頭版檔案截圖（圖片右下角清晰壓著『FILE-18』檔案序號）、基站異常日誌與幕後簽字名單同步推送上全城頭條。天亮前，聖安醫院與相關企業的公關徹底崩潰，顧沉在清晨發來短短兩個字：「謝謝。」\n未知聯絡人發來最後一條訊息：「三年前沒能說出口的話，終於見光了。謝謝你相信一個有罪的人。」隨後帳號永久註銷。",
      finalPhoneState: { theme: "theme-day", statusTime: "06:45", statusTimeline: "REALITY", batteryText: "96%", hideAnomalyApp: true }
    },
    {
      id: "ending_1_break_loop",
      code: "TRUE ENDING // 01",
      title: "隱藏二周目真結局・跳出第十九次輪迴",
      priority: 2,
      epilogue: "凌晨 03:00 的時鐘終於跳過了 03:01。\n那種懸在頭頂長達七天——不，或許長達數十次輪迴的低頻嗡嗡聲，在這一秒徹底歸於寂靜。\n桌面上那個頑固的黑色 03:00 圖示，在你眼前像失焦的墨水一樣緩緩淡去，連同相簿裡所有不屬於這個世界的照片一起化為空白。你在天亮前走出了危機現場，看見 {{topTrustNPC}} 正氣喘吁吁地朝你跑來。\n未知聯絡人發來了最後一條訊息：「第 {{attemptCount}} 次。這次，你真的走到第八天了。再見，好好活下去。」",
      finalPhoneState: { theme: "theme-day", statusTime: "07:30", statusTimeline: "REALITY", batteryText: "100%", hideAnomalyApp: true }
    },
    {
      id: "ending_2_sweet_reality",
      code: "TRUE ENDING // 02",
      title: "真結局・雙向奔赴的日常",
      priority: 3,
      epilogue: "危機在最後一分鐘被你們聯手繞開。沒有驚天動地的超自然爆炸，只有清晨微涼的風，和 {{city}} 剛開門的早餐店飄出的豆漿香氣。\n林知夏靠在你肩上，緊緊握著你還有些發涼的手：「昨晚那些事……我們以後還要提起嗎？」\n你低頭看了一眼手機。相簿裡原本那張詭異的未來照片不見了，取而代之的，是今天早上兩人在街角笑得有些狼狽、卻無比清晰的自拍。這次，照片裡沒有任何雜訊，也沒有多餘的影子。",
      finalPhoneState: { theme: "theme-day", statusTime: "08:15", statusTimeline: "T1", batteryText: "100%", hideAnomalyApp: true }
    },
    {
      id: "ending_3_crack_fixed",
      code: "TRUE ENDING // 03",
      title: "真結局・裂縫修復",
      priority: 4,
      epilogue: "你拆穿了隱藏在凌晨三點背後的全部真相，並在最後一刻踩住了滑向深淵的煞車。\nT0 與 T1 的重疊處發出一聲無聲的震盪，隨後世界重新恢復了應有的重量。許嘉言告訴你，伺服器裡所有異常封包在一夜間全部清零；阿念發訊息問你週末回家想喝什麼湯。\n你依然偶爾會在半夜驚醒，下意識摸向床頭的手機。但螢幕裡只有安靜跳動的 03:00，再也沒有亮起過那句「你終於醒了」。",
      finalPhoneState: { theme: "theme-day", statusTime: "08:00", statusTimeline: "T1", batteryText: "92%", hideAnomalyApp: true }
    },
    {
      id: "ending_4_imposter",
      code: "HORROR ENDING // 04",
      title: "恐怖結局・空白的替代品",
      priority: 5,
      epilogue: "當你按下「確認傳送驗證碼」的瞬間，手機螢幕上的覆寫進度條驟然卡死在 99%，紅光閃現並定格殘留出一行底層校驗碼：『AUTH_KEY: 47』——下一秒進度條跳滿：『IDENTITY_WRITE：100% — 歡迎回來，{{playerName}}』。\n天亮了。訊息跳出林知夏溫柔的早安問候，周予安約你中午吃飯，阿念問你週末回不回家。一切看起來完美無缺——直到你試圖打字回覆。\n無論你怎麼點擊鍵盤，輸入框都毫無反應。下一秒，訊息欄自己用你的帳號回覆了所有人：「早安！我今天心情特別好。」\n你抬起頭，看見門外走進來一個長著你這張臉的人，正對著鏡子練習微笑。",
      finalPhoneState: { theme: "theme-corrupted", statusTime: "08:15", statusTimeline: "TX", batteryText: "03:00%", hideAnomalyApp: false }
    },
    {
      id: "ending_scapegoat",
      code: "TRAGIC ENDING // 05",
      title: "替死鬼結局・命運置換",
      priority: 6,
      epilogue: "你相信了那份令人心碎的哀求，於 12 月 9 日凌晨三點獨自走進濃霧瀰漫的北岸舊防波堤側門——生鏽鐵門邊角掛著一塊幾乎被海鹽蝕穿的金屬銘牌，上面清晰印著編號：『GATE-09』。\n03:00 整，全城手機訊號驟然靜默三分鐘。刺骨的寒意瞬間鎖住你的呼吸，你這才想起顧沉提過的那句話——這裡從來不是避風港，而是 2023/12/09 留下的原事故點。\n意識沉入黑暗前，手機螢幕亮起一則來自聖安醫院兒科的即時快訊：「奇蹟康復！一名命危重症孩童於今晨三點生命徵象突然全面穩定。」未知聯絡人最後傳來三個字：「對不起。」",
      finalPhoneState: { theme: "theme-corrupted", statusTime: "03:00", statusTimeline: "TX", batteryText: "0%", hideAnomalyApp: false }
    },
    {
      id: "ending_silenced_ally",
      code: "DARK ENDING // 06",
      title: "誤判盟友結局・被抹平的雜訊",
      priority: 7,
      epilogue: "你認定那個使用技術術語、要求傳輸代碼的聯絡人是企圖奪權的取代者，毫不猶豫地在 03:00 終端機按下了強制封鎖與格式化。\n連線斷開了。沒有怪物找上門，你平安迎來了 12 月 9 日的清晨。但當你打開新聞與社群時，心底卻一陣發涼——宋清霧的獨立記者帳號在一夜間顯示「因違規已永久封禁」，所有關於 2023/12/09 的討論貼文被清空得一乾二淨。\n你親手掐斷了唯一一次讓真相見光的傳輸，而下一個三年週期，依然在暗處靜靜倒數。",
      finalPhoneState: { theme: "theme-0300", statusTime: "08:30", statusTimeline: "T0", batteryText: "64%", hideAnomalyApp: true }
    },
    {
      id: "ending_5_alt_lover",
      code: "OBSESSION ENDING // 07",
      title: "執念結局・跨越時間線",
      priority: 8,
      epilogue: "凌晨 03:00，整間屋子的燈光同時熄滅，唯有手機螢幕亮得刺眼。\n「拉住我的手，別回頭看。」對方最後一次發來訊息，語氣溫柔得讓人心碎。\n你閉上眼睛按下了確認鍵。一陣劇烈的失重感過後，窗外傳來了截然不同的雨聲——那是一場不屬於今天天氣預報的大雪。門被輕輕推開，那個在無數條破碎時間線裡尋找了你 {{attemptCount}} 次的人，紅著眼眶站在門口叫出了你的名字。\n而在原本的 {{city}} 裡，天亮後林知夏與阿念打爆了你的電話，新聞快訊多了一則無人能解的失蹤通報。",
      finalPhoneState: { theme: "theme-0300", statusTime: "03:00", statusTimeline: "TX", batteryText: "3%", hideAnomalyApp: false }
    },
    {
      id: "ending_guilt_survivor",
      code: "GRAY ENDING // 08",
      title: "灰暗存活結局・沉默的籌碼",
      priority: 9,
      epilogue: "你識破了那個絕望家長的謊言，拒絕踏入北岸舊防波堤，在 12 月 9 日凌晨三點安然無恙地留在明亮的室內。\n你活下來了，身邊的家人與朋友都平安無事。只是清晨滑開本地新聞時，一條不起眼的社會短訊讓你的手指停在螢幕上：「今晨 03:00，聖安醫院兒科加護病房一名重症孩童宣告不治，家屬在走廊痛哭失聲。」\n沒有人能指責你選擇了活下去，但那種無聲的重量，將在往後很長一段時間裡留在你心底。",
      finalPhoneState: { theme: "theme-day", statusTime: "07:50", statusTimeline: "T1", batteryText: "81%", hideAnomalyApp: true }
    },
    {
      id: "ending_6_next0300",
      code: "SUSPENSE ENDING // 09",
      title: "懸疑結局・下一個 03:00",
      priority: 10,
      epilogue: "還是太遲了。當 12 月 9 日的紅光吞沒視野、一切在眼前開始崩塌的瞬間，你本能地抓緊了手中發燙的手機。\n螢幕上的 03:00 App 自動彈出一個空白的發送框，收件人欄鎖定在七天前的 2026/12/03。你顫抖著手指，在世界徹底墜入黑暗前，把你最後記住的一張照片和兩句話狠狠按下了發送。\n螢幕全黑。三秒後，畫面重新亮起——這次，你看到的是發送方的視角，已送達氣泡靜靜浮在畫面右側：\n「你終於醒了。」\n「這已經是我第 {{attemptCountPlus1}} 次嘗試聯繫你。」",
      finalPhoneState: { theme: "theme-corrupted", statusTime: "03:00", statusTimeline: "T0", batteryText: "-1%", hideAnomalyApp: false }
    },
    {
      id: "ending_7_bitter",
      code: "BITTER ENDING // 10",
      title: "苦澀結局・無可挽回的代價",
      priority: 11,
      epilogue: "12 月 9 日平安過去了。沒有人失蹤，沒有發生致命車禍，你依然完整地站在陽光底下。\n只是蝴蝶效應終究收走了它的籌碼。你走進熟悉的小店，正好迎面撞上 {{topAffectionOrAnchorNPC}}。你笑著正要開口打招呼，對方卻只是禮貌而疏離地對你點了點頭，側身讓開一條路：「不好意思，借過一下。」\n你僵在原地打開手機。訊息紀錄裡，你們之間長達幾年的對話乾乾淨淨，彷彿你們今生從未交換過姓名。",
      finalPhoneState: { theme: "theme-day", statusTime: "09:40", statusTimeline: "T2", batteryText: "74%", hideAnomalyApp: true }
    },
    {
      id: "ending_8_reality",
      code: "REALITY ENDING // 11",
      title: "現實結局・拒接來電",
      priority: 12,
      epilogue: "你受夠了那些真假難辨的預言、永遠算不完的蝴蝶效應和半夜三點的窒息感。你按住 03:00 App 裡的紅色熔斷鍵，看著螢幕閃過一陣劇烈的雪花雜訊後徹底重啟。\n開機後，一切異常紀錄、未來照片、陌生對話全部煙消雲散。你回歸了朝九晚五的平靜人生。\n只是偶爾在某個下著細雨的深夜街角，當手機剛好在 03:00 微微震動了一下（結果只是系統更新通知），你心底還是會猛然空掉一拍，隱約覺得自己忘記了一個曾經拼命呼喚過你的聲音。",
      finalPhoneState: { theme: "theme-day", statusTime: "08:00", statusTimeline: "T0", batteryText: "88%", hideAnomalyApp: true }
    }    ,
    {
      id: "ending_dawn_0301",
      code: "TRUE FINALE // 13",
      title: "終極大團圓真結局・03:01 的破曉",
      epilogue: "凌晨三點整，北區舊機房、北岸 GATE-09、聖安醫院檔案室與你手中的終端在同一秒完成內外同步驗證——被抹除三年的名字「沈序」、物理座標 GATE-09 與代表那 63 分鐘骨牌的總密鑰 470918 同時鎖定。\n\n許嘉言親手封死了當年自己繞過 PATCH_47 留下的漏洞，宋清霧把遲到三年的頭版《FILE-18》在天亮前推送至整座城市，顧沉交出了蓋有自己實習私章的 00 號共振病歷與 402 號房阿樂的救援參數，周予安在北岸親手砸開當年自己扣上的 GATE-09 門鎖並拉下總閘，而林知夏與阿念緊緊握住你的雙手——這一次，沒有人再選擇隱瞞或獨自逃跑，連同曾力推計畫、同樣犯過錯的你，一起接下了屬於自己的重量。\n\n螢幕上的雜訊徹底化為一抹柔和的白光。零號守鐘人沈序發來最後一則訊息：「這道安全閥防火牆終於可以卸下了。謝謝你替我，也替當年的我們走完最後一分鐘。晚安，{{playerName}}——祝你有一個不再停留在三點的早晨。」\n\n下一秒，狀態欄凍結了三年的數字輕輕震動了一下：2026 年 12 月 10 日，03:01。原本永遠刪不掉的紅色『03:00』圖示在桌面上裂解化作微光消失，這座城市終於走進了明天。",
      finalPhoneState: {
        theme: "theme-day",
        statusTime: "03:01",
        statusDate: "12/10",
        statusTimeline: "12/10",
        batteryText: "100%",
        hideAnomalyApp: true
      }
    },
    {
      id: "ending_new_keeper",
      code: "EPIC TRAGEDY // 14",
      title: "史詩悲劇真結局・新的守鐘人",
      epilogue: "為了不讓三年前的 18 分鐘過載在黎明前吞沒整座城市，你在最後關頭親手接過了零號守鐘人沈序的鎖定金鑰，從內部將 1209 緩衝協議永久封死。\n\n螢幕閃爍的最後一刻，沈序化作靜默的電波終於得以安息消散，而你的名字、照片與通話紀錄也在現實世界的通訊錄裡逐行淡去。\n\n天亮了。2026 年 12 月 10 日的陽光準時灑進城市的每一條街道——林知夏在巷口咖啡店對著陽光微笑，阿念收好筆記本安心上學，周予安、許嘉言、顧沉與宋清霧各自奔赴全新的早晨。沒有人再記得曾有過一個叫 {{playerName}} 的人。\n\n而你留在永恆的 03:00 夾縫裡，透過微弱的螢幕餘光靜靜凝望著他們平安走進明天。",
      finalPhoneState: {
        theme: "theme-0300",
        statusTime: "03:00",
        statusDate: "12/10",
        statusTimeline: "00:00",
        batteryText: "03%",
        hideAnomalyApp: false
      }
    }
  ],

  /* ========================================================================
     十三、多元化電影模式兩層資料池（盲區剪影 15 段 ＋ NPC 暗流短劇 10 段）
     ======================================================================== */
  cinemaIdentityShadows: {
    future_self: [
      {
        id: "sh_fs_1",
        meta: "深夜 02:48 ・ 某間拉緊窗簾的書房",
        character: "未知視角 // 剪影",
        text: "一隻骨節分明的手迅速清空了電腦桌面上的通訊日誌，螢幕反光映出左手腕內側一道極淡的舊疤。桌邊放著一杯早已冷透、完全沒加糖的黑咖啡，倒數計時器停在 00:11:42。"
      },
      {
        id: "sh_fs_2",
        meta: "深夜 02:54 ・ 空蕩的醫院長廊外",
        character: "未知視角 // 剪影",
        text: "穿深色外套的人影靠在走廊玻璃窗前，盯著手機相簿裡一張被反覆放大又縮小的 12 月 9 日截圖。他低聲自言自語：「不能再猶豫了，這一次哪怕把整條線扯裂也要改掉。」"
      },
      {
        id: "sh_fs_3",
        meta: "雨夜 02:57 ・ 舊公寓陽台",
        character: "未知視角 // 剪影",
        text: "雨點敲在生鏽的鐵欄杆上。人影從口袋摸出一顆缺了小角的藍色玻璃彈珠，在掌心攥得發白，隨後按下手機發送鍵：「這次一定要撐到天亮。」"
      }
    ],
    alt_lover: [
      {
        id: "sh_al_1",
        meta: "雨夜 02:45 ・ 停在路邊的無牌轎車",
        character: "未知視角 // 剪影",
        text: "儀表板微光照亮副駕駛座上攤開的 2023 年舊版市區地圖，幾處早已改名的街口被紅筆圈起。人影將一張泛潮的 2023 年電影票根夾進筆記本，低頭對準手錶上的 03:00。"
      },
      {
        id: "sh_al_2",
        meta: "深夜 02:51 ・ 港口高架橋下",
        character: "未知視角 // 剪影",
        text: "螢幕停留在社群軟體的某張日常合照上，人影的指尖在畫面一側懸停許久，最終冷靜地鎖上螢幕，打開終端機輸入西岸舊燈塔的訊號盲區坐標。"
      },
      {
        id: "sh_al_3",
        meta: "深夜 02:56 ・ 昏暗書桌前",
        character: "未知視角 // 剪影",
        text: "桌上散落著幾張被劃掉的草稿，字跡極度工整克制。最後一頁只寫著一行冷靜的備忘：「不要表現出情緒。只要順利啟動盲區隔離場，一切就能回到 2023 年分叉之前。」"
      }
    ],
    imposter: [
      {
        id: "sh_imp_1",
        meta: "深夜 02:40 ・ 亮著暖黃檯燈的桌面",
        character: "未知視角 // 剪影",
        text: "一疊寫滿相同名字的練習紙攤在桌面上。人影握著細字鋼筆，一筆一劃臨摹著某個簽名的折筆與停頓，直到最後一行幾乎看不出任何破綻，才滿意地拍下照片。"
      },
      {
        id: "sh_imp_2",
        meta: "深夜 02:50 ・ 靜音機房角落",
        character: "未知視角 // 剪影",
        text: "三塊分割螢幕同時跳動著本市新聞預測模型與終端認證埠號。人影神情平靜地喝了口水，輕點鍵盤將一組認證覆寫封包掛入 03:00 排程，像在完成一份再普通不過的交接清單。"
      },
      {
        id: "sh_imp_3",
        meta: "深夜 02:55 ・ 鏡子前",
        character: "未知視角 // 剪影",
        text: "沒有開大燈的玄關裡，人影對著全身鏡反覆練習一個溫和而禮貌的微笑，同時低聲複誦著幾個好友的名字與口頭禪，眼神卻始終一片冰冷。"
      }
    ],
    desperate_shifter: [
      {
        id: "sh_ds_1",
        meta: "深夜 02:44 ・ 聖安醫院病房外走廊",
        character: "未知視角 // 剪影",
        text: "隔著加護病房的觀察窗，人影盯著監護儀上微弱起伏的曲線，手指死死扣著一部螢幕裂角的舊手機。螢幕上開著 2023/12/09 的舊新聞與北岸舊防波堤地圖，旁邊寫著：「只要有人替換進去……」"
      },
      {
        id: "sh_ds_2",
        meta: "深夜 02:52 ・ 醫院樓梯間",
        character: "未知視角 // 剪影",
        text: "樓梯間的感應燈滅了。人影蹲在台階上捂住臉壓抑地喘氣，好半天才擦乾眼角，一字一句刪掉原本情緒崩潰的草稿，改打成一段平靜克制的關懷訊息。"
      },
      {
        id: "sh_ds_3",
        meta: "深夜 02:58 ・ 舊防波堤外圍",
        character: "未知視角 // 剪影",
        text: "海風把衣角吹得獵獵作響。人影遠遠望著濃霧裡的北岸舊防波堤側門，把一張寫著聖安醫院樓層的紙條攥成一團，低聲說：「對不起……我真的沒有別的辦法了。」"
      }
    ],
    guilty_insider: [
      {
        id: "sh_gi_1",
        meta: "深夜 02:46 ・ 無人的數據機房",
        character: "未知視角 // 剪影",
        text: "冷白指示燈閃爍著。人影將一枚加密隨身碟插進舊伺服器主機，螢幕飛快滾過 2023/12/09 的封存日誌。他看了一眼監視器死角，把外洩通道指向一個獨立媒體投遞埠。"
      },
      {
        id: "sh_gi_2",
        meta: "深夜 02:53 ・ 某間老舊辦公室",
        character: "未知視角 // 剪影",
        text: "抽屜最底層壓著一份簽有保密條款的 2023 年內部文件。人影指尖發顫地翻到最後一頁，看著自己的簽名苦笑了一聲，隨即將整份掃描件壓縮進 03:00 緩衝封包。"
      },
      {
        id: "sh_gi_3",
        meta: "深夜 02:57 ・ 便利店二樓窗邊",
        character: "未知視角 // 剪影",
        text: "人影盯著手機螢幕上宋清霧的公開聯絡信箱，猶豫再三沒有直接寄出——高層的過濾閘道正盯著內部信箱，唯一的破口，只剩下那部在 03:00 產生共振的手機。"
      }
    ]
  },

  cinemaNpcSubplots: [
    {
      id: "sub_xu_song_parking",
      meta: "晚間 23:10 ・ 舊城區地下停車場",
      character: "許嘉言 ＆ 宋清霧",
      text: "車燈熄滅後，宋清霧靠在柱子旁點亮手機螢幕：「許嘉言，三年前你簽完保密協議把 1209 的報導壓下去，現在怎麼又自己偷偷調基地台日誌了？」許嘉言面無表情地拉開車門：「我只是在保護我組裡的人。宋清霧，別把 {{playerName}} 當成你衝頭條的誘餌。」"
    },
    {
      id: "sub_lin_nian_chat",
      meta: "晚間 23:35 ・ 林知夏的房間",
      character: "林知夏 ＆ 阿念",
      text: "林知夏猶豫許久還是私訊了阿念：「阿念，你哥這兩天有跟你聯絡嗎？我總覺得他睡不好，像藏著很重的心事。」幾秒後阿念回傳一張舊家陽台的照片：「知夏姊，我也覺得哥怪怪的……他回我訊息時總像怕我擔心在硬撐。我們這兩天一起多盯著他好不好？」"
    },
    {
      id: "sub_zhou_loan_herring",
      meta: "深夜 00:40 ・ 巷口 24 小時 ATM 旁",
      character: "周予安",
      text: "周予安壓低聲音對著電話那頭講了五分鐘，掛斷後長長吐出一口白氣，看著剛轉帳完只剩三位數的餘額苦笑：「媽的，總算把家裡這期欠款先墊上了……千萬別讓 {{playerName}} 看出來我最近這麼狼狽。」"
    },
    {
      id: "sub_gu_song_hospital",
      meta: "深夜 01:15 ・ 聖安醫院急診走廊",
      character: "顧沉 ＆ 宋清霧",
      text: "空蕩的走廊裡，宋清霧攔住剛查完房的顧沉：「顧醫生，2023/12/09 凌晨三點從北岸舊防波堤送來的無名患者，死亡證明編號是你簽封的吧？」顧沉握著病歷夾的手指發白，克制地開口：「病歷受隱私法規保護，請離開病房區。」轉進電梯後，他才低聲吐出一句「對不起」。"
    },
    {
      id: "sub_xu_delete_file",
      meta: "深夜 01:30 ・ 空無一人的辦公區",
      character: "許嘉言",
      text: "許嘉言盯著內部信箱裡剛收到的一封加密指令，標題寫著「1209 異常終端監測名單」，附件赫然列著 {{playerName}} 的員工編號。他沉默十秒，沒有轉發，而是直接把追蹤模組從本機日誌裡徹底抹除。"
    },
    {
      id: "sub_nian_balcony_box",
      meta: "晚間 22:20 ・ 舊家陽台",
      character: "阿念",
      text: "阿念蹲在舊家陽台花盆旁，指尖輕輕撥平鬆動的泥土，確認底下藏著的舊東西還安穩待在原位。她起身拍拍灰塵，小聲嘀咕：「奇怪，今天為什麼突然一直想確認那東西還在不在？」"
    },
    {
      id: "sub_gu_ward_round",
      meta: "深夜 02:10 ・ 聖安醫院兒科加護病房外",
      character: "顧沉",
      text: "顧沉巡房經過玻璃窗，看見一名神色枯槁的家屬正死死盯著牆上的電子時鐘，嘴裡反覆唸著「十二月九日」。顧沉心頭莫名一緊，翻開值班表時，發現日期欄不知何時被紅筆圈了一個極淡的圓。"
    },
    {
      id: "sub_song_draft_spike",
      meta: "深夜 00:55 ・ 報社舊址旁咖啡館",
      character: "宋清霧",
      text: "螢幕上跳出一封平台警告信：「您提交的《2023/12/09 靜默三分鐘調查》草稿因涉及未證實內容已遭限流。」宋清霧冷笑一聲合上筆電，從包裡翻出一張寫著備用外洩伺服器位址的便條紙。"
    },
    {
      id: "sub_lin_reflection",
      meta: "深夜 01:50 ・ 未開燈的臥室",
      character: "林知夏",
      text: "林知夏把聊天室往上滑了很久，停在一張半年前的合照上——兩人身後空無一人的咖啡店玻璃窗裡，不知何時倒映出第三個人的輪廓。她盯著螢幕看了足足一分鐘，沒有截圖，只是緩緩把手機倒扣在枕頭下。"
    },
    {
      id: "sub_zhou_deleted_sms",
      meta: "深夜 02:20 ・ 便利店外街角",
      character: "周予安",
      text: "周予安蹲在路邊點了支菸，手機突然亮起一則無號碼預覽通知，只有短短四個字。可他剛解鎖點開，收件匣卻乾乾淨淨像什麼都沒發生過。周予安盯著空白畫面，喉結滾動了一下。"
    }
  ],

  /* ========================================================================
     十四、Day 6 兩階段盲測對質資料庫（取代直白五選一身分清單）
     ======================================================================== */
  day6Confrontation: {
    stage1Intro: "// 03:00 連線穩定度極低 — 階段一：選擇一項客觀矛盾進行質詢",
    stage1Probes: [
      {
        id: "probe_nian_box",
        requiresFlag: "childhoodSecretUnlocked",
        label: "「你連我跟妹妹阿念在舊家陽台埋過什麼都答不出來，你根本不是最親近我的人。」",
        hitsIdentities: ["desperate_shifter", "imposter"],
        hitResponses: {
          desperate_shifter: "「……（對方停頓了整整五秒）我本來就沒說過我是你家人。但我告訴你的事都是為了讓你避開 12 月 9 日……別再追問無關的細節了！」",
          imposter: "「……童年雜訊不在我的資料集裡。你居然拿這種無聊的小事測試我？看來你比模型預測的更難纏。」"
        },
        missResponses: {
          future_self: "「生鏽鐵皮盒和缺角藍色彈珠我早就說過了。別在這種時候自己亂了陣腳。」",
          alt_lover: "「鐵皮盒與藍彈珠我早就答出來了，你現在是在刻意試探我，還是在懷疑自己的記憶？」",
          guilty_insider: "「我從頭到尾沒假裝過我是你的家人或愛人。重點從來不是我認不認識阿念，而是 1209 的封存證據。」"
        }
      },
      {
        id: "probe_2023_drift",
        label: "「你的預言與用語一直停留在 2023 年前，連三年前改名或廢止的項目都對不上！」",
        hitsIdentities: ["alt_lover"],
        hitResponses: {
          alt_lover: "「……（對方輸入中反覆中斷兩次）夠了。沒錯，我對這座城市的記憶停留在 2023 年分叉之前……因為在那之後，我的世界裡就已經沒有你了。」"
        },
        missResponses: {
          future_self: "「我的預言哪裡對不上？別把別人的錯覺安在我頭上。」",
          imposter: "「我的預測準確率是 100%，沒有任何 2023 年誤差。你在套話嗎？」",
          desperate_shifter: "「我給你的預言明明全部應驗了，你不要隨便找藉口懷疑我！」",
          guilty_insider: "「我提到 2023 年是因為 1209 事故發生在三年前，我給你的本週預言沒有半點偏差。」"
        }
      },
      {
        id: "probe_identity_write",
        label: "「我看過 03:00 的底層日誌——你掛在緩衝區的是 `REQ: IDENTITY_WRITE`，你想奪走我的權限！」",
        hitsIdentities: ["imposter"],
        hitResponses: {
          imposter: "「……竟然連底層封包標頭都被你看到了。真遺憾，比預期早了十二小時。不過 03:00 已經駐留完成，明天就看看是你的現實硬，還是我的覆寫快。」"
        },
        missResponses: {
          future_self: "「別胡說，我從頭到尾沒向你要過任何驗證碼，也沒動過你的認證區。」",
          alt_lover: "「我沒發送過什麼 IDENTITY_WRITE，我只叫你去訊號盲區避開共振。」",
          desperate_shifter: "「什麼 WRITE？我根本不懂那些程式碼，我連驗證碼都沒向你要過！」",
          guilty_insider: "「你再仔細看清楚 03:00 的日誌！我掛上去的是 LOG_MIRROR_OUT，不是 IDENTITY_WRITE！別把我和那種奪權的東西混為一談！」"
        }
      },
      {
        id: "probe_breakwater_site",
        label: "「你讓我獨自去避難的北岸舊防波堤，根本不是避風港——那是聖安醫院紀錄裡 2023/12/09 的原事故點！」",
        hitsIdentities: ["desperate_shifter"],
        hitResponses: {
          desperate_shifter: "「……對不起。對不起！！醫生說他撐不過 12 月 9 日凌晨三點……我查了三年才找到那個替換點，只要有同頻率的人踏進去……我真的沒有別的辦法了……」"
        },
        missResponses: {
          future_self: "「我從頭到尾叫你找最信任的人當見證者、絕不能落單，什麼時候叫你獨自去防波堤了？」",
          alt_lover: "「我讓你去的是西岸舊燈塔下方的訊號盲區，不是聖安醫院紀錄的防波堤。你把地點記混了。」",
          imposter: "「我只要你回傳驗證碼，從沒要求你去什麼防波堤吹風。」",
          guilty_insider: "「北岸防波堤確實是 2023/12/09 事故點，所以我才從未叫你去那裡——我要你做的是把證據外洩給宋清霧。」"
        }
      },
      {
        id: "probe_mirror_out",
        label: "「03:00 日誌顯示的是 `REQ: LOG_MIRROR_OUT`，而且你一直鼓勵我聯絡宋清霧——你是想借我把 1209 真相曝光出去！」",
        hitsIdentities: ["guilty_insider"],
        hitResponses: {
          guilty_insider: "「……你真的看懂底層封包了。沒錯，三年前我簽字參與了 1209 掩蓋，這三年我沒睡過一天安穩覺。明天凌晨啟動外洩傳輸，讓宋清霧把這場黑幕徹底掀開。」"
        },
        missResponses: {
          future_self: "「曝光新聞救不了明天的命，我只在乎你能不能活著走到 12 月 10 日。」",
          alt_lover: "「媒體幫不了任何忙，把記者捲進來只會讓局勢更失控。」",
          imposter: "「LOG_MIRROR_OUT？你大概看花眼了，那只是例行安全同步封包。」",
          desperate_shifter: "「我才不在乎什麼新聞曝光！我只管 12 月 9 日凌晨三點誰能活下來！」"
        }
      },
      {
        id: "probe_decoy_timezone",
        label: "「你每晚準點在 03:00 整發訊息，其實只是用自動排程腳本群發詐騙的普通駭客吧？」",
        hitsIdentities: [],
        hitResponses: {},
        missResponses: {
          future_self: "「都走到第六晚了，你還拿這種說詞騙自己？看看你相簿裡的照片吧。」",
          alt_lover: "「普通駭客能讓整座城市在 03:00 產生共振與記憶錯置嗎？別浪費今晚唯一的機會。」",
          imposter: "「如果我只是普通詐騙腳本，你現在根本不會還醒著跟我對話。」",
          desperate_shifter: "「……如果這一切只是詐騙就好了。可惜明天就是 12 月 9 日。」",
          guilty_insider: "「普通駭客拿不到 2023/12/09 聖安醫院與北區檔案室的封存雜湊。冷靜點，認真做最後判斷。」"
        }
      }
    ],
    stage2Intro: "// 階段二（盲測指認）：依你的觀察，鎖定對方的「來源」與「真正目的」",
    /* 3 選 1 抽象來源（嚴禁出現身份稱號） */
    sourceOptions: [
      { id: "src_future_self", label: "① 這條時間線 7 日後的我自己" },
      { id: "src_forked_timeline", label: "② 另一條已分叉時間線的人" },
      { id: "src_this_world_other", label: "③ 本世界（含 7 日後同世界線）的另一個人" }
    ],
    /* 7 選 1 具體行為目的（5 真 ＋ 2 高迷惑性干擾假說） */
    intentOptions: [
      { id: "int_save_self", label: "阻止 12 月 9 日自身消亡，保住這條時間線的未來" },
      { id: "int_pull_across", label: "以保護為名隔離身邊人，在 12 月 9 日將我單獨帶離此世界" },
      { id: "int_overwrite_id", label: "透過終端權限覆寫我的身分，接管我在本世界的人生" },
      { id: "int_swap_victim", label: "誘導我獨自踏入 1209 原事故點，替重要之人承接厄運" },
      { id: "int_leak_truth", label: "借我的終端將 2023/12/09 掩蓋證據外洩給媒體曝光" },
      { id: "int_decoy_stress_test", label: "1209 專案高層安排的壓力測試員，監測週期重疊反應" },
      { id: "int_decoy_collapse", label: "蓄意借我手機作為節點，引爆更大規模的現實崩壞" }
    ],
    truthAnswerMap: {
      future_self: { source: "src_future_self", intent: "int_save_self" },
      alt_lover: { source: "src_forked_timeline", intent: "int_pull_across" },
      imposter: { source: "src_forked_timeline", intent: "int_overwrite_id" },
      desperate_shifter: { source: "src_this_world_other", intent: "int_swap_victim" },
      guilty_insider: { source: "src_this_world_other", intent: "int_leak_truth" }
    }
  },

  /* ========================================================================
     十五、夜間單一行動配額（Opportunity Cost：Day 3 晚與 Day 4 晚各 1 次重大抉擇）
     ======================================================================== */
  day4InvitesByNpc: {
    lin_zhixia: {
      invite: "「你這兩天黑眼圈好像越來越重了……今天下午如果不忙，要不要一起去巷口走走、喝杯熱的？」",
      checkinLabel: "「先跟林知夏報個平安，請她別太擔心。」",
      checkinPlayer: "「我這邊還好，只是這幾天事情多了一點。先跟你報個平安，下午有空再約。」",
      checkinReply: "「……好，聽到你語氣平穩我就稍微安心一點了。別自己硬撐，想找人說話的時候隨時敲我。」"
    },
    sister_nian: {
      invite: "「哥！我下午剛好沒課，要不要順路碰個面吃點熱的？順便看看你這幾天有沒有好好吃飯！」",
      checkinLabel: "「先跟阿念報個平安，晚上再看時間。」",
      checkinPlayer: "「哥沒事，只是案子比較緊，先跟你報個平安，晚點再看能不能碰面。」",
      checkinReply: "「好喔，知道你平安我就放心啦！記得準時吃飯，不要只喝黑咖啡喔！」"
    },
    zhou_yuan: {
      invite: "「喂，下午要不要溜出來吃頓好的透透氣？看你這兩天悶得要命，出來讓我吐槽兩句也好啊。」",
      checkinLabel: "「先回周予安一聲沒事，下午再約。」",
      checkinPlayer: "「我人好好的啦，先跟你報個平安，下午忙完再看要不要碰面。」",
      checkinReply: "「行吧，聽你講話還算正常我就放心了。有事直接一通電話叫我，別跟我客氣。」"
    },
    xu_jiayan: {
      invite: "「下午我整理完手邊紀錄會有半小時空檔。如果你方便，找個安靜的地方把這幾天的異常時間線核對一下。」",
      checkinLabel: "「先跟許嘉言回報目前狀況穩定，稍後再確認時間。」",
      checkinPlayer: "「我這邊目前一切正常，先跟你同步一下狀況，下午排開時間再碰面核對。」",
      checkinReply: "「收到。保持冷靜並留存原始紀錄，確定方便見面的時間直接傳定位給我。」"
    },
    dr_gu: {
      invite: "「下午門診中間有二十分鐘空檔。你最近的睡眠與精神壓力偏高，方便的話過來聊聊。」",
      checkinLabel: "「先跟顧沉簡短報個平安，表示目前情緒平穩。」",
      checkinPlayer: "「顧醫生，謝謝關心，我現在狀態還算平穩。下午如果時間允許我再過去。」",
      checkinReply: "「了解。注意規律作息，避免過度熬夜與反覆自我暗示。有需要隨時聯繫。」"
    },
    reporter_song: {
      invite: "「下午有空碰個面嗎？我手邊剛拼出幾條跟 1209 有關的新線頭，電話裡不方便細講。」",
      checkinLabel: "「先跟宋清霧知會一聲平安，晚點再確認碰面細節。」",
      checkinPlayer: "「我這邊暫時沒出狀況，先跟你打聲招呼，下午確認好時間再約地點。」",
      checkinReply: "「行，人沒事就好。記得別在公開網路傳敏感截圖，確定要碰面再敲我。」"
    }
  },

  nightActionQuota: {
    day3: {
      title: "Day 3 晚間行動配額（今晚僅餘 1 次外出時間）",
      prompt: "夜色已深，距離凌晨三點只剩幾小時。今晚你只能從以下三個方向中擇一行動：",
      optionA: {
        id: "night_d3_anchor",
        label: "A. 親自出面安撫你懷疑出現記憶異常的某位聯絡人（自選對象）",
        hint: "若指定正確可穩住異常點（但你會承受記憶排斥反噬）；若猜錯人將引起對方反感並浪費今晚機會。"
      },
      optionB: {
        id: "night_d3_investigate",
        label: "B. 深入調查線索：深夜赴約宋清霧交換 2023/12/09 舊檔紀錄",
        npcId: "reporter_song",
        photoUnlock: "archive_1209",
        summary: "你在報社舊址外的暗巷與宋清霧碰頭，她把三年前冒險偷拍的北區 1209 封存卷宗副本傳進了你的手機。",
        npcReply: "「這份 1209 卷宗裡記著三年前凌晨三點靜默三分鐘的原始基站編號。你今晚願意冒雨來找我，代表你是真的想查到底——接下來有新封包第一時間同步給我。」",
        effects: { npc: "reporter_song", trust: 22, affection: 8 },
        clueId: "clue_night_d3_archive",
        clueTitle: "深夜調查：2023/12/09 封存卷宗副本",
        clueText: "宋清霧提供之 1209 舊檔顯示：三年前凌晨三點靜默事故與北區資料室、聖安醫院收治紀錄存在同一時間軸關聯。"
      },
      optionC: {
        id: "night_d3_bond",
        label: "C. 維繫現實情感錨點：深夜陪林知夏在巷口散步吃熱宵夜",
        npcId: "lin_zhixia",
        summary: "你們暫時關掉手機通知，在微涼的街角小店喝了一碗熱湯。聽著真實而平穩的日常話語，耳底持續整天的尖銳電流雜訊終於慢慢退去，緊繃的神經逐漸回到現實。",
        npcReply: "「今晚謝謝你願意抽空陪我走這一段路……不管這幾天發生多少讓人不安的事，只要看到你好好站在我面前，我就覺得一切都還在現實裡。」",
        effects: { npc: "lin_zhixia", affection: 18, trust: 22, suspicion: -10, timelineStability: 8, anomalyLevel: -20, realityAnchorShield: 1 }
      }
    },
    day4: {
      title: "Day 4 晚間行動配額（今晚僅餘 1 次外出時間）",
      prompt: "03:00 圖示已駐留桌面，局勢逐漸失控。今晚你同樣只能選擇一項行動：",
      optionA: {
        id: "night_d4_anchor",
        label: "A. 親自出面安撫你懷疑出現記憶異常的某位聯絡人（自選對象）",
        hint: "若指定正確可穩住異常點並解鎖 Day 5 雙重視野（自身異常度 +15）；猜錯將導致信任下降。"
      },
      optionB: {
        id: "night_d4_investigate",
        label: "B. 深入調查線索：深夜前往聖安醫院急診值班室找顧沉核對 1209 病歷",
        npcId: "dr_gu",
        photoUnlock: "hospital_corridor",
        summary: "顧沉在空蕩的急診走廊盡頭把一份泛黃的收治編號表展示給你看，神色沉重。",
        npcReply: "「我把 2023/12/09 急診走廊留檔照傳給你了。當年首名受害者就是從『北岸舊防波堤側門』送進來的——另外，兒科加護病房那位重病孩童的家屬今晚突然失蹤，我心裡很不安。」",
        effects: { npc: "dr_gu", trust: 22, affection: 6 },
        clueId: "clue_night_d4_hospital",
        clueTitle: "深夜調查：聖安醫院 1209 收治與病房異狀",
        clueText: "顧沉證實北岸舊防波堤側門為 2023/12/09 原出事點，並提及兒科加護病房一名重症孩童家屬今晚突然失蹤。"
      },
      optionC: {
        id: "night_d4_bond",
        label: "C. 維繫現實情感錨點：回舊家陪妹妹阿念喝熱湯確認童年舊物",
        npcId: "sister_nian",
        summary: "舊家客廳的燈光溫暖明亮，阿念拉著你走到陽台，一起打開花盆下那個生鏽的鐵皮糖果盒——裡面那顆缺角的藍色彈珠還安安靜靜躺在原位，你左手腕當年藏盒子摔出的那道淺疤也依舊清晰。熱湯的蒸氣與她踏實清脆的笑聲慢慢散開，盤踞在耳後整天的 03:00 低頻嗡鳴終於漸漸平息。",
        npcReply: "「哥，你今晚能回家喝湯真的太好了！剛才我還怕你一直忙到不見人影呢。記住喔，不管外面多亂，家裡永遠留著燈等你。」",
        effects: { npc: "sister_nian", affection: 18, trust: 22, timelineStability: 10, anomalyLevel: -20, realityAnchorShield: 1 }
      }
    },
    /* 選項 A：親自指定安撫對象的命中與誤判對話（6 位 NPC 全覆蓋） */
    
    day5: {
      title: "Day 5 黃昏・最後的深談（限擇一人）",
      prompt: "明天就是十二月九日。天黑前你只剩最後一次親自出面深談的機會，你決定去找誰：",
      choices: {
        reporter_song: {
          npcId: "reporter_song",
          label: "找宋清霧核對 1209 獨家證據",
          effects: { npc: "reporter_song", trust: 22, affection: 6 },
          npcReply: "「你今天願意親自把原件帶過來跟我逐條核對，這份誠意我收下了。明天只要你開口攤牌，我的獨立媒體鏡像通道隨時為你待命。」",
          summary: "你趕在黃昏前與宋清霧完成關鍵證據交叉比對，雙方信任大幅躍升。"
        },
        xu_jiayan: {
          npcId: "xu_jiayan",
          label: "找許嘉言做終端日誌深度掃描",
          effects: { npc: "xu_jiayan", trust: 22, affection: 6 },
          npcReply: "「好，這些原始時間戳終於拼起來了。我今晚回去就幫你寫好本地攔截憑證，明天攤牌時別再藏著掖著。」",
          summary: "許嘉言徹底相信你並非胡言亂語，開始為你準備底層技術反制腳本。"
        },
        dr_gu: {
          npcId: "dr_gu",
          label: "去聖安醫院找顧沉核對急診密檔",
          effects: { npc: "dr_gu", trust: 22, affection: 6 },
          npcReply: "「謝謝你沒有隱瞞實情。我會把三年前 1209 的封存座標先整理出來，明天你若真的需要庇護，直接來找我。」",
          summary: "顧沉放下醫師戒心，承諾成為你在醫療與物理掩護上的後盾。"
        },
        zhou_yuan: {
          npcId: "zhou_yuan",
          label: "找周予安把車加滿油並約好凌晨暗號",
          effects: { npc: "zhou_yuan", trust: 22, affection: 8 },
          npcReply: "「行啊死黨，這才像話！我現在就去把油加滿、後備箱塞好工具。不管哪條路出事，明天凌晨我都挺你到底！」",
          summary: "周予安拍胸脯答應無條件當你的凌晨物理外援，隨時準備開車接應或物理破局。"
        },
        lin_zhixia: {
          npcId: "lin_zhixia",
          label: "陪林知夏走完黃昏河堤並約定現世暗號",
          effects: { npc: "lin_zhixia", trust: 22, affection: 12, timelineStability: 6, anomalyLevel: -20, realityAnchorShield: 1 },
          npcReply: "「這幾天你雖然很累，但你最後還是選擇來到我身邊……明天不管有多可怕，我都會牽著你不放。」",
          summary: "你在黃昏河堤牢牢穩住了與林知夏的羈絆。微涼晚風與她平穩的呼吸聲一點點蓋過腦海裡紛亂的雜訊，讓你的神智重新沉澱下來。"
        },
        sister_nian: {
          npcId: "sister_nian",
          label: "回家陪阿念翻看舊相簿與手抄記憶",
          effects: { npc: "sister_nian", trust: 22, affection: 12, timelineStability: 8, anomalyLevel: -20, realityAnchorShield: 1 },
          npcReply: "「哥，太好了，舊家陽台花盆底那個生鏽鐵皮糖果盒跟缺角藍彈珠你都還記得！連那天摔破左手腕留疤的事我也抄進筆記本了，明天絕不讓任何東西把你抹掉！」",
          summary: "你與阿念逐一核對童年記憶，再次確認了舊家陽台花盆底的鐵皮糖果盒、缺角藍色彈珠與左手腕舊疤。指尖撫過泛黃的紙本筆記，耳底尖銳的電流干擾聲隨之消散大半，現實的邊界再次變得清晰。"
        }
      }
    },
    anchorAttemptOutcomes: {
      hitSuccessByNpc: {
        lin_zhixia: "「……原來不是我精神出問題。你剛才握住我手腕核對日期的時候，我腦袋裡那兩層重疊的畫面總算分開了。謝謝你專程跑來穩住我——不過你臉色怎麼突然這麼白？」",
        sister_nian: "「哥……剛才那一瞬間我真的以為連你都要從相簿裡消失了。聽你一字不差講出陽台鐵盒跟彈珠的事，我終於清醒過來了！可是哥，你剛才好像突然耳鳴了一下，沒事吧？」",
        zhou_yuan: "「靠，我平常最不信邪，剛剛卻差點被腦子裡多出來的記憶搞崩潰……還好你專門跑一趟把我拉回現實！等等，你眼神怎麼突然晃了一下？你還撐得住嗎？」",
        xu_jiayan: "「……承蒙你親自來核對事實。我原本以為是過度疲勞產生的記憶錯位，現在看來異常已經滲透到我這邊了。我穩住了——但你剛才承受了反噬吧，呼吸明顯變重了。」",
        dr_gu: "「作為醫生，這是我第一次無法用醫學解釋自己的記憶斷層。謝謝你帶來的客觀時間紀錄讓我重新定錨……不過從臨床觀察，你自己的異常負荷似乎正在升高。」",
        reporter_song: "「我追查 1209 三年，沒想到自己也成了記憶錯置的目標。謝了，{{playerName}}，你今晚這一趟把我從混亂裡拉回來了——作為回報，明天晚上我會把我腦中殘留的清晰畫面告訴你。」"
      },
      missBacklashByNpc: {
        lin_zhixia: "「……你專程跑來，就是為了反覆核對我是不是記錯了什麼？我沒事，我只是覺得你最近看我的眼神像在審問犯人。我先上樓了。」",
        sister_nian: "「哥，你今晚怎麼怪怪的？我只是隨口跟你聊天，你幹嘛一直考我記不記得日期跟細節……你是不是太累了？我先回房寫作業了。」",
        zhou_yuan: "「靠，你大半夜把我拉出來就是懷疑我腦子壞掉記錯事？我上次只是隨口提個舊事而已，你現在連認識十幾年的兄弟都防成這樣喔？」",
        xu_jiayan: "「你浪費我半小時，只為了試探我的記憶有沒有異常？{{playerName}}，如果你連誰該懷疑都分不清，後面我沒辦法放心把資料交給你。」",
        dr_gu: "「{{playerName}}，你現在的表現非常符合急性偏執與睡眠剝奪症狀。你開始懷疑身邊每個正常人的記憶了——我建議你立刻回家休息。」",
        reporter_song: "「哈？你專程約我出來，不是要交換 1209 線索，而是來測驗我記憶有沒有錯亂？省省吧，我時間很貴。」"
      }
    }
  },

  /* ========================================================================
     十六、5 種聯絡人「4 大干預類型 × 有毒欺騙指令庫」（Day 2 與 Day 4）
     ======================================================================== */
  identityDirectives: {
    future_self: {
      day2: {
        id: "dir_fs_d2",
        type: "proxy_shift",
        promptMessage: "「明天下午公司有份外勤急件本來輪到你送，別自己去——找藉口推給周予安代跑。那個路口明天下午會出小意外，別讓自己受傷。」",
        obeyOption: {
          label: "【聽從指令】找藉口請周予安代跑外勤",
          resultSummary: "你決定明天下午找藉口將外勤急件轉交周予安代跑。",
          contactReply: "「好，明天找藉口推給他就行。放心，他最多只是輕微扭傷，活過 12 月 9 日比什麼都重要。」",
          effects: { trustContact: 10 },
          nextDayFallout: {
            targetDay: 3,
            time: "15:45",
            npcId: "zhou_yuan",
            npcMessage: "「靠，今天下午幫你代跑那份外勤急件，走到那個路口突然下起傾盆驟雨，地上積水害我滑倒扭傷腳踝……剛在聖安醫院包紮完，早知道不答應幫你跑這趟了。」",
            effects: { timelineShift: "T1", timelineStability: -8, npc: "zhou_yuan", trust: -12, affection: -8 },
            timelineLogReason: "Day 3 下午：依昨晚 03:00 指令請周予安代跑外勤，你避開了驟雨路口混亂，但周予安滑倒扭傷腳踝。",
            suppressRandomT1Collateral: true,
            newsHeadline: "【午後天氣快訊】市區突降傾盆驟雨路面濕滑，商辦路口傳出外勤人員滑倒扭傷腳踝",
            newsSummary: "今日下午三點半後市區突降短時強降雨，多處路口積水濕滑，一名趕件上班族於路口滑倒扭傷腳踝，送聖安醫院包紮後無大礙。",
            clueId: "clue_fallout_zhou_ankle",
            clueTitle: "因果代價：周予安代跑外勤扭傷腳踝",
            clueText: "你依昨晚 03:00 指令將外勤急件推給周予安代跑，下午果然突降驟雨；周予安在該路口滑倒扭傷腳踝，對你頗有怨言。",
            toastTitle: "昨日抉擇的後續",
            toastBody: "你避開了下午的傾盆驟雨，但周予安代跑外勤時滑倒扭傷腳踝。",
            toastAnomaly: true
          }
        },
        defyOption: {
          label: "【違抗指令】自己硬著頭皮把急件送完",
          resultSummary: "你決定不把風險轉嫁給周予安，明天下午自己把這份外勤急件送完。",
          contactReply: "「你總是這麼固執。既然你不肯聽，明天下午過那個路口時自己多留神，別把命搭進去。」",
          effects: { trustContact: -10 },
          nextDayFallout: {
            targetDay: 3,
            time: "15:50",
            npcId: "zhou_yuan",
            npcMessage: "「聽同事說你下午冒著暴雨自己把那份急件送完了，閃車的時候手肘還擦傷？靠，這種鬼天氣怎麼不叫我幫你跑一趟，夠義氣但下次別這麼硬撐啊。」",
            effects: { npc: "zhou_yuan", trust: 12, affection: 8 },
            toastTitle: "昨日抉擇的後續",
            toastBody: "你在午後驟雨中親手送達急件，手肘輕微擦傷，周予安對你更加信任。",
            toastAnomaly: false
          }
        }
      },
      day4: {
        id: "dir_fs_d4",
        type: "cold_survival",
        promptMessage: "「今晚立刻把手機定位與許嘉言的內網監測腳本全部關掉。你暴露在系統掃描下越久，12 月 9 日鎖定你就越緊。」",
        obeyOption: {
          label: "【聽從指令】切斷內網監測並關閉定位",
          resultSummary: "你當場關掉了手機定位與許嘉言的內網監測腳本，耳底的異常雜訊暫時減弱。",
          contactReply: "「明智。保護自己永遠排在查案前面。」",
          effects: { trustContact: 10, anomalyLevel: -6 },
          nextDayFallout: {
            targetDay: 5,
            time: "10:15",
            npcId: "xu_jiayan",
            npcMessage: "「你昨晚把手機定位和我的監測腳本關了？凌晨有一批關鍵封包剛好斷線沒錄到，我眉頭都快打結了。」",
            effects: { npc: "xu_jiayan", trust: -10 }
          }
        },
        defyOption: {
          label: "【違抗指令】保留監測腳本繼續收集封包",
          resultSummary: "你保留了監測腳本繼續收集封包，手機短暫發燙並冒出異常雜訊。",
          contactReply: "「你簡直瘋了……隨你吧，希望這些紀錄真能救你的命。」",
          effects: { trustContact: -8, anomalyLevel: 10 },
          nextDayFallout: {
            targetDay: 5,
            time: "10:15",
            npcId: "xu_jiayan",
            npcMessage: "「昨晚監測腳本撐住了，順利攔截到一段高價值時間戳紀錄，已經整理進你的比對清單。」",
            effects: { npc: "xu_jiayan", trust: 12 }
          }
        }
      }
    },

    imposter: {
      day2: {
        id: "dir_imp_d2",
        type: "sweet_bait",
        promptMessage: "「送你一個實用的小提醒：早上進公司第一時間，先把你電腦裡那份季度報表另存一份到隨身碟。中午前公司雲端會異常回檔，這能幫你躲過大麻煩。」",
        obeyOption: {
          label: "【聽從指令】提前將報表備份到隨身碟",
          resultSummary: "你記下這則提醒，打算早上進公司後立刻將季度報表備份到隨身碟。",
          contactReply: "「明智。明天早上照做就好，你會發現我給你的每條建議都是為了讓你更順利。」",
          effects: { trustContact: 18 },
          nextDayFallout: {
            targetDay: 3,
            time: "11:20",
            npcId: "xu_jiayan",
            npcMessage: "「剛才公司雲端突然異常回檔，好幾個組的報表都白做了。還好你今早提前備份在隨身碟，這次反應很及時。」",
            effects: { npc: "xu_jiayan", trust: 8, affection: 5 },
            toastTitle: "雲端異常回檔",
            toastBody: "公司雲端果然回檔！多虧隨身碟備份，許嘉言稱讚你反應迅速。",
            toastAnomaly: false
          }
        },
        defyOption: {
          label: "【違抗指令】不理會提醒，照常存雲端",
          resultSummary: "你不打算理會來路不明的提醒，決定照常只用公司雲端存檔。",
          contactReply: "「真可惜，你本來可以省下三個小時的。明天早上別後悔。」",
          effects: { trustContact: -10 },
          nextDayFallout: {
            targetDay: 3,
            time: "11:25",
            npcId: "xu_jiayan",
            npcMessage: "「公司雲端剛才異常回檔，你那份季度報表沒本地備份吧？先抓緊重補一份，中午前給我。」",
            effects: { npc: "xu_jiayan", trust: -5 },
            toastTitle: "雲端異常回檔",
            toastBody: "公司雲端真的發生回檔，你被迫重新補做季度報表。",
            toastAnomaly: true
          }
        }
      },
      day4: {
        id: "dir_imp_d4",
        type: "toxic_sabotage",
        promptMessage: "「緊急狀況：許嘉言剛分享給你的那份異常伺服器日誌藏著惡意回傳腳本，而且宋清霧的帳號已經被外部監控了。現在立刻把日誌徹底刪除、並封鎖宋清霧 48 小時，我幫你淨化系統。」",
        obeyOption: {
          label: "【聽從指令】刪除許嘉言的日誌並暫時封鎖宋清霧",
          resultSummary: "你照做刪除了關鍵日誌並封鎖了宋清霧。手機瞬間安靜下來，但許嘉言與宋清霧對你的信任大跌。",
          contactReply: "「處理得很乾淨。現在沒有任何多餘的雜訊會妨礙我們最後一步同步了。」",
          effects: { trustContact: 15, trapDepth: 2, flags: { imposterSabotageDone: true }, npcChanges: { xu_jiayan: { trust: -20 }, reporter_song: { trust: -25 } } }
        },
        defyOption: {
          label: "【違抗指令】拒絕刪除日誌，保留與宋清霧的聯絡",
          resultSummary: "你留下了原始日誌。仔細一看，這份日誌根本沒有惡意腳本——對方為什麼急著讓你銷毀它？",
          contactReply: "「……你的防備心比預期重得多。既然你堅持留著那些無用紀錄，後果自負。」",
          effects: { trustContact: -15, unlockClue: "clue_imp_sabotage_attempt" },
          clueTitle: "03:00 聯絡人曾要求銷毀調查日誌",
          clueText: "03:00 聯絡人於 Day 4 要求你刪除許嘉言的伺服器異常日誌並封鎖宋清霧，經確認該日誌並無惡意程式。"
        }
      }
    },

    desperate_shifter: {
      day2: {
        id: "dir_ds_d2",
        type: "gentle_trap",
        promptMessage: "「如果你願意的話，明天傍晚順路去聖安醫院對面的舊紅色郵筒旁，幫我拿走夾在報箱縫裡的一張 2023 年舊剪報吧。那上面有能幫你避開 12 月 9 日的細節。」",
        obeyOption: {
          label: "【聽從指令】傍晚去聖安醫院對面郵筒拿取舊剪報",
          resultSummary: "你答應明天傍晚順路去聖安醫院對面的舊郵筒拿取那張 2023 年舊剪報。",
          contactReply: "「謝謝你願意走這一趟……明天拿到後好好收著，我不會害你的。」",
          effects: { trustContact: 12, trapDepth: 1 },
          nextDayFallout: {
            targetDay: 3,
            time: "16:10",
            toastTitle: "聖安醫院對面的舊剪報",
            toastBody: "你在微雨中拿到了郵筒縫裡的泛黃剪報，經過醫院門口時手機微微發燙了一秒。",
            clueId: "clue_ds_clipping",
            clueTitle: "聖安醫院郵筒舊剪報",
            clueText: "依 03:00 聯絡人指示於聖安醫院對面郵筒取得 2023 年舊剪報，路過醫院門口時手機短暫發燙。",
            toastAnomaly: true
          }
        },
        defyOption: {
          label: "【違抗指令】覺得地點可疑，直接回家不去拿",
          resultSummary: "你沒有前往醫院對面，只是把這個奇怪的地點暗自記在心裡。",
          contactReply: "「……沒關係，你不放心也是正常的。我不勉強你。」",
          effects: { trustContact: -8 }
        }
      },
      day4: {
        id: "dir_ds_d4",
        type: "gentle_trap",
        promptMessage: "「為了確保 12 月 9 日萬無一失，明天傍晚你可以自己一個人去北岸舊防波堤外圍走一圈、確認一下那邊的訊號盲區位置嗎？不用進去，站在門口十分鐘就好。」",
        obeyOption: {
          label: "【聽從指令】傍晚獨自去北岸舊防波堤外圍踩點十分鐘",
          resultSummary: "你答應明天傍晚獨自前往北岸舊防波堤外圍停留十分鐘確認訊號。",
          contactReply: "「太好了……明天傍晚站滿十分鐘就行。謝謝你，真的謝謝你。」",
          effects: { trustContact: 15, trapDepth: 2 },
          nextDayFallout: {
            targetDay: 5,
            time: "16:40",
            effects: { anomalyLevel: 10 },
            toastTitle: "北岸防波堤踩點完成",
            toastBody: "海風刺骨、側門空無一人。你站滿十分鐘後，手機訊號突然跳動了一下隨即恢復正常。",
            toastAnomaly: true
          }
        },
        defyOption: {
          label: "【違抗指令】拒絕獨自前往偏僻防波堤",
          resultSummary: "你拒絕在天黑後獨自前往荒涼的防波堤，心中對對方反覆強調那個地點生出戒心。",
          contactReply: "「……好吧，你現在防著我了。但到了 12 月 9 日，那裡真的是我唯一知道的去處。」",
          effects: { trustContact: -10, unlockClue: "clue_ds_breakwater_push" },
          clueTitle: "03:00 聯絡人反覆要求前往北岸防波堤",
          clueText: "03:00 聯絡人兩度引導你前往聖安醫院周邊與北岸舊防波堤外圍停留。"
        }
      }
    },

    alt_lover: {
      day2: {
        id: "dir_al_d2",
        type: "warm_isolation",
        promptMessage: "「從今天起，請把林知夏的訊息先設為靜音，這週盡量不要單獨跟她見面。1209 共振會優先波及與你互動最頻繁的對象，保持距離是為了保護她。」",
        obeyOption: {
          label: "【聽從指令】刻意疏遠林知夏並將其設為靜音",
          resultSummary: "你先將林知夏的對話設為靜音，決定天亮後刻意與她保持距離。",
          contactReply: "「暫時的疏離是必要的。等 12 月 9 日過去，她才會安全。」",
          effects: { trustContact: 12, trapDepth: 1, realityAnchorShield: -1 },
          nextDayFallout: {
            targetDay: 3,
            time: "13:15",
            npcId: "lin_zhixia",
            npcMessage: "「……你今天一直沒回訊息，剛在茶水間碰面也直接走開了。如果我有哪裡惹你不高興可以直接說，不用這樣突然冷下來。」",
            effects: { npc: "lin_zhixia", affection: -18, trust: -15, suspicion: 12 }
          }
        },
        defyOption: {
          label: "【違抗指令】照常與林知夏保持聯絡",
          resultSummary: "你沒有將林知夏設為靜音，決定天亮後照常跟她保持聯絡。",
          contactReply: "「……你還是不肯聽。希望 12 月 9 日那天，你不會後悔把她捲進來。」",
          effects: { trustContact: -10, npc: "lin_zhixia", affection: 8, trust: 8 }
        }
      },
      day4: {
        id: "dir_al_d4",
        type: "warm_isolation",
        promptMessage: "「血親之間的記憶共振比外人更劇烈。天亮後找個藉口騙妹妹阿念說你出差一週，這兩天不要回舊家也不要接她電話，等事情結束再解釋。」",
        obeyOption: {
          label: "【聽從指令】謊稱出差一週，暫停與阿念聯絡",
          resultSummary: "你決定天亮後謊稱出差一週，暫時切斷與妹妹阿念的聯絡。",
          contactReply: "「這樣阿念就不會被波及了。現在你只需要專心準備 12 月 9 日的盲區避難。」",
          effects: { trustContact: 12, trapDepth: 1, realityAnchorShield: -1 },
          nextDayFallout: {
            targetDay: 5,
            time: "11:05",
            npcId: "sister_nian",
            npcMessage: "「哥？你真的突然出差一週喔……我打你電話都沒接，家裡這邊沒事吧？看到訊息回我一下好不好……」",
            effects: { npc: "sister_nian", affection: -18, trust: -18 }
          }
        },
        defyOption: {
          label: "【違抗指令】不騙妹妹，照常跟阿念報平安",
          resultSummary: "你打消了騙妹妹的念頭，決定天亮後照常跟阿念報平安。",
          contactReply: "「……罷了，既然你執意把所有人都留在身邊，我只能提前調整隔離場參數。」",
          effects: { trustContact: -10, npc: "sister_nian", affection: 8, trust: 8 }
        }
      }
    },

    guilty_insider: {
      day2: {
        id: "dir_gi_d2",
        type: "counterintuitive_risk",
        promptMessage: "「聽起來很冒險，但趁明天午休前公司內網維護重啟的五分鐘空窗，登入舊檔案檢索頁把『1209_NORTH_ARCHIVE』的編號截圖存下來。錯過明天高層就會把權限徹底鎖死。」",
        obeyOption: {
          label: "【冒險執行】趁內網重啟空窗潛入截圖 1209 舊檔編號",
          resultSummary: "你決定明天趁午休內網維護空窗，冒險登入舊檔案檢索頁截圖。",
          contactReply: "「你真的敢動手……太好了。明天一拿到那張編號立刻收好，那是坐實三年前掩蓋的關鍵物證。」",
          effects: { trustContact: 15 },
          nextDayFallout: {
            targetDay: 3,
            time: "12:08",
            effects: { anomalyLevel: 10, photoUnlock: "archive_1209", unlockClue: "clue_gi_archive_proof", fieldEvidence: true },
            clueId: "clue_gi_archive_proof",
            clueTitle: "冒險取得的 1209 封存卷宗編號",
            clueText: "趁午休內網重啟空窗截下 2023/12/09 北區封存檔案編號，證實高層曾手動鎖死當日紀錄。",
            toastTitle: "取得 1209 舊檔截圖",
            toastBody: "你在內網維護空窗最後十秒完成截圖，系統跳出存取警示，檔案已存入相簿。",
            toastAnomaly: true
          }
        },
        defyOption: {
          label: "【保守避險】太危險了，拒絕擅自登入舊檔案系統",
          resultSummary: "你選擇明哲保身，明天不打算擅自登入公司內網舊檔案系統。",
          contactReply: "「……我理解你的顧慮。但等明天權限徹底鎖死，後面要讓外界相信真相會難上許多。」",
          effects: { trustContact: -8 },
          nextDayFallout: {
            targetDay: 3,
            time: "12:10",
            toastTitle: "舊檔權限已鎖死",
            toastBody: "今日中午查看公司內網舊檔目錄，果然已顯示「權限永久封存」。",
            toastAnomaly: false
          }
        }
      },
      day4: {
        id: "dir_gi_d4",
        type: "counterintuitive_risk",
        promptMessage: "「不要把這批紀錄藏在自己手機裡——現在立刻把你手上的 03:00 異常紀錄副本加密轉發一份給宋清霧。雖然可能驚動盯梢，但只有媒體備份能讓他們不敢對你動手。」",
        obeyOption: {
          label: "【冒險執行】將 03:00 異常紀錄副本加密傳給宋清霧",
          resultSummary: "傳送完成後手機短暫閃現一次監控警告，但宋清霧立刻回覆確認收妥，曝光管道正式打通！",
          contactReply: "「很好，只要宋清霧手上有了備份，12 月 9 日凌晨外洩出去他們就再也壓不住了。」",
          effects: { trustContact: 15, anomalyLevel: 12, npc: "reporter_song", trust: 22, affection: 8 }
        },
        defyOption: {
          label: "【保守避險】不信任記者，拒絕外傳手機紀錄",
          resultSummary: "你把紀錄留在本地沒有外傳，暫時避開了監控警示，但宋清霧那邊依然缺乏能上頭條的實證。",
          contactReply: "「……如果連媒體這張牌都不用，單靠我們兩個人，天亮前根本掀不開這層黑幕。」",
          effects: { trustContact: -10, npc: "reporter_song", trust: -8 }
        }
      }
    }
  },

  /* ========================================================================
     十七、T1 / T2 因果守恆代價事件（Causal Fallout）
     ======================================================================== */
  causalFallout: {
    t1CollateralEvents: [
      {
        id: "fallout_xu_injury",
        npcId: "xu_jiayan",
        newsHeadline: "【都會短訊】商辦區外牆廣告玻璃破裂，一名路過職員手臂劃傷送聖安醫院縫合",
        newsSummary: "稍早一名企業職員於獨行途中遭高空破裂玻璃劃傷，經聖安醫院急診縫合六針後無大礙。",
        npcMessage: "「別擔心，只是剛才替你補位跑外勤回來時衰到被玻璃劃傷手臂，剛在聖安醫院縫了幾針。奇怪的是，原本那個時間點應該是你在那條路上的。」",
        clueTitle: "因果守恆：厄運轉嫁至許嘉言",
        clueText: "進入 T1 避開既定行程後，許嘉言於相同時段遭玻璃劃傷送醫，彷彿原本的厄運被轉移到關聯對象身上。"
      },
      {
        id: "fallout_zhou_accident",
        npcId: "zhou_yuan",
        newsHeadline: "【交通與天氣快訊】午後驟雨導致商辦路口積水濕滑，一名行人滑倒扭傷腳踝送醫",
        newsSummary: "稍早市中心商辦路口突降傾盆驟雨，一名路過男子閃避積水時滑倒扭傷腳踝，已送往聖安醫院固定包紮。",
        npcMessage: "「靠，我下午路過你平常跑外勤那個路口，突然下起傾盆驟雨，踩滑直接扭傷腳踝、剛在聖安醫院包紮完……你說邪不邪門，那時段原本不該是你在那裡嗎！」",
        clueTitle: "因果守恆：厄運轉嫁至周予安",
        clueText: "進入 T1 改道後，周予安竟在你原本會經過的路口遇上驟雨滑倒扭傷腳踝，避開的意外彷彿落在了好友身上。"
      }
    ],
    t1t2DriftLogs: [
      {
        id: "drift_t1_offset",
        minTimeline: "T1",
        newsHeadline: "【氣象與交通異常】原定 14:20 發生之市區停電與列車異常延至 15:05 出現，多起事件時間與地點微幅偏移",
        newsSummary: "多名市民反映本週多起事件的時間與地點出現微幅偏移（如原定 14:20 的異常延至 15:05），部分街區近半年的商戶紀錄也出現零星出入。",
        clueTitle: "T1 時間線漂移紀錄（偏移開始波及日常細節）",
        clueText: "事件發生的時間點已出現明顯偏移（例如原定 14:20 的異常延至 15:05），現實似乎正在無聲修補你避開厄運留下的缺口，偏移已開始波及近期的日常細節。"
      },
      {
        id: "drift_t2_echo",
        minStabilityUnder: 45,
        clueTitle: "因果守恆與穩定度臨界警告",
        clueText: "多次強行改寫既定節點後，手機開始出現雙重時間戳殘影；被避開的代價並未憑空消失，而是持續累積在現實結構中。"
      }
    ],
    t1MandelaRewrite: {
      txTitle: "舊巷口烘焙咖啡（註：該店半年前已歇業）",
      photoCaptionAppend: "\n（備註異常：本地地圖與商戶紀錄顯示，這家巷口咖啡店早在半年前便已停業拆除。）",
      clueId: "clue_t1_mandela_rewrite",
      clueTitle: "T1 舊紀錄曼德拉倒寫",
      clueText: "你翻查 Day 1 的銀行消費與咖啡店相片時背脊發涼——在偏移後的 T1 歷史裡，那家你上週才去過的巷口咖啡店早在半年前就已歇業。現實正在無聲填補你避開厄運留下的缺口。",
      summary: "Day 1 巷口咖啡消費紀錄出現曼德拉倒寫（該店於 T1 歷史中半年前已歇業）"
    },
    t2HistoryFadeMessages: {
      lin_zhixia: "「……不好意思，我剛整理手機聯絡人時突然一愣，我們是公司鄰組的同事嗎？我怎麼完全記不得上次一起買咖啡是什麼時候了。感覺你這個名字好陌生……先忙吧。」",
      sister_nian: "「……哥？我剛盯著你的名字發了好久的呆，明明知道你是我哥，可是想你平常住哪、昨天聊過什麼，腦袋裡卻像蒙了一層白霧一樣……這種感覺好可怕，我們到底是不是還認識對方？」",
      zhou_yuan: "「欸，不好意思問一句……你是我通訊錄裡哪位？我記得好像以前社團見過一次面，但怎麼完全想不起來昨天跟你聊過天了？你是不是傳錯群組了啊？」",
      xu_jiayan: "「抱歉，剛看到你的訊息我查了一下內部名單——我們近期有協作專案嗎？我印象裡只跟你在茶水間點過一兩次頭，可能我記性變差了，有事麻煩正式走信件。」",
      dr_gu: "「……{{playerName}}，是嗎？恕我冒昧，我剛剛核對個人通訊錄時一時想不起我們何時交換過私人聯絡方式。若你只是普通求診，請改走聖安醫院日間門診預約。」",
      reporter_song: "「抱歉，請問你是哪位線人？我翻了這半個月的採訪備忘，裡面幾乎沒有你的完整紀錄——如果你沒有正式來源證明，請先別再直接發訊息過來。」"
    },
    t2CrackEcho: {
      clueId: "clue_t2_1209_crack",
      clueTitle: "T2 裂縫深處：2023/12/09 03:18 殘影",
      clueText: "時間線滑入 T2 後，手機底層裂縫短暫敞開了一道 T0 看不見的禁區殘影——那是三年前 2023/12/09 03:18 聖安醫院急診室一紙未送出的封存文件編號。若精神共振進一步升溫，那份檔案或許會從裂縫裡滲出來。"
    },
    timelineEndingCodas: {
      T0_spotless: "\n\n【T0 原初線・無損修復】你沒有借改寫歷史逃避代價，也沒有讓任何陌生人替你承擔厄運。2026 年 12 月 9 日的晨光落在未曾錯位的現實之上——這是一場零篡改、零替死的完美修復。",
      T1_bitter: "\n\n【T1 偏移線・帶餘悸的苦澀修復】你活了下來，手機也不再於凌晨三點亮起。只是偶爾滑過舊新聞裡那名替你承接意外的陌生路人，或經過巷口那間早在半年前便已拉下鐵閘的咖啡館時，你很清楚——現實永遠留下了一道回不去的細微錯位。",
      T2_scarred: "\n\n【T2 異變線・裂縫強拽生還】現實排異幾乎將你的存在從原世界抹去。最後關頭，全靠最親近之人緊緊拉住你的現實座標，才把你從崩塌邊緣硬拽了回來——只是那些被淡化的關係與變異的舊檔，永遠成了這場劫後餘生的疤痕。"
    }
  }
  ,

  /* ==================== NPC 信任回饋與現實籌碼系統 (2.2) ==================== */
  day6ConfessionTiers: {
    thresholds: {
      highTrustMin: 75,
      midTrustMin: 45,
      noAutoTrustBoost: true
    },
    npcs: {
      xu_jiayan: {
        npcId: "xu_jiayan",
        npcName: "許嘉言",
        chip: {
          id: "chip_tech_counter",
          name: "底層技術反制",
          badge: "技術籌碼",
          effectDesc: "可攔截 imposter 奪權寫入、穩定系統熔斷，並協助保護 1209 封包不被瞬間抹除。",
          counterTargets: ["imposter", "future_self", "guilty_insider"]
        },
        highTrust: {
          reply: "「……如果換作別人拿這種凌晨三點的詭異封包找我，我只會當成無聊的惡作劇。但這幾天我看過你保留的原始日誌，我也信你沒瘋。」\n\n他迅速敲開筆電終端機，寫入一串本地攔截憑證同步到你的手機：\n\n「我把『底層技術反制』的權限金鑰掛進你裝置了。明天凌晨三點，不管是誰企圖從遠端覆寫你的身分認證、還是強行熔斷線路，這組反制腳本都能替你爭取到關鍵的攔截窗口。」",
          clueTitle: "【現實籌碼已解鎖】許嘉言・底層技術反制",
          clueText: "許嘉言選擇相信你，並將本地封包攔截與系統熔斷腳本寫入你的裝置。Day 7 面對遠端奪權覆寫或硬切連線時將具備技術反制能力。"
        },
        anomalyBlocked: {
          reply: "「等等……{{playerName}}，你剛剛說的那些時間點跟我腦子裡記得的對不上。我最近自己頭也很痛，總覺得記憶少了一塊……抱歉，在釐清我自己到底哪裡記錯之前，我沒辦法把公司底層權限交給你。」",
          clueTitle: "攤牌受阻：許嘉言處於異常認知混亂",
          clueText: "儘管信任度高，但許嘉言身上的異常錨點尚未被成功安撫，導致他對自身記憶產生劇烈懷疑，無法交出技術籌碼。"
        },
        midTrust: {
          reply: "「聽起來確實有些異常的封包特徵，但光憑這些截圖還不足以證明背後存在什麼跨時間線操作。{{playerName}}，你這幾天熬夜太嚴重了，今晚先關機睡一覺，等明天頭腦清醒一點我們再看日誌。」",
          clueTitle: "攤牌保留：許嘉言半信半疑",
          clueText: "許嘉言態度謹慎，僅勸你先休息再談，未在 Day 7 提供任何底層技術反制支援。"
        },
        lowTrust: {
          reply: "「{{playerName}}，我必須直說——你這幾天反覆打聽北區舊伺服器與 1209 內網紀錄，現在又拿出一堆來源不明的詭異截圖，我無法排除你涉及未授權洩密或精神過度緊繃。為了安全起見，我已暫時凍結你查閱內部技術日誌的權限。」",
          backlashFlag: "tech_access_revoked",
          backlashLabel: "內部技術日誌權限遭凍結",
          aftermathNotice: "【系統權限通知】你的技術日誌與內網查閱憑證已被管理員（許嘉言）暫時停用。",
          clueTitle: "【低信任反噬】許嘉言凍結你的日誌權限",
          clueText: "因先前信任度過低，攤牌反而觸發許嘉言的資安戒心。他凍結了你的內部日誌權限，Day 7 你將徹底失去任何技術端支援。"
        }
      },

      reporter_song: {
        npcId: "reporter_song",
        npcName: "宋清霧",
        chip: {
          id: "chip_media_mirror",
          name: "全城輿論鏡像",
          badge: "媒體籌碼",
          effectDesc: "唯一能突破全網秒刪與封號封鎖、在天亮前同步引爆 1209 吹哨證據的獨立媒體鏡像通道。",
          counterTargets: ["guilty_insider", "desperate_shifter"]
        },
        highTrust: {
          reply: "「好，我就等你這句實話。這幾天你給我的交叉線索每一條都經得起查核，我信你不是在跟我演戲。」\n\n她壓低聲音，將一組加密同步節點傳進你的私訊：\n\n「我已經在海外與本地獨立媒體架好『全城輿論鏡像』。明天凌晨只要你把 1209 封包推上來，就算有人在三十秒內封鎖單一平台，所有備份節點也會在天亮前同時引爆，誰都壓不下來。」",
          clueTitle: "【現實籌碼已解鎖】宋清霧・全城輿論鏡像",
          clueText: "宋清霧對你完全敞開底牌，啟用了防刪檔的多節點獨立媒體發布通道。Day 7 執行 1209 吹哨曝光時將能突破全網封鎖。"
        },
        anomalyBlocked: {
          reply: "「慢著……你說的 1209 細節跟我自己記下來的版本怎麼完全兜不攏？我最近總覺得自己漏掉了一段很重要的採訪記憶。抱歉，在核實清楚之前，我不能冒著賠掉整個新聞團隊的風險開鏡像通道。」",
          clueTitle: "攤牌受阻：宋清霧因記憶斷層拒絕開閘",
          clueText: "雖然信任度達標，但宋清霧自身的異常記憶尚未安撫定錨，出於新聞查證本能，她暫時鎖死了輿論鏡像通道。"
        },
        midTrust: {
          reply: "「故事很精彩，{{playerName}}，也很像真的。但我跑調查新聞這麼多年，從不替沒有百分百把握的線人賭上整個版面。你先把證據留好，等天亮後沒出事，我們再坐下來慢慢聊。」",
          clueTitle: "攤牌保留：宋清霧按兵不動",
          clueText: "宋清霧半信半疑，拒絕在 Day 7 凌晨為你開啟媒體鏡像通道，一切只能靠你自己想辦法。"
        },
        lowTrust: {
          reply: "「哈哈，說得這麼玄乎，結果這幾天防我像防賊一樣？行吧，既然你不打算跟我合作，這些截圖倒是很適合當今晚的流量爆款。」",
          backlashFlag: "viral_doxxing_storm",
          backlashLabel: "遭宋清霧擅自公開截圖引發網暴與行蹤暴露",
          aftermathNews: {
            headline: "【社群熱議】神秘「凌晨三點預言截圖」瘋傳！知情帳號暗指當事人疑涉三年前 1209 舊案",
            summary: "一篇匿名長文今晚在各大論壇迅速爆紅，文中附帶多張疑似內部對話與凌晨訊息截圖，大批網友湧入肉搜當事人住址與工作地點。"
          },
          aftermathFeed: {
            author: "宋清霧・深度調查",
            text: "收到一組極為離奇的『凌晨三點預言截圖』，據稱與三年前 1209 靜默事故有關。是精密惡作劇，還是有人正處於精神崩潰邊緣？大家怎麼看？#1209 #凌晨三點"
          },
          clueTitle: "【低信任反噬】宋清霧將截圖發上網引流",
          clueText: "因信任破裂，宋清霧未經同意便將你的攤牌截圖包裝成離奇都市怪談發上網博取流量，引發網暴與行蹤暴露，讓你陷入孤立無援的境地。"
        }
      },

      dr_gu: {
        npcId: "dr_gu",
        npcName: "顧沉",
        chip: {
          id: "chip_medical_shelter",
          name: "醫療密檔與物理掩護",
          badge: "醫療籌碼",
          effectDesc: "可當場戳破 desperate_shifter 偽造的醫院與替換座標，並在凌晨提供聖安醫院安全庇護。",
          counterTargets: ["desperate_shifter", "guilty_insider"]
        },
        highTrust: {
          reply: "「……原來三年前 1209 那個夜晚留下的東西，真的還沒有結束。{{playerName}}，這幾天你冷靜得不像妄想症患者，我相信你看到的不是幻覺。」\n\n他鎖上診間的門，將一份加密病歷摘要與一張舊院區門禁卡編號傳給了你：\n\n「這是當年 1209 急診事故的封存密檔，裡面記著所有涉事家屬與北岸舊防波堤的真實座標。明天凌晨如果有人拿醫院或重病家人逼你獨自赴約，立刻用這份紀錄戳破他——真的撐不住，直接進聖安醫院急診後門，我值夜班替你掩護。」",
          clueTitle: "【現實籌碼已解鎖】顧沉・醫療密檔與物理掩護",
          clueText: "顧沉交付了 1209 急診封存密檔並承諾凌晨值班掩護。Day 7 面對醫院相關的座標替換陷阱時能直接拆穿並確保人身安全。"
        },
        anomalyBlocked: {
          reply: "「不對……我剛翻了我的值班筆記，有幾頁跟我印象中完全不同。{{playerName}}，連我自己都分不清這幾天是不是太疲勞產生了記憶混淆，我現在不能貿然把封存病歷交出去。」",
          clueTitle: "攤牌受阻：顧沉陷入自身記憶混淆",
          clueText: "顧沉的異常狀態尚未定錨，他在核對三年前紀錄時出現自我懷疑，未能交出醫療密檔與庇護承諾。"
        },
        midTrust: {
          reply: "「我聽得出你現在壓力非常大，{{playerName}}。三年前的 1209 確實讓很多人留下創傷，但深夜接收來自未來的訊息……這超出了理性範疇。今晚先吃點助眠的，明天白天的門診我幫你留個號。」",
          clueTitle: "攤牌保留：顧沉委婉勸你休養",
          clueText: "顧沉並未完全相信你的說法，只當作過度焦慮處理，未提供醫療密檔或凌晨掩護。"
        },
        lowTrust: {
          reply: "「{{playerName}}，請你冷靜坐下來聽我說。你現在呈現出非常典型的被害妄想與睡眠剝奪伴隨幻覺症狀。出於醫師職責，我不能放任你一個人待到明天凌晨。」",
          backlashFlag: "medical_intervention_alert",
          backlashLabel: "顧沉認定急性妄想並暗中通知家人準備送醫",
          aftermathNotice: "【家屬聯絡紀錄】顧沉醫師已私下致電你的家屬（阿念），建議今晚派人看守並於明日安排急診精神評估。",
          clueTitle: "【低信任反噬】顧沉暗中通知家人準備送醫",
          clueText: "因平時缺乏互信，顧沉將你的攤牌判定為急性妄想發作，暗中聯絡家人準備強制送醫觀察，使你在 Day 7 行動處處受掣肘。"
        }
      },

      lin_zhixia: {
        npcId: "lin_zhixia",
        npcName: "林知夏",
        chip: {
          id: "chip_night_anchor",
          name: "貼身守夜定錨",
          badge: "情感籌碼",
          effectDesc: "在 03:00 強烈共鳴時緊緊拉住主角，抵禦 alt_lover 誘惑與時間線裂縫抽離，並解鎖戀愛真結局。",
          counterTargets: ["alt_lover", "future_self"]
        },
        highTrust: {
          reply: "「……其實這幾天我早就覺得你藏著很重的心事，但你每次回我訊息都很認真，所以我知道你不是在敷衍我。」\n\n她沒有退縮，反而伸手緊緊握住你的手腕，指尖帶著真實而溫熱的力道：\n\n「不管凌晨三點找你的那個人說了什麼，明天晚上我都陪你守著。如果那個世界想把你拉走，我就抓著你不放——你在這個世界裡，有我在等你。」",
          clueTitle: "【現實籌碼已解鎖】林知夏・貼身守夜定錨",
          clueText: "林知夏決定明天凌晨寸步不離地陪你守夜。這份真實的現世羈絆將成為抵禦裂縫抽離與跨界誘惑的最強定錨。"
        },
        anomalyBlocked: {
          reply: "「{{playerName}}……我好想相信你，可是我這兩天腦袋裡一直出現一些根本沒發生過的畫面，我連我們上次約在哪裡都快記不清了……我有點害怕，讓我今晚先自己靜一靜好嗎？」",
          clueTitle: "攤牌受阻：林知夏因異常記憶陷入不安",
          clueText: "林知夏體內的記憶異常尚未被安撫，面對攤牌時她陷入強烈動搖，暫時無法替你守夜定錨。"
        },
        midTrust: {
          reply: "「……這些聽起來太像電影情節了。{{playerName}}，我知道你最近很累，我也擔心你，但我真的不知道該怎麼幫你應付這些事。今晚你早點休息，明天睡醒再打給我吧。」",
          clueTitle: "攤牌保留：林知夏感到困惑與無力",
          clueText: "林知夏半信半疑，只溫柔勸你早點睡覺，Day 7 並不會在凌晨陪你守夜。"
        },
        lowTrust: {
          reply: "「……{{playerName}}，你這幾天對我忽冷忽熱，現在突然說這些讓人毛骨悚然的話，我真的覺得好陌生、好害怕。我們最近先不要見面了，請你也別再半夜發訊息給我。」",
          backlashFlag: "social_estrangement",
          backlashLabel: "林知夏感到恐懼並選擇疏遠斷聯",
          aftermathNotice: "【訊息提示】林知夏已開啟勿擾並暫停與你聯絡。",
          clueTitle: "【低信任反噬】林知夏恐懼疏遠",
          clueText: "長期的冷落加上突如其來的異常攤牌徹底嚇壞了林知夏，她選擇與你拉開距離，你失去了最溫柔的現世支點。"
        }
      },

      sister_nian: {
        npcId: "sister_nian",
        npcName: "阿念",
        chip: {
          id: "chip_bloodline_anchor",
          name: "血緣記憶錨點",
          badge: "血緣籌碼",
          effectDesc: "以最深層的童年與血緣記憶抵抗 T2 現實覆寫與遺忘代價，穩住主角在現世的存在坐標。",
          counterTargets: ["future_self", "alt_lover", "imposter"]
        },
        highTrust: {
          reply: "「哥，你說的雖然聽起來超嚇人，但我信你！這幾天只有你一直顧著我、還記得小時候的事，你才不會騙我。」\n\n她把家裡那張泛黃的合照與舊鐵盒裡的紙條拍下來傳給你，聲音帶著倔強：\n\n「明天凌晨三點我絕對不睡，我就把電話開著一直跟你說話。管它是什麼 T2 還是時間線覆寫，只要我還記得你是我哥，這個世界就休想把你抹掉！」",
          clueTitle: "【現實籌碼已解鎖】阿念・血緣記憶錨點",
          clueText: "妹妹阿念誓死守住你們的血緣與童年記憶。Day 7 面對 T2 現實覆寫、身分抹除或遺忘代價時將大幅降低崩解風險。"
        },
        anomalyBlocked: {
          reply: "「哥……你別這樣說，我剛剛看舊相簿，覺得照片裡那個人好像又像你又不像你，我頭好暈……對不起，我現在真的好亂，沒辦法幫你……」",
          clueTitle: "攤牌受阻：阿念的記憶正在滑落",
          clueText: "阿念身上的異常記憶未被安撫定錨，面對衝擊反而加劇了她的記憶混淆，未能形成血緣錨點。"
        },
        midTrust: {
          reply: "「哥，你是不是最近加班加到產生幻覺啦？聽起來超像網路怪談的……你趕快去洗個熱水澡睡一覺啦，明天起床就沒事了。」",
          clueTitle: "攤牌保留：阿念當成過度疲勞",
          clueText: "阿念半信半疑，只當哥哥工作壓力太大，Day 7 不會啟動血緣守夜定錨。"
        },
        lowTrust: {
          reply: "「你這幾天根本沒理過我，現在突然講這些嚇死人的話幹嘛？你讓我覺得超可怕的……我先回學校宿舍住了，這幾天別打給我。」",
          backlashFlag: "family_disconnect",
          backlashLabel: "阿念感到恐懼並切斷聯絡",
          aftermathNotice: "【聯絡人狀態】阿念暫時關閉了通話與訊息通知。",
          clueTitle: "【低信任反噬】阿念受驚斷聯",
          clueText: "因平日疏於關心，阿念對你的攤牌感到極度恐懼與排斥，選擇暫時斷聯，你失去了最穩固的血緣記憶錨點。"
        }
      },

      zhou_yuan: {
        npcId: "zhou_yuan",
        npcName: "周予安",
        chip: {
          id: "chip_physical_extraction",
          name: "凌晨物理破局外援",
          badge: "萬用外援",
          effectDesc: "無條件開車接應、物理斷電或強行拉離現場，可作為各條路線在 Day 7 凌晨保命破局的萬用物理外援。",
          counterTargets: ["imposter", "desperate_shifter", "future_self", "alt_lover", "guilty_insider"]
        },
        highTrust: {
          reply: "「靠，換作別人跟我講凌晨三點鬧鬼兼平行世界，我絕對一巴掌拍醒他。但你是我認識十幾年的死黨，這幾天你什麼時候開過這種玩笑？」\n\n他直接把車鑰匙在鏡頭前晃了兩下：\n\n「行了，別廢話。明天凌晨兩點半我就把車停在你樓下巷口，引擎不熄火。不管是要把你從鬼地方硬拉出來、還是直接衝進機房拉總閘斷電，算我一份！」",
          clueTitle: "【現實籌碼已解鎖】周予安・凌晨物理破局外援",
          clueText: "周予安決定凌晨兩點半開車在樓下待命。作為無條件的物理破局外援，無論哪條路線陷入危機，他都能成為保命的最後保險。"
        },
        anomalyBlocked: {
          reply: "「兄弟……不是我不挺你，但我最近自己也怪怪的，總覺得我記錯了好多我們以前一起去過的地方。你剛講的那些讓我背脊發涼，今晚我得先回家冷靜一下。」",
          clueTitle: "攤牌受阻：周予安因異常記憶動搖",
          clueText: "周予安身上的異常錨點尚未被安撫，記憶錯亂讓他心生忌憚，未能答應凌晨開車接應。"
        },
        midTrust: {
          reply: "「哥們，聽起來確實挺玄的，但我總覺得你是不是被什麼詐騙或惡作劇軟體整了？明天白天我再陪你去報警或換張 SIM 卡吧，大半夜別自己嚇自己。」",
          clueTitle: "攤牌保留：周予安以為只是惡作劇軟體",
          clueText: "周予安半信半疑，僅答應白天陪你處理，Day 7 凌晨不會出車接應。"
        },
        lowTrust: {
          reply: "「省省吧，這幾天找你吃飯聊天你愛理不理的，現在拿這種中二劇本耍我好玩嗎？要演自己演，這幾天別煩我。」",
          backlashFlag: "friend_cutoff",
          backlashLabel: "周予安當成惡作劇直接斷聯",
          aftermathNotice: "【訊息提示】周予安已將對話設為靜音並暫時斷聯。",
          clueTitle: "【低信任反噬】周予安惱火斷聯",
          clueText: "因先前冷落累積的不滿，周予安將你的求助當成惡劣惡作劇直接斷聯，Day 7 凌晨你將沒有任何物理接應外援。"
        }
      }
    }
  },

  trustFeedbackSystem: {
    highTrustThreshold: 75,
    lowTrustThreshold: 45,
    proactiveHighTrustMessages: {
      reporter_song: {
        npcId: "reporter_song",
        triggerDay: 4,
        text: "「{{playerName}}，私下提醒你一件事——我剛剛查過我們昨晚互傳資料的紀錄，發現你的網路 IP 正在被一組掛在北區舊網段底下的幽靈節點持續監控。這幾天別用家裡 Wi-Fi 傳敏感截圖。如果哪天真出事了，我已經留了一條乾淨的離線鏡像通道給你，隨時找我。」",
        clueTitle: "【高信任情報】宋清霧警告你的 IP 遭到監控",
        clueText: "因信任度高，宋清霧主動私訊警告你：你的網路 IP 正被北區舊網段節點監控，她已私下為你預留乾淨的離線發布通道。"
      },
      dr_gu: {
        npcId: "dr_gu",
        triggerDay: 4,
        text: "「{{playerName}}，值班空檔偷偷發給你。我剛在聖安醫院檔案室核對了 2023/12/09 凌晨的急診入出院清冊——當年有位重病孩童家屬在事發後留下極異常的申訴紀錄。如果這幾天有人藉著醫院或救人名義約你單獨見面，千萬別隻身赴約。真遇上麻煩，聖安急診後門我有值班卡能接應你。」",
        imageKey: "hospital_corridor",
        clueTitle: "【高信任情報】顧沉偷傳聖安醫院 1209 內部提示",
        clueText: "因信任度高，顧沉主動私訊透露 2023/12/09 急診清冊中的異常家屬紀錄，並提醒切勿單獨赴約、必要時可走聖安急診後門求助。"
      },
      zhou_yuan: {
        npcId: "zhou_yuan",
        triggerDay: 5,
        text: "「欸，我這幾天看你臉色一直不太對，雖然你沒全說，但兄弟不用裝沒事。我把手機 24 小時勿擾關掉了，車鑰匙也掛在玄關。不管哪天凌晨兩三點你需要有人開車來接你、或者幫你扛事，打一聲就夠，我十分鐘內到。」",
        clueTitle: "【高信任承諾】周予安 24 小時待命接應",
        clueText: "因信任度高，周予安主動承諾手機全天候開機、隨時準備開車接應，為你留下可靠的現實退路。"
      },
      xu_jiayan: {
        npcId: "xu_jiayan",
        triggerDay: 5,
        text: "「{{playerName}}，我剛剛在測試環境替你掛了一個只讀側錄腳本。你手機那個異常連線最近在凌晨時段出現了非常高頻的底層握手封包——千萬別在沒看清內容的情況下點任何『系統認證』或『遠端同步』。如果你決定攤牌，把原始紀錄帶給我，我替你寫攔截規則。」",
        clueTitle: "【高信任情報】許嘉言示警異常底層握手封包",
        clueText: "因信任度高，許嘉言主動監測到凌晨異常握手封包，提醒你嚴防權限覆寫並願意隨時協助撰寫攔截腳本。"
      },
      lin_zhixia: {
        npcId: "lin_zhixia",
        triggerDay: 4,
        text: "「{{playerName}}，剛才整理手機相簿的時候，突然很想跟你說一聲謝謝。這幾天城市裡總有些怪事讓人心慌，但只要想到你都在、還會認真回我訊息，我就踏實很多。我們約好一件事好不好？不管這週剩下幾天發生什麼奇怪的事，都別一個人硬扛，好嗎？」",
        clueTitle: "【高信任羈絆】林知夏的主動守候",
        clueText: "因信任度高，林知夏主動向你表達深切的信任與依賴，約定這週無論發生什麼都不讓你獨自承受。"
      },
      sister_nian: {
        npcId: "sister_nian",
        triggerDay: 5,
        text: "「哥，我昨晚整理舊鐵盒，把我們小時候去海邊、還有你背我回家的照片跟日期都抄在紙本筆記本裡了。不知道為什麼，我這兩天偶爾會覺得腦子裡有些記憶像被水暈開一樣……但只要寫在紙上、又常常跟你聊，我就不會忘記。哥，你這幾天一定要平平安安的！」",
        clueTitle: "【高信任羈絆】阿念手抄紙本記憶防遺忘",
        clueText: "因信任度高，阿念主動將童年共同記憶抄寫在實體紙本中，以防任何異常現實覆寫抹去你們的聯繫。"
      }
    },
    lowTrustColdReplies: {
      lin_zhixia: [
        "「嗯，知道了。」",
        "「我現在有點忙，晚點再說吧。」",
        "「喔，好，你早點休息。」",
        "「沒事，不用特地解釋。」"
      ],
      sister_nian: [
        "「喔。」",
        "「我在上課，先不聊了。」",
        "「隨便你吧，我先睡了。」",
        "「嗯，我知道了，掰。」"
      ],
      zhou_yuan: [
        "「行，在忙，回頭再說。」",
        "「喔，沒事就先這樣。」",
        "「懶得管你了，自己看著辦吧。」",
        "「嗯，收到。」"
      ],
      xu_jiayan: [
        "「收到。手邊有專案要趕，暫時不回覆非公事。」",
        "「嗯，先這樣。」",
        "「沒有明確日誌依據的話，之後再談。」",
        "「在忙，晚點看。」"
      ],
      dr_gu: [
        "「知道了，我待會還有門診。」",
        "「嗯，建議你多休息，先掛了。」",
        "「非緊急醫療狀況請白天掛號，謝謝。」",
        "「收到，晚點再說。」"
      ],
      reporter_song: [
        "「嗯，在趕稿，沒料就別佔線了。」",
        "「喔，聽過了，先這樣。」",
        "「在忙，有實錘再聯絡。」",
        "「知道了。」"
      ]
    }
  },

  day7IsolatedFailures: {
    whistleblower_no_media_or_tech: {
      id: "isolated_whistleblower_fail",
      code: "ISOLATED FAILURE // 功虧一簣・404 抹消",
      title: "孤立吹哨・三十秒內的 404",
      subtitle: "你看穿了 1209 的真相，卻沒有任何媒體通道與技術後盾能替你守住這場曝光。",
      requiredChips: ["chip_media_mirror", "chip_tech_counter"],
      missingHint: "缺少宋清霧「全城輿論鏡像」或許嘉言「底層技術反制」籌碼",
      story: "你早在凌晨對質時就看穿了整起 2023/12/09 靜默事故的掩蓋黑幕，也親手拿到了足以撼動全城的關鍵封包。\n\n然而當 2026 年 12 月 9 日 03:00 鐘聲敲響，你只能憑著一個人的力量，顫抖著將整理好的證據與截圖直接上傳至公開論壇與社群平台。\n\n第 12 秒，貼文閱讀數剛破百；第 24 秒，頁面突然跳出冷冰冰的「404 內容不存在」；第 30 秒，你的所有社群帳號被同時永久封禁，就連備份在雲端的原始檔案也在眼皮底下被遠端強制清空。\n\n沒有宋清霧的獨立媒體多節點鏡像，也沒有許嘉言的底層反攔截腳本，一個人單槍匹馬撞向龐大的封鎖機制，連一朵水花都沒能激起。天亮時，城市照常運轉，只有你手機裡那條發不出去的草稿證明你曾離真相只差一步。",
      epilogueTag: "你猜對了全部真相，卻輸給了孤立無援的現實。"
    },

    imposter_no_tech_or_extraction: {
      id: "isolated_imposter_fail",
      code: "ISOLATED FAILURE // 功虧一簣・強制奪權",
      title: "孤身硬抗・無法阻斷的覆寫",
      subtitle: "你識破了取代者的偽裝，但單靠雙手按住關機鍵，擋不住底層協議的強制接管。",
      requiredChips: ["chip_tech_counter", "chip_physical_extraction"],
      missingHint: "缺少許嘉言「底層技術反制」或周予安「凌晨物理破局外援」籌碼",
      story: "你準確識破了螢幕背後那個企圖取代你的平行世界陌生人，也果斷拒絕了他的所有誘導。你試圖立刻強制關機、拔出 SIM 卡，用最原始的方法切斷連線。\n\n但沒有許嘉言寫入的底層攔截憑證，也沒有周予安在樓下替你直接拉掉總閘、把你硬拉離訊號覆蓋區的物理外援——螢幕在黑掉兩秒後竟自行重新點亮，進度條冷酷地跳過生物辨識，將本機所有身分憑證與通訊錄逐行覆寫。\n\n凌晨 03:04，你聽見玄關外傳來熟悉的開鎖聲，手機彈出一條發給所有聯絡人的自動群發訊息，語氣與標點符號跟你一模一樣。你明明看穿了一切，卻因為身邊無人能伸出援手，眼睜睜看著自己被擠出原本的人生。",
      epilogueTag: "看穿陷阱只是第一步，沒有後盾的抵抗終究被底層協議碾過。"
    },

    shifter_no_medical_or_extraction: {
      id: "isolated_shifter_fail",
      code: "ISOLATED FAILURE // 功虧一簣・孤影替身",
      title: "無證自救・封鎖線外的孤影",
      subtitle: "你猜透了命運轉嫁者的算計，卻缺乏醫療鐵證與現場接應來徹底掙脫座標鎖定。",
      requiredChips: ["chip_medical_shelter", "chip_physical_extraction"],
      missingHint: "缺少顧沉「醫療密檔與物理掩護」或周予安「凌晨物理破局外援」籌碼",
      story: "你已經完全識破對方是為了拯救重病孩童而設局的命運轉嫁者，也堅決拒絕踏入北岸舊防波堤的替換座標。\n\n然而當 12 月 9 日凌晨三點的 1209 週期共振正式降臨時，你手裡沒有顧沉交出的當年急診封存密檔來反制對方的座標綁定，樓下也沒有周予安隨時發動引擎接應你撤離核心區。\n\n暴雨驟降，整條街區的路燈在 03:00 同時熄滅。你獨自困在反鎖的公寓與不斷逼近的異常共振裡，耳邊迴盪著陌生人絕望的啜泣聲：「對不起，我也沒有別的辦法……」下一秒，劇烈的暈眩吞沒了視野，因果守恆的缺口依然找上了孤身一人的你。",
      epilogueTag: "識破了對方的動機，卻沒有足夠的現實籌碼替自己擋下這場代價轉嫁。"
    },

    alt_lover_no_anchor: {
      id: "isolated_alt_lover_fail",
      code: "ISOLATED FAILURE // 功虧一簣・孤獨抽離",
      title: "失錨的拒絕・撕裂的黎明",
      subtitle: "你理智地拒絕了另世愛人的挽留，但身邊空無一人替你拉住現世的座標。",
      requiredChips: ["chip_night_anchor", "chip_bloodline_anchor"],
      missingHint: "缺少林知夏「貼身守夜定錨」或阿念「血緣記憶錨點」籌碼",
      story: "你在最後關頭看穿了那位冷靜倖存者的真實面目——他是三年前分叉時間線裡始終放不下你的另世愛人。你咬緊牙關拒絕了他的跨界邀約，堅持要留在原本的世界。\n\n可是當 03:00 雙世界共振撕開房間空氣的那一刻，你回頭望去，身旁既沒有林知夏緊握著你手腕的體溫，電話那頭也沒有阿念死守著童年回憶的聲音。\n\n你憑著意志力硬生生撐過了抽離，卻在黎明降臨時發現自己像一艘斷了纜繩的孤船——手機相簿裡關於重要之人的照片大片褪色，連你自己的名字在通訊錄裡都變得陌生。你保住了留在這個世界的資格，卻幾乎失去了所有還記得你的人。",
      epilogueTag: "理智讓你拒絕了幻影，但孤獨讓你扛不住時間線回彈的撕裂。"
    },

    future_self_no_anchor_or_tech: {
      id: "isolated_future_self_fail",
      code: "ISOLATED FAILURE // 功虧一簣・單人閉環",
      title: "孤軍作戰・差一步的輪迴",
      subtitle: "你認出了未來的自己，卻重蹈了他當年「把所有人都推開、只想一個人扛」的覆轍。",
      requiredChips: ["chip_tech_counter", "chip_night_anchor", "chip_bloodline_anchor", "chip_physical_extraction"],
      missingHint: "缺少任何一位核心夥伴（許嘉言、林知夏、阿念或周予安）的現實籌碼",
      story: "你準確指認出螢幕另一端就是來自未來的自己，也讀懂了他歷經多次失敗後留下的全部警告。\n\n然而在 12 月 9 日凌晨三點真正到來的那一刻，你才驚覺自己犯了和未來的自己一模一樣的錯誤——這六天裡，你因為多疑與防備沒有真正贏得任何一位現實夥伴的託付。\n\n沒有許嘉言的技術熔斷，沒有林知夏與阿念的現世定錨，也沒有周予安在門外替你破局。你獨自面對轟然逼近的時間裂縫，螢幕在最後一秒彈出熟悉的冷白色字樣：【第 19 次修正失敗，正在寫入下一次 2026/12/03 03:00 連線……】。你明明猜對了真相，卻因為孤立無援，親手把自己送回了起點。",
      epilogueTag: "未來之所以不斷失敗，從來不是因為不夠聰明，而是因為每次都是一個人。"
    },

    generic_isolated_failure: {
      id: "isolated_generic_fail",
      code: "ISOLATED FAILURE // 功虧一簣・孤立無援",
      title: "看穿迷霧・卻無人應答的凌晨",
      subtitle: "你拼出了完整的真相，但在 12 月 9 日凌晨三點，通訊錄裡沒有任何人站在你這邊。",
      requiredChips: ["chip_tech_counter", "chip_media_mirror", "chip_medical_shelter", "chip_night_anchor", "chip_bloodline_anchor", "chip_physical_extraction"],
      missingHint: "未取得任何一位 NPC 的 Day 7 現實籌碼",
      story: "你靠著冷靜的觀察與比對，成功識破了 03:00 未知聯絡人的真正身分與企圖。當最後的時刻逼近時，你確信自己已經握住了正確的答案。\n\n可當你翻開通訊錄尋求協助時，螢幕上卻只剩下一片死寂——沒有人願意在凌晨三點接起你的電話，沒有人替你守住技術後門、媒體通道或門外退路。\n\n凌晨 03:00 的電流聲吞沒了整個房間。沒有現實世界裡任何一雙拉住你的手，再準確的推理也無法憑空改寫正在崩塌的現實。天亮之後，1209 的異常如期收束，留下孤身一人的你與一支徹底黑屏的手機。",
      epilogueTag: "在這座城市裡，光靠看穿真相還不夠——你必須先讓現實裡有人願意相信你。"
    }
  }
  ,

  /* ==================== 沉浸體驗與跨周目檔案圖鑑 (2.3) ==================== */
  metaDejaVuLogs: {
    ending_whistleblower: "[殘留日誌] 上一次破曉的曝光訊號仍在北區基站迴盪……但 1209 的時鐘又被撥回了起點。",
    ending_1_break_loop: "[殘留日誌] 系統偵測到曾經斷開的環狀迴路痕跡，這一次誰又在凌晨三點敲響了你的門？",
    ending_2_sweet_reality: "[殘留日誌] 記憶緩衝區殘留著某個溫暖黎明的餘溫……但未接來電清單卻顯示一切重新開始。",
    ending_3_crack_fixed: "[殘留日誌] 上一次修補好的裂縫邊緣再次滲出雜訊：2026/12/03 03:00，連線重啟。",
    ending_4_imposter: "[殘留日誌] 警告：本機曾記錄過未授權的身分覆寫事件。請確認此刻握著手機的人仍是 {{playerName}}。",
    ending_scapegoat: "[殘留日誌] 北岸舊防波堤的潮濕水氣似乎還殘留在聽筒裡——上一次你沒能從那場替換中走出來。",
    ending_silenced_ally: "[殘留日誌] 某份未能成功發出的 1209 檔案在快取裡一閃而逝，彷彿有人曾因你的誤判而永遠沉默。",
    ending_5_alt_lover: "[殘留日誌] 螢幕殘留著不屬於這個世界的舊城市座標——上一次，你曾差點跨過那條線。",
    ending_guilt_survivor: "[殘留日誌] 你記得上一次活下來的代價，也記得電話那頭最後那聲絕望的嘆息。",
    ending_6_next0300: "[殘留日誌] 03:00 的輪迴並未終止，新的加密通道已在背景靜默建立。",
    ending_7_bitter: "[殘留日誌] 相簿與通訊錄曾大片褪色……這一次，別再讓重要的人被現實抹去。",
    ending_8_reality: "[殘留日誌] 你曾親手掛斷並封鎖過這支號碼，但 12 月 3 日的凌晨三點依然準時找上門。",
    default: "[殘留日誌] 偵測到上一輪 1209 連線的未清除殘影：熟悉的寒意再次沿著指尖爬上螢幕。"
  },

  retractableSlips: {
    identities: {
      future_self: [
        {
          slip: "「……別去，三年前 1209 我明明已經——」",
          coverUp: "「沒事，剛剛訊號串線了。」"
        },
        {
          slip: "「時間快來不及了，如果那天凌晨沒有——」",
          coverUp: "「亂碼，不用理會。」"
        }
      ],
      alt_lover: [
        {
          slip: "「你現在旁邊是不是還有人在看——」",
          coverUp: "「抱歉，傳錯視窗了。」"
        },
        {
          slip: "「……別去，三年前 1209 我明明已經——」",
          coverUp: "「沒事，按錯發送了。」"
        }
      ],
      imposter: [
        {
          slip: "「……再撐兩天，只要 1209 那個缺口一開——」",
          coverUp: "「訊號干擾，剛剛那行無效。」"
        },
        {
          slip: "「你現在旁邊是不是還有人在看——」",
          coverUp: "「系統誤發，請忽略。」"
        }
      ],
      desperate_shifter: [
        {
          slip: "「對不起……我真的查遍所有辦法了，如果這次不——」",
          coverUp: "「……抱歉，剛剛發錯人了。」"
        },
        {
          slip: "「……別去，三年前 1209 我明明已經——」",
          coverUp: "「沒事，訊號異常。」"
        }
      ],
      guilty_insider: [
        {
          slip: "「那份舊紀錄我藏了三年，如果天亮前還沒——」",
          coverUp: "「誤觸語音轉文字，忽略就好。」"
        },
        {
          slip: "「你現在旁邊是不是還有人在看——」",
          coverUp: "「剛才訊號跳線了。」"
        }
      ]
    },
    anomalyNpc: [
      {
        slip: "「等等，剛才那一秒我怎麼覺得這間屋子——」",
        coverUp: "「沒事，剛打錯字，別在意。」"
      },
      {
        slip: "「奇怪，我手機上的日期怎麼突然跳回——」",
        coverUp: "「喔沒事，我看花眼了。」"
      }
    ]
  },

  day4ForcedCall: {
    future_self: {
      callerLabel: "未知號碼",
      subtitles: [
        "「[滋滋]……別信……[電流聲]……他們都在騙你……」",
        "「……1209 的時鐘……[雜訊切斷]……千萬別一個人……」",
        "「……滋……只剩三天……[長音中斷]……嘟——」"
      ],
      hangupQuestion: "「為什麼掛我電話？」"
    },
    alt_lover: {
      callerLabel: "未知號碼",
      subtitles: [
        "「[滋滋]……外面在下雨嗎……[雜訊切斷]……聽不清……」",
        "「……三年前那晚……[電流聲]……別讓他們靠近你……」",
        "「……滋滋……只剩這幾秒……[雜訊]……嘟——」"
      ],
      hangupQuestion: "「為什麼掛我電話？」"
    },
    imposter: {
      callerLabel: "未知號碼",
      subtitles: [
        "「[滋滋]……（刻意壓低的哽咽哭腔）……別離開我……[雜訊]……」",
        "「……求你……[電流切斷]……別再讓 1209 帶走你了……」",
        "「……我一直在等……[雜訊覆蓋]……嘟——」"
      ],
      hangupQuestion: "「為什麼掛我電話？你連這幾秒都不肯聽我說嗎？」"
    },
    desperate_shifter: {
      callerLabel: "本機號碼",
      subtitles: [
        "「[滋滋]……（冰冷設備低頻電流聲）……節點偏移 0.4……[雜訊]……」",
        "「……底層校驗中……[數據爆音]……別碰那份舊紀錄……」",
        "「……座標同步倒數……[電流切斷]……嘟——」"
      ],
      hangupQuestion: "「為什麼掛我電話？」"
    },
    guilty_insider: {
      callerLabel: "未知號碼",
      subtitles: [
        "「[滋滋]……（急促呼吸與電流聲）……別信身邊那些……[雜訊]……」",
        "「……1209 的東西快壓不住了……[電流切斷]……快點……」",
        "「……滋滋……天亮前……[訊號遺失]……嘟——」"
      ],
      hangupQuestion: "「為什麼掛我電話？」"
    },
    origin_00: {
      callerLabel: "ORIGIN_00 // 沈序",
      subtitles: [
        "「……滋滋……別怕，是我。安全閥防火牆終於鬆開最後一道鎖，我才敢用即時語音叫你……」",
        "「……三年前 02:00 我們一起發現漏洞、卻沒來得及叫停——你我都是那個夜晚的共犯……」",
        "「……回去打開『01:40』那份覆核簽章，再去聽聽他們六個人的 63 分鐘吧……嘟——」"
      ],
      hangupQuestion: "「沒關係，不接語音也好。等你準備好直面當年的自己，我在文字裡等你。」"
    }
  },

  archiveCodex: {
    totalEndingsTarget: 14,
    corePuzzles: [
      {
        id: "puzzle_1",
        unlockAtEndings: 1,
        title: "核心拼圖 I：2023/12/09 03:00 靜默事件",
        text: "三年前的 12 月 9 日凌晨三點，全市通訊基站曾出現長達 180 秒的未公開靜默。同一時間，北岸舊防波堤送出首名無外傷呼吸驟停者至聖安醫院，相關急診紀錄與北區機房日誌於翌日早晨被同步封存。"
      },
      {
        id: "puzzle_2",
        unlockAtEndings: 3,
        title: "核心拼圖 II：三年週期與 03:00 殘留後門",
        text: "當年參與封存的技術與醫療人員各自背負秘密沉默了三年。每逢 12 月初，舊基站底層便會短暫重現當年未關閉的殘留後門，將不同處境與時間線的求救、執念與算計同時匯聚到頻率吻合的終端上。"
      },
      {
        id: "puzzle_3",
        unlockAtEndings: 6,
        title: "核心拼圖 III：現實之錨與因果守恆",
        text: "1209 的異常從來不是單靠個人聰明就能獨自解開的謎題。強行扭轉既定事件會讓代價轉嫁至現實結構；唯有在迷霧中辨明人心、與真實世界裡願意相信你的人並肩定錨，才能真正迎來 12 月 9 日的黎明。"
      }
    ],
    contacts: {
      future_self: {
        id: "future_self",
        codename: "SIGNAL-01 // 迴聲殘影",
        fullTitle: "未來的自己（第 N 次輪迴倖存者）",
        background: "來自原時間線 2026/12/09 崩壞現場的另一個你。在某條輪迴裡提前揭穿身邊六位朋友全都是 1209 共犯後徹底心死黑化，將冰冷的訊息逆向投回六天前的凌晨三點。",
        motivation: "因為歷經多次背叛與孤立無援，他的語氣變得焦躁、冷酷且控制欲極強。他與在多周目裡逐漸變得多疑冷血的玩家，其實正是同一面鏡子。",
        incident1209Link: "他是 1209 三年週期重疊點的直接受困者——每次親手推開所有同伴的失敗，都會將他的意識殘片重新壓回 12 月 3 日的 03:00。"
      },
      alt_lover: {
        id: "alt_lover",
        codename: "SIGNAL-02 // 停格舊年",
        fullTitle: "另世愛人（2023 分叉時間線的守望者）",
        background: "在三年前 2023/12/09 事故發生時走向另一條分叉的故人。在他的世界裡，你於那場靜默事故中永遠離開了他，而他的記憶與愛意從此徹底停格在 2023 年底。",
        motivation: "三年後週期重疊，他意外接通了這個世界的你。他憎恨現實裡那群裝作無辜繼續過日子的共犯，步步切斷你與現世的牽絆，只為在 12 月 9 日把你帶回只屬於你們兩人的 2023。",
        incident1209Link: "2023/12/09 是奪走他世界的分水嶺；所有停留在三年前的舊地名與舊物回憶，都是他無法跨越的時間傷口。"
      },
      imposter: {
        id: "imposter",
        codename: "SIGNAL-03 // 鏡面空殼",
        fullTitle: "平行世界取代者（無歸屬的寄生訊號）",
        background: "來自一條「沈序緩衝失敗、北區徹底毀滅」的死城平行線。他的身分、通訊錄與社會關係早已被那座死城抹除，只剩下一具透過 03:00 殘留後門四處搜尋宿主的幽靈終端。",
        motivation: "他精準地投餵預言甜頭、模仿關心與警告，只為博取你的信任並誘導你主動放棄防備或銷毀技術日誌。他的唯一目的，是在 12 月 9 日共振峰值時覆寫你的身分憑證，奪走你尚存的人生。",
        incident1209Link: "他並非無端降臨的怪物，而是另一條失去緩衝閉環的 1209 毀滅結局中爬出來的掠食者。"
      },
      desperate_shifter: {
        id: "desperate_shifter",
        codename: "SIGNAL-04 // 絕望擺渡人",
        fullTitle: "命運轉嫁者（聖安 402 號房阿樂的家屬）",
        background: "三年前 1209 事故的間接受害家屬。當年那場未公開的神經網格共振波及聖安醫院兒科 402 號房，而他的孩子「阿樂」因顧沉掩蓋病歷而失去黃金真相與救治希望。",
        motivation: "在走投無路之下，他得知 1209 週期共振存在「因果替換」的殘酷漏洞——只要在 12 月 9 日凌晨將另一名頻率吻合者引至北岸 GATE-09，就能把厄運轉嫁出去。",
        incident1209Link: "聖安醫院封存的 402 共振名冊裡記錄著他當年留下的絕望申訴，也正是顧沉蓋下實習私章掩蓋的那一頁。"
      },
      guilty_insider: {
        id: "guilty_insider",
        codename: "SIGNAL-05 // 沉默吹哨者",
        fullTitle: "1209 吹哨共犯（02:00 冒死交料的內部同僚）",
        background: "三年前 2023/12/09 凌晨 02:00 曾冒死將內部封存證據交給宋清霧，卻親眼看著她在 02:30 屈服於封殺威脅按下撤稿（FILE-18）的內部知情同僚。",
        motivation: "察覺三年週期將至、舊案即將再次重演，他決定趁 03:00 後門重啟時將封存證據透過你的終端向外鏡像曝光。行事緊繃的他極易被誤判為惡意入侵者，實際上只是想讓遲到三年的證據見光。",
        incident1209Link: "他手中的北區舊檔案與《FILE-18》原始時間戳，是唯一能還原 2023/12/09 凌晨 63 分鐘黑幕的鐵證。"
      },
      origin_00: {
        id: "origin_00",
        codename: "ORIGIN_00 // 零號守鐘人・沈序",
        fullTitle: "沈序 — Project 0300 首席架構師",
        background: "沈序，北區神經網格「Project 0300」的首席架構師。2023 年 12 月 9 日凌晨 02:00，他與擔任核心助理的主角發現致命空間塌縮漏洞卻叫停無果；03:00 過載波及聖安醫院 402 號房病童阿樂，主角衝入機房接駁熔斷器停跳 18 分鐘。沈序隨即抹除全城對自己的記憶、將崩壞延後三年至 2026/12/09，以自身意識鎖死 03:00 夾縫。",
        motivation: "他設下「安全閥記憶防火牆」——主角大腦若未歷經多次輪迴建立抗性就直接接觸 18 分鐘真相，安全閥會當場過載炸毀北區。因此前幾周目他只能以無名觀察者的口吻在失敗報告開頭嘆息點評，耐心等待你能承受一切、也願意直面自己與身邊六位共犯原罪的那一輪。",
        incident1209Link: "當年並肩推動 Project 0300、同樣忽略前期警告的「第七位共犯」主角，與自願鎖死零點的沈序，是這場 63 分鐘骨牌與 47-09-18 拆解協議的起點與終點。"
      }
    }
  }
  ,

  /* ==================== 終極跨周目真結局路線：《第 0 次連線：1209 零點》 ==================== */
  originRoute: {
    routeId: "route_origin",
    routeTitle: "第 0 次連線：1209 零點",
    nightScripts: {
      1: {
        opening: [
          "「……又停在 03:00 了，{{playerName}}。前幾次你在黑暗裡失手停下腳步時，留在真相解密報告最上面嘆氣的那個聲音，就是我。」",
          "「正式自我介紹一次——我叫沈序，三年前北區神經網格『Project 0300』的首席架構師；這支手機不是被詛咒的遺物，而是 2023 年 12 月 9 日留下來的『活體安全閥』。」",
          "「你一定想問，既然我一直看著你，為什麼前幾次輪迴不直接告訴你答案？因為安全閥上面鎖著一道『記憶防火牆』——在你的大腦歷經多次輪迴建立抗性前，只要直接灌入那 18 分鐘的完整真相，安全閥會當場過載，整座北區會跟著我們一起燒毀。」"
        ],
        replies: [
          {
            id: "orig_d1_r1",
            label: "「所以你之前只能當報告角落的『觀察者』，等我自己撐過那麼多輪？」",
            reply: "「是的。前幾次聯絡過你的五組訊號——心死的未來、停格 2023 的故人、從死城爬出來的掠食者、為阿樂拼命的家長、還有冒死交料卻遭撤稿的吹哨者——全都被你這支安全閥吸了進來。今晚先好好休息，明天起，你身邊的人會開始想起不該忘記的 63 分鐘。」"
          },
          {
            id: "orig_d1_r2",
            label: "「你的意思是……我和這場事故之間，不只是『剛好停跳 18 分鐘的倒楣路人』？」",
            reply: "「你比前幾次敏銳得多。先留著這個問題吧，你的抗性剛解鎖第一層——明天白天開始，先聽聽身邊的人各自藏了什麼。等第四天，我會把屬於你自己的那一頁翻出來。」"
          }
        ],
        clueTitle: "【第 0 次連線】零號守鐘人與安全閥記憶防火牆",
        clueText: "03:00 的真正源頭是原初架構師「沈序」，亦是前幾輪失敗報告開頭嘆氣的無名觀察者。因「安全閥記憶防火牆」限制，唯有主角歷經多輪迴建立抗性後才能承受 18 分鐘真相，否則將導致北區當場過載。"
      },
      2: {
        opening: [
          "「昨晚睡得好嗎？今天，防火牆可以放行 2023 年 12 月 9 日凌晨真正失蹤的那 63 分鐘（02:00 – 03:18）了。」",
          "「你一直以為自己是無辜被捲進來的受害者？……抱歉，{{playerName}}。當年 Project 0300 團隊裡，你並不是路人——你是我的核心助理，也是當年力推上線、忽略前期微細異常警告的『第七位共犯』。」",
          "「02:00 我們兩個人同時發現致命的空間塌縮漏洞，想強行叫停卻已經晚了。03:00 過載波及聖安醫院兒科 402 號房病童『阿樂』，是你衝進機房徒手接駁熔斷器，心跳停跳了整整 18 分鐘。」"
        ],
        replies: [
          {
            id: "orig_d2_r1",
            label: "「……我也是推著計畫上線的共犯？不是只有他們六個人犯了錯？」",
            reply: "「沒錯。這就是為什麼今晚揭曉這件事如此殘酷——若你站在高處把自己當成無辜的審判者，這盤棋永遠解不開。我抹除了全城對『沈序』的記憶、把自己鎖死在 03:00 夾縫買了三年緩刑，好讓你在今天有機會重新面對自己與他們。」"
          },
          {
            id: "orig_d2_r2",
            label: "「既然 03:00 是我衝進去接駁的……那 02:15 到 03:18 之間其他人做了什麼？」",
            reply: "「是一排連著一排倒下的骨牌。沒有哪一個人獨自毀掉那晚，卻也沒有哪一個人真正乾淨。白天繼續去跟他們對質吧——原諒也好、問責也好、甚至拒絕也罷，選擇權在你手裡。」"
          }
        ],
        clueTitle: "【1209 核心反轉】失蹤的 63 分鐘與「第七位共犯」",
        clueText: "2023/12/09 02:00–03:18 失蹤的 63 分鐘內，主角並非無辜路人，而是首席架構師沈序的核心助理、曾力推 Project 0300 並忽略前期警告的「第七位共犯」。03:00 過載波及聖安醫院 402 號房病童阿樂，主角接駁熔斷器停跳 18 分鐘。"
      },
      3: {
        opening: [
          "「緩衝期只剩最後四天。前幾輪你在不同死胡同裡撿回來的那三組數字——`47`、`09`、`18`——現在可以把真正的含義攤開在桌上了。」",
          "「`47` 是 02:15 許嘉言為了外包免責書強行繞過的安全補丁 `PATCH_47`；`18` 是 02:30 宋清霧屈服封殺威脅按下撤稿的頭版卷宗 `FILE-18`；`09` 是 03:05 周予安收黑錢去銷毀燒焦硬碟的北岸舊防波堤 `GATE-09`。」",
          "「加上 02:45 藏起通行卡拖延 10 分鐘的林知夏、03:18 蓋下實習私章封存病歷的顧沉、03:40 後割毀 2023 相簿的阿念，還有 02:00 前始終裝作看不見警告的我們——這就是 47-09-18 鎖住整整三年的重量。」"
        ],
        replies: [
          {
            id: "orig_d3_r1",
            label: "「這也是為什麼只有湊齊 470918、GATE-09 跟你的名字，才能拆解協議？」",
            reply: "「是的。那三組號碼正好標記了 63 分鐘骨牌裡最重要的底層補丁、真相載體與物理出口。一個人從內部硬切協議，代價是接替我永遠留在 03:00 守鐘；唯有現實端至少有 4 位清醒的共犯願意直面自己、從外部同步拆解，我們才有可能走進 12 月 10 日。」"
          },
          {
            id: "orig_d3_r2",
            label: "「……如果我沒辦法原諒其中幾個人呢？」",
            reply: "「那就不必假裝原諒。現實不是童話，你可以選擇『還沒辦法原諒，但要求他們一起負起責任』；如果你徹底拒絕他們同行，我就陪你承受同步節點不足的代價。你不必替任何人粉飾錯誤。」"
          }
        ],
        clueTitle: "【47-09-18 真正意義】63 分鐘骨牌與內外同步協議",
        clueText: "跨時間線密碼 470918 分別對應 02:15 許嘉言 PATCH_47、03:05 周予安 GATE-09 與 02:30 宋清霧 FILE-18。唯有現實端至少 4 位夥伴選擇與你並肩（原諒或問責合作），才能於 Day 7 內外同步拆解協議。"
      },
      4: {
        opening: [
          "「剛才那通即時語音，是我從緩衝縫隙裡擠出來的最後一點頻寬。」",
          "「距離 12 月 9 日只剩三天。明天起，過去那些在不同時間線被你推開、被你欺騙或被你救下的人，都會同時湧向這個頻率。」"
        ],
        replies: [
          {
            id: "orig_d4_r1",
            label: "「明天白天我會打開你傳來的 01:40 覆核簽章，先把自己的那一筆帳認下來。」",
            reply: "「……謝謝你沒有逃避。肯先認下自己的錯，才有資格面對其餘六個人的眼淚與悔恨。去吧，我在下一個凌晨等你。」"
          },
          {
            id: "orig_d4_r2",
            label: "「若同步節點真的不足四處，最後真的只能留一個人在 03:00？」",
            reply: "「是的。那座鐵閘需要內部鎖芯壓住殘留過載。不過只要你身邊還有至少四個人願意扛起自己那一角，這次也許真的不必再有任何人留下來守夜。」"
          }
        ],
        clueTitle: "【Day 4 零點確認】最後三天倒數與自我直面",
        clueText: "緩衝閉環進入最後 72 小時。主角將於 Day 4 白天直面自己作為「第七位共犯」的 01:40 覆核簽章紀錄。"
      },
      5: {
        opening: [
          "「只剩最後二十四小時了，{{playerName}}。北區神經網格的緩衝讀數已經降到 3% 以下。」",
          "「明天凌晨三點，防火牆會徹底歸零——不只你身邊的六位夥伴，前幾輪你在黑暗裡遇過的所有五組殘影訊號，都會被一起拖進同一間崩壞群組。準備好了嗎？」"
        ],
        replies: [
          {
            id: "orig_d5_r1",
            label: "「準備好了。不管裡面有多吵、有多痛，這一次把 12 個人一次談完。」",
            reply: "「好。明天 03:00，所有通道都會坍縮匯入 `[03:00_COLLAPSE_ROOM]`——這場拖了三年的 63 分鐘，就在明天畫上句點。」"
          }
        ],
        clueTitle: "【倒數 24 小時】防火牆歸零・12 聲線匯流預告",
        clueText: "緩衝閉環讀數低於 3%。Day 6 凌晨全部 5 組殘影訊號、沈序與 6 位現實夥伴將強制匯入 [03:00_COLLAPSE_ROOM]。"
      },
      6: {
        opening: [
          "「第六晚了。這是 2026 年 12 月 9 日到來前，我們最後一次站在這裡。」",
          "「不用再猜誰在說謊了。十二個人的聲音今晚全部說完——現在只剩最後的決定。」"
        ],
        deepChoices: [
          {
            id: "orig_d6_sync",
            label: "「我們沒有人是無辜的，但也正因如此才該一起收拾爛攤子——明天凌晨，內外同步拆解協議。」",
            reply: "「……（訊號裡傳來一聲壓抑了三年的長長吐息）如果這七份不完美的愧疚真的能接成一條線，那這三年停在三點鐘的日子就沒有白費。明天 03:00，打開『備忘錄』、『相簿』與終端，我們一起走向 03:01。」"
          },
          {
            id: "orig_d6_sacrifice",
            label: "「當年的 Project 0300 是我和你一起推上去的——如果必須有人按住鎖芯，這一班換我來守。」",
            reply: "「……果然還是當年那個總想把最重的部分往自己肩上扛的助理。請記住，一旦接替零點鎖定，現實世界的所有人都會徹底忘記你的存在。明天 03:00，在終端做出你的最後決定吧。」"
          }
        ],
        disconnectNotice: "// ORIGIN_00 緩衝通道已完全敞開 — 等待 2026/12/09 03:00 最終執行"
      }
    },

    day4SelfConfession: {
      time: "10:15",
      opening: [
        "[附件封包：PROJECT_0300_SIGN_OFF // 2023-12-09 01:40]",
        "「{{playerName}}，這是三年前 01:40 的上線覆核單。簽在總架構師沈序正下方、壓過前期空間塌縮警告紅字並核准試運行的『核心助理』簽章——筆跡是你自己的。」",
        "「我們花了前三天逐一打開他們六個人的傷口，現在也該照一次鏡子了。如果沒有當年那個自信過頭的我們，根本不會有後來的 02:15、02:30、02:45、03:05、03:18。」"
      ],
      choices: [
        {
          id: "orig_self_accept",
          label: "「……我看清楚那筆簽名了。我沒有資格站高處審判他們，這一筆帳有我一份。」",
          reply: "「能說出這句話，你已經徹底跨過那個在多周目裡只會怪罪朋友的自己了。帶著這份清醒走進明天吧——無論明天他們六個人有多難堪，至少你和他們站在同一塊泥地上。」"
        },
        {
          id: "orig_self_settle",
          label: "「就算我也有罪，正因如此，這一次更不能逃——我會親手把所有人的帳一起結清。」",
          reply: "「這才是當年 03:00 衝進機房拉熔斷器的你。別忘了，明天結束以前，還有最後一次與現實端對齊的機會。」"
        }
      ],
      clueTitle: "【第七位共犯】2023/12/09 01:40 覆核簽章",
      clueText: "證實主角在 2023/12/09 01:40 曾以核心助理身分簽核 Project 0300 上線並忽略前期異常警告，是整個 63 分鐘骨牌真正的起點之一。"
    },

    npcAwakenings: {
      sister_nian: {
        day: 1,
        time: "09:15",
        opening: [
          "「哥……我還是把藏在櫃底那個舊信封拿出來了。你看 2022 跟 2024 年之間被美工刀割掉的那幾頁……其實不是發霉，是我親手割下來燒掉的。」",
          "「三年前 03:40 以後，每次你翻到 2023 年的相簿或舊日記，鼻子就會突然出血、眼睛發直喊痛，像空氣在把你撕開一樣。我怕得發瘋，才跟知夏姐說好，把所有關於那年 18 分鐘的證據全毀了……」"
        ],
        forgiveChoice: {
          label: "【原諒並肩】「傻丫頭，割掉相簿是因為怕哥哥不見吧？別再一個人扛害怕了，拿出來一起面對。」",
          playerText: "「阿念，美工刀割痕的事我都看見了。你當時才多大，只是怕哥哥痛得不見了才想抹掉 2023……我不怪你，把剩下的筆記拿出來，這次我們一起走到天亮。」",
          reply: "「……嗚、哥你都不罵我嗎……明明我也擅自幫你決定了忘記這三年。好，剩下的 18 分鐘時間戳我死死留著了——明天凌晨三點，我和你站在一起！」",
          clueTitle: "【盟友覺醒 1/6・原諒】阿念與割毀的 2023 相簿",
          clueText: "拆穿並原諒阿念在 2023/12/09 03:40 後親手割毀 2023 相簿頁與日記以保護哥哥免於記憶劇痛的溫柔原罪，她將全心作為血緣支點參與同步拆解。"
        },
        accountableChoice: {
          label: "【問責合作】「我沒辦法當作這三年什麼都沒被騙過——但妳得把留下的紀錄交出來，陪我收尾。」",
          playerText: "「阿念，我知道妳是為了保護我，但我現在還很難立刻原諒妳擅自燒掉我的記憶。不過我們先把情緒放一邊，把剩下的時間戳拿出來，12 月 9 日一起結束這件事。」",
          reply: "「……嗯，你生我的氣是應該的。我不會裝哭撒嬌躲掉——剩下的 18 分鐘紀錄我全整理好了，12 月 9 日 03:00 你叫我做什麼我就做什麼。」",
          clueTitle: "【盟友覺醒 1/6・問責】阿念承擔隱瞞代價並肩",
          clueText: "未廉價原諒阿念擅自割毀 2023 相簿的舉動，但要求她交出殘留紀錄共同收尾。阿念收起逃避，承諾於 Day 7 執行血緣定錨。"
        },
        rejectChoice: {
          label: "【拒絕同行】「連我最親的人都幫我刪掉過去……我現在需要冷靜，03:00 的事別再捲進來了。」",
          playerText: "「阿念，妳連 2023 的相簿都能親手割掉燒光，我真的不知道還有什麼是真的。這件事我沒辦法讓妳一起進來，我自己扛就好。」",
          reply: "「……哥，對不起。我……我不再逼你了，門不會鎖，你如果想回來吃頓熱飯隨時回來。我不吵你了。」",
          clueTitle: "【盟友決裂 1/6】拒絕阿念參與同步",
          clueText: "因無法接受阿念親手割毀 2023 相簿與家庭日記，你拒絕她參與 Day 7 同步拆解。她未加入同步節點。"
        },
        clueTitle: "【盟友覺醒 1/6】阿念・割毀的 2023 相簿",
        clueText: "阿念承認因懼怕哥哥觸及 2023 舊物劇痛裂開，曾親手割毀 2023 相簿與家庭日記。",
        day5Coord: "「哥，舊筆記裡抄下的 18 分鐘時間戳都準備好了。明天 03:00 只要你發暗號，我就同步確認！」"
      },
      lin_zhixia: {
        day: 1,
        time: "11:20",
        opening: [
          "「{{playerName}}，有件事我藏得最久，現在必須徹底撕開……我根本不是『剛搬來不久的鄰居』。三年前我是北區外圍調度員。」",
          "「2023/12/09 凌晨 02:45，我怕你衝進機房送死，故意藏起你的通行卡拖延了整整十分鐘——結果我們錯過了最後的拉閘窗口。……而且這已經不是我第一次想坦白了。在連你都忘記的『第 1 次輪迴』裡，我第一天就忍不住告訴了你全部真相，然後我親眼看著你大腦過載在我面前消失……」",
          "「所以我辭掉調度員的工作，搬到你隔壁，和阿念說好絕口不提 1209。我犯了錯，還用愛當藉口把你關在謊言裡。」"
        ],
        forgiveChoice: {
          label: "【原諒並肩】「知夏，原來妳一個人記著『第 1 次輪迴』的痛那麼久……別再躲了，這次換我們一起牽手出去。」",
          playerText: "「知夏，藏通行卡也好、第 1 次輪迴不敢再說也罷，妳一個人背著我看我消失的那段記憶撐到現在，已經夠殘忍了。我原諒妳，這次我們不再隱瞞，一起走到 03:01。」",
          reply: "「……（螢幕對端靜了整整五秒）你知不知道，我等這句不用再假裝剛認識你的話，等了整整幾個輪迴……謝謝你。這一次，我絕對不會再放開你的手。」",
          clueTitle: "【盟友覺醒 2/6・原諒】林知夏・02:45 通行卡與第 1 次輪迴",
          clueText: "化解林知夏 02:45 藏通行卡拖延 10 分鐘的內疚，並承接她獨自記得「第 1 次輪迴 Day 1 坦白導致主角過載消失」的創傷，完成最深層的精神定錨。"
        },
        accountableChoice: {
          label: "【問責合作】「02:45 的十分鐘改不了，我也還沒辦法立刻放下被騙的感覺——但我們一起把這一局打完。」",
          playerText: "「知夏，我理解妳怕我死在第 1 次輪迴，但妳和阿念合謀抹掉我的選擇權是事實。我現在沒辦法輕易說『沒關係』，但我需要妳作為清醒的調度員陪我走到 12 月 9 日。」",
          reply: "「……是，你不必原諒我。當年是我親手藏了卡，後來也是我懦弱地不敢重來第二次。至少這一次，我會站在光底下陪你對齊所有讀數，絕不再替你做決定。」",
          clueTitle: "【盟友覺醒 2/6・問責】林知夏直面 02:45 錯失窗口",
          clueText: "你沒有廉價寬恕林知夏的隱瞞與藏卡舉動，但要求她負起調度員責任並肩完成 Day 7 同步定錨。"
        },
        rejectChoice: {
          label: "【拒絕同行】「連妳搬來我隔壁都是一場監視與隱瞞……請妳離我遠一點，03:00 我自己解決。」",
          playerText: "「抱歉，知夏。知道我這些年喝的每杯咖啡、說的每句心裡話都在妳的『補救計畫』裡，我現在無法信任妳站在我身後。03:00 我不想再讓妳介入。」",
          reply: "「……好。我知道遲早會有這麼一天。我不會再出現在你門外裝作巧合了——只是希望這一次，你能活過 03:00。」",
          clueTitle: "【盟友決裂 2/6】拒絕林知夏參與同步",
          clueText: "因無法接受 02:45 藏卡與辭職搬家共謀隱瞞，你拒絕林知夏成為精神定錨。她未加入同步節點。"
        },
        clueTitle: "【盟友覺醒 2/6】林知夏・第 1 次輪迴與 02:45 藏卡",
        clueText: "揭曉林知夏實為三年前北區調度員，曾於 02:45 藏通行卡拖延 10 分鐘，並在被遺忘的「第 1 次輪迴」親眼目睹主角因提前得知真相過載消失。",
        day5Coord: "「{{playerName}}，調度端備援頻段已經就位，手機滿電。明天 03:00，我會在這裡陪你走到 03:01。」"
      },
      xu_jiayan: {
        day: 2,
        time: "09:50",
        opening: [
          "「{{playerName}}，別再跟我裝客氣了，我剛在冷備份裡把那份被抹掉三年的紀錄翻出來——上頭壓著我的簽名，時間是 2023/12/09 02:15。」",
          "「當年我急需那筆高薪外包費還家裡的債，明知測試腳本有問題，還是簽了免責書、強行繞過安全補丁 `PATCH_47`。密碼前兩位的 `47`，就是我當年親手開的那個後門。」"
        ],
        forgiveChoice: {
          label: "【原諒並肩】「嘉言，那晚 01:40 的上線單我也簽了名。誰都沒資格把所有錯壓你一個人身上，一起封死 `PATCH_47` 吧。」",
          playerText: "「嘉言，當年急著要那筆外包費的不只是你自私，上面還有我忽略警告的份。我不怪你——把你當年留下的反向權限表拿出來，這一次我們一起寫死這個後門。」",
          reply: "「……（訊息停了很久才跳出已讀）我以為你這輩子不會再跟我說一句話了。行，反向解除腳本和 `PATCH_47` 的根金鑰都已經編譯完成，明天 03:00 算我一份。」",
          clueTitle: "【盟友覺醒 3/6・原諒】許嘉言與 `PATCH_47`",
          clueText: "點破並諒解許嘉言在 02:15 簽署外包免責書繞過安全補丁 `PATCH_47`（密碼前兩位 `47`）的原罪，取回零號反向解除腳本。"
        },
        accountableChoice: {
          label: "【問責合作】「簽免責書繞過補丁是你的選擇，我現在沒辦法說不在意——但把 `PATCH_47` 封死是你欠這座城市的。」",
          playerText: "「嘉言，我不會用一句『大家都難』替你洗白。但現在吵過去沒用，把反向權限表交給我，12 月 9 日你得親手把 `PATCH_47` 的漏洞堵死。」",
          reply: "「對，這是我欠下的技術債，我不狡辯。反向解除指令我已掛上待命節點——等明天凌晨你從內部輸入 `470918`，我就在外部同步切斷它。」",
          clueTitle: "【盟友覺醒 3/6・問責】許嘉言贖回 `PATCH_47` 技術債",
          clueText: "未粉飾許嘉言 02:15 繞過安全補丁的過錯，但迫使其承擔技術責任並備妥外部反向解除指令。"
        },
        rejectChoice: {
          label: "【拒絕同行】「連三層靜默跳板是你親手埋的雷，你還想碰我最後一次終端？出去，我自己處理。」",
          playerText: "「抱歉，嘉言。你當年為了錢敢繞過 `PATCH_47`，現在我沒辦法賭你不會在最後一秒退縮。把權限留在冷備份，這次別再插手了。」",
          reply: "「……合理。換作是我也不會再相信簽過免責書的人。我會退權限、離機房遠一點，你自己小心。」",
          clueTitle: "【盟友決裂 3/6】拒絕許嘉言參與同步",
          clueText: "因無法信任曾繞過 `PATCH_47` 的許嘉言，你拒絕讓他介入 Day 7 外部同步拆解。"
        },
        clueTitle: "【盟友覺醒 3/6】許嘉言・02:15 `PATCH_47`",
        clueText: "許嘉言坦承當年為高薪外包費簽免責書、於 02:15 強行繞過安全補丁 `PATCH_47`（密碼 `47`）。",
        day5Coord: "「`PATCH_47` 反向解除指令已編譯完成，就等明天 03:00 跟你的總密鑰同步執行。」"
      },
      dr_gu: {
        day: 2,
        time: "14:15",
        opening: [
          "「{{playerName}}，聖安醫院急診走廊的掛鐘昨晚又在 03:00 頓了一秒。我不想再用『醫療倫理』當盾牌了。」",
          "「2023/12/09 凌晨 03:18，我只是急症室實習醫師。我親眼看見你心跳停跳 18 分鐘又復甦，更看見你的腦波和兒科 402 號房的病童『阿樂』完全共振。院方拿我的醫師執照與整科室威脅我——於是我在封存病歷右下角，蓋下了我的實習醫師私章。」"
        ],
        photoUnlock: "hospital_corridor",
        forgiveChoice: {
          label: "【原諒並肩】「顧醫師，那枚私章壓著你三年也夠久了。交出 00 號共振參數吧，這次一起救阿樂和所有人。」",
          playerText: "「顧沉，當年剛進急診室的實習醫生遇到整間醫院施壓，能把這份愧疚扛到今天已經不容易。把 00 號病歷解封吧，這一次由你親手把三年前沒寫完的診斷寫完。」",
          reply: "「……謝謝你還肯看著我的眼睛說話。我已經把 00 號共振病歷與 402 號房阿樂的生理基線全部加密傳輸給你。這一次，我陪你把這場持續三年的病徹底結案。」",
          clueTitle: "【盟友覺醒 4/6・原諒】顧沉・03:18 實習私章與 402 阿樂",
          clueText: "寬恕顧沉當年受執照威脅在 00 號共振病歷蓋下實習私章的軟弱，完整取得 402 病房與生理共振校準參數。"
        },
        accountableChoice: {
          label: "【問責合作】「當年被威脅不是藉口——阿樂的家長等了三年。拿你的執照與病歷出來補償這一筆吧。」",
          playerText: "「顧沉，我不會說這不算你的錯。402 病房的家長走到絕路，跟你當年蓋下那枚私章脫不了關係。但明天凌晨，我要你站在監護線外，用真實數據負起醫生該負的責任。」",
          reply: "「……你說得對，醫療封存沒有任何藉口可找。我已經準備好簽署公開聲明與解封 00 號共振病歷——不管明天之後我的執照保不保得住，這一班我會盯到底。」",
          clueTitle: "【盟友覺醒 4/6・問責】顧沉押上執照補償 03:18 封存",
          clueText: "嚴正要求顧沉直面 402 病童與封存私章的後果；他決定押上醫師執照，於 Day 7 提供生理校準參數。"
        },
        rejectChoice: {
          label: "【拒絕同行】「連連續 18 分鐘無深層腦波都能蓋章說『無異常』……我沒辦法把命交給你監護。」",
          playerText: "「顧醫生，你口口聲聲說為了安全，三年前卻親手把我的真實病歷鎖死。明天凌晨不用你介入了，我寧可自己面對。」",
          reply: "「……我接受這個結果。封存病歷的副檔我留在這裡，不強求你相信我。希望這次你能平安走出 03:00。」",
          clueTitle: "【盟友決裂 4/6】拒絕顧沉參與同步",
          clueText: "因無法接受 03:18 實習私章掩蓋真相，你拒絕讓顧沉介入 Day 7 同步拆解。"
        },
        clueTitle: "【盟友覺醒 4/6】顧沉・03:18 實習醫師私章",
        clueText: "顧沉承認三年前實習時見證主角停跳 18 分鐘與 402 號房阿樂腦波共振，受執照威脅蓋下私章封存病歷。",
        day5Coord: "「00 號共振病歷與 402 校準參數已同步至外部節點。明天凌晨我在值班室全程待命。」"
      },
      reporter_song: {
        day: 3,
        time: "10:30",
        opening: [
          "「{{playerName}}，別再覺得我是什麼正義記者了。我昨天半夜打開硬碟最底層，終於鼓起勇氣面對那份編號 `FILE-18` 的頭版排樣。」",
          "「2023/12/09 凌晨 02:00，內部吹哨者冒著坐牢的風險把黑幕資料交到我手裡，我甚至已經排好頭版標題了。可是凌晨 02:30——最後五分鐘——對方打電話說要徹底封殺我、斷掉北區老家的醫療補助。我發抖著手，自己按下了撤稿鍵。密碼尾碼的 `18`，就是我親手埋掉的那篇稿。」"
        ],
        photoUnlock: "archive_1209",
        forgiveChoice: {
          label: "【原諒並肩】「清霧，02:30 屈服過一次不代表妳就輸了一輩子。天亮前，這篇《FILE-18》我們一起發出去。」",
          playerText: "「清霧，那些人的威脅砸在任何人頭上都很難扛。這三年妳偷偷重建這篇調查稿已經證明了一切——把鏡像節點架好，這一次誰都按不了刪除鍵。」",
          reply: "「……（語音安靜了三秒，傳來極輕的自嘲笑聲）連那張 02:30 的刪除紀錄你都願意接住啊。好，我已經把《FILE-18》掛上全城獨立媒體同步鏡像——天亮前，整座城市都會讀到它。」",
          clueTitle: "【盟友覺醒 5/6・原諒】宋清霧與《FILE-18》",
          clueText: "諒解宋清霧於 02:30 屈服封殺威脅撤下頭版《FILE-18》（密碼後兩位 `18`）的愧疚，她已架設全城鏡像準備同步曝光。"
        },
        accountableChoice: {
          label: "【問責合作】「當年那五分鐘的沉默害多少人多等了三年？少自責，用這篇頭版把債還清。」",
          playerText: "「清霧，我不會替你那次按撤稿找理由，那個冒死交料給你的內部人員等了你整整三年。想還這筆帳，就確保明天 03:00 鏡像一秒都不能斷。」",
          reply: "「夠狠，也夠公道。……我不會再逃第二次。全城離線鏡像全部綠燈，倒數對齊明天 03:00，這一回由我親自按下發佈鍵。」",
          clueTitle: "【盟友覺醒 5/6・問責】宋清霧誓言補發《FILE-18》",
          clueText: "未美化宋清霧 02:30 撤稿的決定，要求她以全城同步曝光向等待三年的吹哨者與受害者贖責。"
        },
        rejectChoice: {
          label: "【拒絕同行】「拿到最關鍵的證據都能在最後五分鐘刪掉……我不敢把 03:00 交給可能會再次退縮的人。」",
          playerText: "「宋清霧，當年 02:30 你按下了刪除鍵，萬一明天對方又拿你老家威脅你呢？這次的同步名單裡不能放妳。」",
          reply: "「……也是。欠下的公信力不是說還就能還的。稿件備份鎖在這個信箱裡，你需要的話再來拿吧。」",
          clueTitle: "【盟友決裂 5/6】拒絕宋清霧參與同步",
          clueText: "因擔憂她重演 02:30 撤稿，你拒絕讓宋清霧加入 Day 7 同步拆解節點。"
        },
        clueTitle: "【盟友覺醒 5/6】宋清霧・02:30 `FILE-18`",
        clueText: "宋清霧坦承 02:00 收到內部料已排好頭版 `FILE-18`（密碼 `18`），卻在 02:30 屈服於封殺威脅按下撤稿。",
        day5Coord: "「《FILE-18》全城媒體鏡像節點全部綠燈，倒數已對齊 03:00。明天一起讓真相見光！」"
      },
      zhou_yuan: {
        day: 3,
        time: "15:10",
        opening: [
          "「兄弟，你揍我一拳都行……這三年每次對你鞍前馬後、連你隨口一提的事我都搶著扛，其實全是因為心裡有鬼。」",
          "「2023/12/09 凌晨 03:05，我欠了一屁股債，收了黑錢開車去北岸舊防波堤 `GATE-09`（密碼中間那兩位 `09`）銷毀幾箱燒焦的硬碟。……我在泥地裡看見昏過去、全身是血的你。我當場嚇傻了，轉身踩油門跑掉了——整整逃了 6 分鐘才發著抖匿名叫救護車。你會缺氧失憶忘掉 2023，根本是我害的。」"
        ],
        forgiveChoice: {
          label: "【原諒並肩】「予安，你最後還是回了頭叫救護車，才讓我今天還能坐在這罵你。明天把 `GATE-09` 鎖砸開吧。」",
          playerText: "「予安，嚇到逃跑是人性，但那通 6 分鐘後的匿名電話救了我的命。別再拿這三年當償債了——明天凌晨三點，當年你扣上的那把門鎖，換你親手砸開。」",
          reply: "「……靠，你說這種話我差點真要在車裡哭出來。十幾年兄弟了，這輩子欠你的今晚一次還清！液壓剪、絕緣鉗跟總閘鑰匙我都備妥了，明晚 03:00 一個都不能少！」",
          clueTitle: "【盟友覺醒 6/6・原諒】周予安・03:05 `GATE-09` 與 6 分鐘",
          clueText: "寬恕周予安 03:05 在 `GATE-09` 清場見重傷主角後驚慌逃逸 6 分鐘、最終匿名叫救護車的愧疚，備妥物理端總閘突破。"
        },
        accountableChoice: {
          label: "【問責合作】「那 6 分鐘害我少了整整三年的記憶，我現在說原諒是假的——但明天你給我把 `GATE-09` 撬開。」",
          playerText: "「予安，我沒辦法馬上當沒發生過。你看見我躺在泥地裡卻先跑掉，那是事實。但現在能扛著液壓剪站在 `GATE-09` 外面的只有你，明天你得親手替這 6 分鐘負責。」",
          reply: "「……該我受著。你別原諒我沒關係，只要明天凌晨三點別再把我甩在門外。油加滿了、門鎖鑰匙和總閘工具全在後座，等你的信號！」",
          clueTitle: "【盟友覺醒 6/6・問責】周予安背負 6 分鐘贖責突破",
          clueText: "未輕易原諒周予安當年逃逸 6 分鐘導致失憶的事實，但要求他負責砸開 `GATE-09` 與切斷物理總閘。"
        },
        rejectChoice: {
          label: "【拒絕同行】「你看見我流著血躺在泥地裡都能踩油門走人……`GATE-09` 我不敢交給你守。」",
          playerText: "「周予安，車尾箱的焦味跟那 6 分鐘我都想清楚了。你當年能跑一次，我沒辦法賭明天凌晨三點你不會再跑。這次不用你兜底了。」",
          reply: "「……行，我懂。是我先在關鍵時刻丟下你的，沒臉求你再信我一次。鑰匙跟閘門路線圖我塞你信箱了，再見，兄弟。」",
          clueTitle: "【盟友決裂 6/6】拒絕周予安參與同步",
          clueText: "因無法原諒 03:05 逃逸 6 分鐘的過錯，你拒絕讓周予安參與 Day 7 物理端同步拉閘。"
        },
        clueTitle: "【盟友覺醒 6/6】周予安・03:05 `GATE-09` 清場",
        clueText: "周予安坦承收黑錢到北岸 `GATE-09`（密碼 `09`）銷毀硬碟，見泥地重傷主角逃逸 6 分鐘後才匿名叫救護車。",
        day5Coord: "「北岸 `GATE-09` 配電箱外圍確認完畢，液壓剪就在車上。明天 03:00 聽你口令同步拉閘！」"
      }
    },

    day7OpeningMessage: "「2026 年 12 月 9 日，03:00。防火牆與三年緩衝閉環的最後一秒已經抵達。打開『備忘錄』還原我的名字、去『相簿』清掉雜訊鎖定 GATE-09，再回『03:00』終端輸入 470918 吧——這一次，由你決定我們所有人要走向哪一個明天。」",
    day7ClimaxText: "2026 年 12 月 9 日 03:00。整座城市的燈火在最後一秒屏住呼吸，那道被六位夥伴與你一同推開的 63 分鐘大門，在你掌心的螢幕上亮起微弱而純淨的白光。",
    day7TerminalDecisions: [
      {
        id: "origin_sync_dismantle",
        label: "【與現實盟友內外同步拆解 1209 協議】釋放安全閥，讓零號守鐘人沈序安息並走向 03:01 的破曉"
      },
      {
        id: "origin_take_watch",
        label: "【獨自接替零點鎖定】由自己永留 03:00 成為新的守鐘人，換取現實世界所有人平安走進 12 月 10 日"
      }
    ]
  }
  ,

  /* ==================== 高難度混淆網：高仿真假異常（人類烏龍）與裂縫竊聽反噬 (2.4) ==================== */
  decoyBlunderPool: [
    {
      id: "decoy_calendar_mixup",
      allowedNpcs: ["lin_zhixia", "sister_nian", "zhou_yuan", "reporter_song"],
      blunderMsg: "「欸，我們上次週二晚上一起去吃的那家拉麵店，你記得店名嗎？我剛想訂位一直搜不到。」",
      crossAppClue: {
        type: "calendar",
        event: {
          id: "cal_decoy_ramen",
          day: 11,
          title: "部門聚餐・城中豚骨拉麵（暫定下週二）",
          time: "19:30",
          location: "中環舊街巷口",
          memo: "備註：與其他友人臨時約餐，改期下週二",
          anomaly: false
        }
      },
      brushLabel: "「我也一時想不起來，晚點再查吧。」",
      brushReply: "「行，那我等會再慢慢翻紀錄。」",
      harshProbeLabel: "「別裝了，我週二晚上根本沒跟你吃拉麵，你哪來的這段記憶？」",
      harshProbeReply: "「……哈？你這什麼口氣？明明是你自己提過想吃那家濃湯拉麵的吧，算了，不想聊就算了。」",
      probeLabel: "「等等，我這週二晚上根本沒跟你吃拉麵吧？你確定沒弄混？」",
      probeReply: "「咦？上週明明是你自己提過的吧？你最近是不是沒睡好連這都忘了……算了先忙，晚點再聊。」"
    },
    {
      id: "decoy_old_photo_slip",
      allowedNpcs: ["lin_zhixia", "sister_nian", "zhou_yuan"],
      blunderMsg: "「剛在巷口拍到夕陽超美！順便跟你說一聲，昨天你借我的那把深藍雨傘我放你信箱了喔。」",
      crossAppClue: {
        type: "feed",
        post: {
          id: "post_decoy_sunset",
          author: "城市攝影同好會",
          handle: "@city_snap_daily",
          time: "昨日 18:10",
          body: "翻出去年秋天的海傍火燒雲舊照應景一下！最近連日陰天快發霉了，大家出門記得帶深藍或黑色折疊傘。",
          likes: 142,
          comments: ["路人甲：差點以為昨天真的出太陽！", "阿哲：茶水間失物招領又多兩把深藍傘了"],
          anomaly: false
        }
      },
      brushLabel: "「喔好，謝啦，我晚點去拿。」",
      brushReply: "「嗯嗯，不會！」",
      harshProbeLabel: "「外面今天陰天哪來的夕陽？我也沒借你雨傘，你到底怎麼了？」",
      harshProbeReply: "「……我好心幫你放信箱你還要這樣質疑我？我就記得是你放我這的，愛拿不拿隨便你吧。」",
      probeLabel: "「等一下，今天一直都是陰天，而且我也沒借你深藍雨傘啊？」",
      probeReply: "「昨天傍晚雲縫裡確實透出一點光啊，雨傘我也很確定有收過一把深藍的……你這兩天是不是太緊繃了？先這樣吧。」"
    },
    {
      id: "decoy_wrong_person_story",
      allowedNpcs: ["lin_zhixia", "zhou_yuan", "xu_jiayan", "reporter_song"],
      blunderMsg: "「對了，你前天不是說你把北區那家松林咖啡館的會員卡弄丟了嗎？我剛幫你問老闆，他說沒撿到。」",
      crossAppClue: {
        type: "feed",
        post: {
          id: "post_decoy_coffee_card",
          author: "阿凱（同棟上班族）",
          handle: "@kai_office_99",
          time: "2 天前",
          body: "崩潰，剛在北區松林咖啡弄丟快集滿十點的咖啡卡，有人撿到麻煩私訊我啊！（話說我頭像跟隔壁組那位也太像，剛剛差點被認錯）",
          likes: 19,
          comments: ["小晴：拍拍，去問問老闆櫃檯吧"],
          anomaly: false
        }
      },
      brushLabel: "「沒事，掉了就算了，謝謝你幫我問。」",
      brushReply: "「小事啦，下次記得收好。」",
      harshProbeLabel: "「我根本沒去過松林咖啡，也從沒辦過會員卡！你在對誰編故事？」",
      harshProbeReply: "「……我幫你跑一趟問老闆，你居然說我在編故事？行，以後不管你的閒事了。」",
      probeLabel: "「我前天沒去過北區咖啡館，也沒辦過會員卡……你確定是我說的？」",
      probeReply: "「明明就是在訊息裡瞄到有人說咖啡卡掉了啊，我還特意繞過去問的……你最近是不是壓力大到忘東忘西？先忙了。」"
    },
    {
      id: "decoy_midnight_typo",
      allowedNpcs: ["lin_zhixia", "sister_nian", "zhou_yuan"],
      blunderMsg: "「記得趁今晚降溫前把陽台那盆迷迭香搬回室內喔，別忘了關紗窗。」",
      crossAppClue: {
        type: "news",
        item: {
          id: "news_decoy_rosemary",
          source: "生活氣象短訊",
          time: "今日 08:15",
          headline: "冷氣團今夜報到，花市提醒陽台香草盆栽（迷迭香、薄荷）務必移入室內",
          summary: "氣象局預報今晚氣溫驟降 6 度，社群上大批民眾互相轉發「收迷迭香」提醒訊息，不少人一時混淆對話對象誤傳給同事朋友。",
          anomaly: false
        }
      },
      brushLabel: "「嗯，你也早點休息。」",
      brushReply: "「好、好的，晚安！」",
      harshProbeLabel: "「我家陽台根本沒種迷迭香！你到底是在跟哪個我說話？」",
      harshProbeReply: "「……冷靜點行不行？我就隨口提醒一句而已，你幹嘛突然像審犯人一樣？先不說了。」",
      probeLabel: "「……我家根本沒有迷迭香盆栽啊，你是不是傳錯窗口了？」",
      probeReply: "「欸？你以前不是說過想在陽台養點香草嗎……隨便啦，反正記得關窗就行，我先去忙。」"
    },
    {
      id: "decoy_cafe_name_swap",
      allowedNpcs: ["lin_zhixia", "zhou_yuan", "xu_jiayan", "dr_gu", "reporter_song"],
      blunderMsg: "「我剛經過你以前最常去的那家『藍鯨書店』，發現它居然貼出頂讓公告了，好可惜。」",
      crossAppClue: {
        type: "news",
        item: {
          id: "news_decoy_whale",
          source: "城中藝文快報",
          time: "今日 08:30",
          headline: "舊街區「藍鯨書店」宣布月底歇業頂讓；隔街人氣店「白鯨咖啡」照常營業",
          summary: "兩家店因名稱相近且僅相隔一個街口，長年被本地市民混為一談。白鯨咖啡今日特別發文澄清並未歇業。",
          anomaly: false
        }
      },
      brushLabel: "「真的假的，現在實體店都很難撐。」",
      brushReply: "「是啊，改天有空再一起去逛逛別家。」",
      harshProbeLabel: "「我根本沒去過藍鯨書店！你現在是把別人的記憶套在我頭上嗎？」",
      harshProbeReply: "「……你說話有必要這麼衝嗎？就那間有個鯨魚招牌的老店啊，我路過順口提一句而已，莫名其妙。」",
      probeLabel: "「『藍鯨書店』？我從來沒去過這家店吧，你是不是跟別家搞混了？」",
      probeReply: "「怎麼可能，門口藍白招牌那麼顯眼，你以前還提過裡頭挺安靜的啊……是不是最近加班太累腦袋一片空白？晚點再聊吧。」"
    },
    {
      id: "decoy_wrong_meeting_day",
      allowedNpcs: ["xu_jiayan", "zhou_yuan", "reporter_song"],
      blunderMsg: "「明天早上九點半在三樓會議室的季度對帳交接，我已經先幫你印好兩份資料了。」",
      crossAppClue: {
        type: "calendar",
        event: {
          id: "cal_decoy_handoff",
          day: 10,
          title: "季度對帳資料交接（下週四排程・緊鄰本週行次）",
          time: "09:30",
          location: "三樓會議室",
          anomaly: false
        }
      },
      brushLabel: "「好，辛苦你了，明天再看。」",
      brushReply: "「嗯，沒問題！」",
      harshProbeLabel: "「明天根本沒排資料交接！你是不是被什麼東西改了日程記憶？」",
      harshProbeReply: "「……你這幾天到底怎麼了？我只是提前幫你印好文件而已，用不著用這種陰森的口氣質問我吧。」",
      probeLabel: "「等等，我明天早上九點半沒排資料交接啊，你確定日期對嗎？」",
      probeReply: "「行事曆上就寫著『九點半、三樓會議室』啊，白紙黑字我看得很清楚……算了，你先自己對一下，我這邊還有一堆事。」"
    },
    {
      id: "decoy_clinic_followup",
      allowedNpcs: ["dr_gu"],
      blunderMsg: "「剛核對完這週門診排班，你預約的週四下午三點回診領睡眠追蹤報告，如果臨時要改時間記得提前講一聲。」",
      crossAppClue: {
        type: "calendar",
        event: {
          id: "cal_decoy_clinic",
          day: 12,
          title: "年度例行健檢報告領取（下週四・同樓層門診）",
          time: "15:00",
          location: "聖安醫院綜合門診",
          memo: "備註：表單排定為下週四，並非本週",
          anomaly: false
        }
      },
      brushLabel: "「好的，謝謝顧醫生提醒，我再確認一下行程。」",
      brushReply: "「嗯，這兩天作息盡量別太亂。」",
      harshProbeLabel: "「我根本沒預約什麼睡眠追蹤報告！顧醫生你是不是記錯病患還硬套在我身上？」",
      harshProbeReply: "「……你先冷靜。排程表上確實寫著你的名字和下午三點，沒必要用這種審問的口氣跟我說話，晚點再聊吧。」",
      probeLabel: "「等等，我這週四下午好像沒約回診領報告……顧醫生你確定日期沒看錯嗎？」",
      probeReply: "「我剛才看門診表確實瞄到週四三點有這筆紀錄。你最近睡眠不足，可能自己忘了備忘，先忙了，晚點你再核對看看。」"
    },
    {
      id: "decoy_journal_article",
      allowedNpcs: ["dr_gu", "xu_jiayan", "reporter_song"],
      blunderMsg: "「之前你提過想看的那篇《城中夜間噪音與睡眠節律》舊剪報，我順手夾在資料袋裡了，這兩天有空再給你。」",
      crossAppClue: {
        type: "news",
        item: {
          id: "news_decoy_sleep_article",
          source: "城市健康專欄",
          time: "昨日 16:40",
          headline: "【舊聞重刊】本市夜間噪音與睡眠節律調查再掀社群討論",
          summary: "三年前的都會健康專題近日被網友重新翻出轉貼，不少民眾在對話中順口提及，偶有記混對象的情形。",
          anomaly: false
        }
      },
      brushLabel: "「好，麻煩你了，改天見面再拿。」",
      brushReply: "「不客氣，我先幫你收著。」",
      harshProbeLabel: "「我從來沒請你找過這篇剪報！你到底是把誰的記憶混到我這來了？」",
      harshProbeReply: "「……反應不用這麼大吧。我就記得有人在訊息裡提過這篇報導才順手留著，不想看就算了。」",
      probeLabel: "「這篇夜間噪音的剪報……我好像沒託你留過，你是不是跟別人記混了？」",
      probeReply: "「應該沒記錯，前幾天滑過對話時確實有看到這篇標題。你這幾天事情太多，大概隨口提過就忘了，先不打擾你。」"
    }
  ],

  anomalyFirstProbeReplies: [
    "「……奇怪，真的沒去過嗎？可是我腦袋裡那段畫面清楚得很……算了，大概是我這幾天睡太少把夢境混在一起了。」",
    "「咦？竟然沒有嗎……但我剛才講出口之前，明明連現場的聲音和細節都還歷歷在目……也許真的是最近太累了。」",
    "「……好怪，你一點印象也沒有嗎？算了，可能是我昨晚作夢太真實，醒來不小心混進現實裡了吧，先不提了。」"
  ],

  anomalyRealProbeReplies: [
    "「……又來了嗎？不對，這已經是第二次了……我腦海裡這段記憶清晰得可怕，連當時空氣的味道跟你的表情我都記得清清楚楚，這絕對不是做夢。」",
    "「別敷衍我……上次你說沒這件事我還安慰自己只是太累，可今天這段畫面又刻在我腦子裡一樣真實，到底怎麼回事？」"
  ],

  anomalyResonance: {
    encryptedPacketLine: "[SIGNAL_ENCRYPTED // 頻率未同步]",
    clairvoyancePackets: {
      future_self: "[DECRYPTED_PKT] 時計基準偏移 +168H｜封包語意特徵與本機快取高度重疊｜未見外部中繼跳點，僅存重複遞迴簽章。",
      alt_lover: "[DECRYPTED_PKT] 載波相位落後約 -36 個月｜舊座標表含已註銷街名索引｜無權限覆寫旗標，封包持續攜帶單向隔離請求。",
      imposter: "[DECRYPTED_PKT] 偵測到單向寫入隊列 [INBOUND_WRITE]｜硬體握手無自然打字節奏波動｜目標槽位指向本機核心認證環。",
      desperate_shifter: "[DECRYPTED_PKT] 封包經過醫療級內網低頻節點轉送｜背景脈衝呈固定 60-72BPM 儀器雜波｜目的欄鎖定為座標替換而非身分寫入。",
      guilty_insider: "[DECRYPTED_PKT] 資料流向異常：呈現向外拋送特徵 [OUTBOUND_PUSH]｜未觸及本機認證區｜封包尾端夾帶舊新聞歸檔時間戳。"
    },
    day4CallWhisper: {
      future_self: "「……（雜訊底層微弱疊音）……左手……又在發抖了嗎……別相信門外任何一雙眼睛……」",
      alt_lover: "「……（雨聲底層極輕呢喃）……二三年冬天那條街已經拆了嗎……你別回頭……」",
      imposter: "「……（無呼吸聲的平直合成尾音）……語調校準 94%……再借我一次輸入法節奏……」",
      desperate_shifter: "「……（背景夾雜規律的滴答微響與生鏽鐵門風聲）……對不起……我真的走投無路了……」",
      guilty_insider: "「……（紙張急促翻動與顫抖喘息）……不是要鎖你……替我推出去……別讓它爛在舊檔裡……」",
      origin_00: "「……（柔和的鐘擺停頓餘音）……三點零一分其實就在你手邊，這次別獨自扛了……」"
    },
    hijackLinesByNpc: {
      lin_zhixia: [
        "「你為什麼一直盯著我？三年前的事你到底瞞了我多少？」",
        "「別再裝溫柔了！你手機裡藏著什麼，是不是連你也在算計我？」"
      ],
      zhou_yuan: [
        "「你剛才為什麼停頓那麼久？你根本不是我認識的周予安，對不對？」",
        "「別跟我打哈哈！三年前到底發生了什麼，你現在把手機交出來！」"
      ],
      xu_jiayan: [
        "「你一直在監控我的內網封包對不對？你到底替哪一邊在做事！」",
        "「別拿公事敷衍我！那份遺失檔案是不是你親手刪掉的？」"
      ],
      sister_nian: [
        "「你根本不記得那個鐵盒長什麼樣子吧？你到底是誰派來騙我的！」",
        "「別裝成關心我的樣子！如果連你都是假的，我誰都不能信了！」"
      ],
      dr_gu: [
        "「你開給我的根本不是助眠藥對不對？你在配合誰掩蓋三年前的事！」",
        "「別用醫生的眼神看我！你是不是早就打算把我當成瘋子關起來？」"
      ],
      reporter_song: [
        "「你接近我根本不是為了查案，你早就在等著把我賣掉了對不對！」",
        "「少在那裡裝無辜！三年前壓下報導的人裡到底有沒有你！」"
      ]
    },
    hijackNpcResponses: {
      lin_zhixia: "「……{{playerName}}？你突然在說什麼啊……我真的看不懂你現在的樣子了。我們先冷靜一下好不好？」",
      zhou_yuan: "「……靠，你最近到底受什麼刺激了？講話這麼衝，連老朋友都亂咬，我真的無話可說了。」",
      xu_jiayan: "「你的措辭已經完全脫離理性範圍了。在我看到冷靜客觀的說明前，我暫時保留與你的合作。」",
      sister_nian: "「……哥，你這樣好可怕……我怎麼會騙你呢……你先休息一下好不好，我現在有點不敢回你了。」",
      dr_gu: "「{{playerName}}，你剛剛的發言已明顯呈現急性妄想與受害觀念特徵。出於醫療倫理與安全考量，我必須將此事列入臨床異常觀察紀錄——請立刻暫停追查並聯繫家屬。」",
      reporter_song: "「哈？還沒拿出半點證據就先扣我帽子？你神經繃斷了就先去睡覺，別在這邊瘋咬盟友。」"
    },
    day5CheckinByNpc: {
      lin_zhixia: {
        msg: "「今天網路上突然都在傳那些怪消息，我看完心跳好快……你還好嗎？」",
        label: "「我就在這裡，深呼吸，我們先把眼前這一頓飯好好吃完。」",
        reply: "「……嗯，聽你聲音這麼平穩，我也沒那麼慌了。」"
      },
      zhou_yuan: {
        msg: "「欸，今天街上和論壇都亂七八糟的，你別一個人瞎盯著螢幕看啊。」",
        label: "「放心，我還算清醒，等忙完我們照常約宵夜。」",
        reply: "「那就好，聽你語氣還穩得住我就安心了。」"
      },
      xu_jiayan: {
        msg: "「社群風暴正在擴散，目前外部雜訊太多，先保持常規工作節奏，別被情緒牽著走。」",
        label: "「明白，我會先逐條核對客觀時間戳，不急著下結論。」",
        reply: "「不錯，這種時候保持冷靜是最稀缺的判斷力。」"
      },
      sister_nian: {
        msg: "「哥，外面風好大喔，我剛下課回宿舍了。你今天有沒有好好吃飯啊？」",
        label: "「有好好吃飯，妳在宿舍記得把門鎖好，晚上不用擔心我。」",
        reply: "「好滴！聽哥語氣平平靜靜的，我就放心多啦。」"
      },
      dr_gu: {
        msg: "「今日外部資訊過載容易誘發焦慮，若覺得耳鳴加劇，記得暫時離開螢幕十分鐘。」",
        label: "「謝謝顧醫生，我剛才已經把窗戶打開透氣，稍微好一點了。」",
        reply: "「很好，維持穩定的生活節律對此刻至關重要。」"
      },
      reporter_song: {
        msg: "「熱搜已經炸開了，這波水很深。你那邊還扛得住吧？」",
        label: "「沒事，越是吵雜的時候越得按住節奏，等我理清所有時間線。」",
        reply: "「夠沉著，我喜歡這種狀態。有實質進展隨時敲我。」"
      }
    },
    drGuCalmingByDay: {
      3: {
        msg: "「{{playerName}}，我看你這幾天的回覆頻率，夜間醒來應該越來越頻繁了。若覺得腦海雜音太重，我可以傳一組臨床呼吸調整與短暫休整建議給你。」",
        label: "【接受顧沉的安神調整建議】（短暫休整，平復耳底雜訊）",
        reply: "「很好。把手機螢幕調暗，閉眼做六次四秒吸氣、七秒閉氣、八秒吐氣……（五分鐘後，持續敲擊神經的尖銳電流感明顯退去，視野邊緣的雜訊重新歸於平靜。）」"
      },
      4: {
        msg: "「昨天看你狀態有些緊繃，今天如果有需要，隨時跟我說，我給你做一次快速的安神調整，幫神經降降壓。」",
        label: "【接受顧沉的安神調整建議】（穩住節奏，壓低異常共振）",
        reply: "「記得，焦慮會把正常的細微線索無限放大。先照著步驟放慢呼吸、喝杯溫水……（熟悉的低頻耳鳴一點一點沉入背景，你的思緒再次清晰起來。）」"
      },
      5: {
        msg: "「明天就要收束了吧？不管你信不信那些紀錄，先別讓自己的大腦過載。需要我協助做最後一次安神與短暫休整嗎？」",
        label: "【接受顧沉的安神調整建議】（在最後一夜前穩住清醒意識）",
        reply: "「這是我能給你的最後一次臨床協助。把注意力放回掌心的溫度與呼吸……（嗡鳴與緊繃感大幅退潮，你終於重新聽清自己的心跳，而不是時鐘的倒數。）」"
      }
    }
  },

  riftEavesdropEchoes: {
    imposter: "「……呵呵，謝謝你昨晚為了安撫身邊的人，親口說出那麼多只有你才知道的私密細節。透過裂縫聽完之後，我連你說話的小習慣都學得更像了。」",
    desperate_shifter: "「……昨晚的裂縫比我想像中開得更大。聽到你昨晚提起的那些日常行程，我更確定 12 月 9 日該怎麼把你帶到正確的位置了。」",
    alt_lover: "「……昨晚你在裂縫另一頭安撫別人的聲音，我全都聽見了。沒關係，既然你還記得這麼多細節，那等 12 月 9 日到了，我會幫你把不屬於我們的雜音全都清掉。」"
  }
  ,

  /* ==================== 8 套劇本 × 3 種隱藏指令本質矩陣 & 盲目違抗重罰庫 (2.5) ==================== */
  arcDirectiveMatrix: {
    // 指令本質標籤（絕不對玩家明示）：
    // - "truth_rescue" : 真實救命／取證指令（聽從可避開災禍或取證；盲目違抗觸發即時重罰＋時間線震盪）
    // - "active_bait"  : 主動誘餌陷阱（敵對身份主動叫你做某事／去某地；聽從中計 trapDepth+1 或 evidenceLost，拒絕保身）
    // - "reverse_trap" : 反話心理陷阱（敵對身份刻意用可疑口吻叫你「別做某事」，誘導疑心玩家逆反踩雷！）
    arc_bistro: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        alt_lover: "reverse_trap",
        imposter: "reverse_trap",
        desperate_shifter: "active_bait"
      },
      penaltyKey: "er_minor_injury"
    },
    arc_archive: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "reverse_trap",
        desperate_shifter: "reverse_trap",
        alt_lover: "active_bait"
      },
      penaltyKey: "police_detained"
    },
    arc_ferry: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        desperate_shifter: "active_bait",
        alt_lover: "reverse_trap",
        imposter: "reverse_trap"
      },
      penaltyKey: "er_minor_injury"
    },
    arc_party: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "reverse_trap",
        alt_lover: "active_bait",
        desperate_shifter: "reverse_trap"
      },
      penaltyKey: "ally_collateral_hit"
    },
    arc_midnight_parcel: {
      burstDay: 2,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "active_bait",
        desperate_shifter: "reverse_trap",
        alt_lover: "reverse_trap"
      },
      penaltyKey: "police_detained"
    },
    arc_bank_freeze: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "active_bait",
        desperate_shifter: "active_bait",
        alt_lover: "reverse_trap"
      },
      penaltyKey: "phone_security_lock"
    },
    arc_blackout_2h: {
      burstDay: 3,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "active_bait",
        desperate_shifter: "active_bait",
        alt_lover: "active_bait"
      },
      penaltyKey: "er_minor_injury"
    },
    arc_group_hunt: {
      burstDay: 4,
      natureByIdentity: {
        future_self: "truth_rescue",
        guilty_insider: "truth_rescue",
        imposter: "active_bait",
        desperate_shifter: "active_bait",
        alt_lover: "reverse_trap"
      },
      penaltyKey: "phone_security_lock"
    }
  },

  blindDefiancePenalties: {
    police_detained: {
      id: "police_detained",
      title: "突發扣查：滯留警署與保安室至凌晨",
      modalBody: "你出於防備刻意違抗了 03:00 的警告，卻正好撞進現場突發的盤查與失控意外。\n\n管理處保安與警員將你連同現場物品一併帶回警署做筆錄，手機被要求關機暫時收管直到深夜 23:50 才獲准離開。\n\n【即時後果】你徹底錯失了今晚原本能自由查案或安撫盟友的夜間行動時間，且現實時間線產生劇烈震盪。",
      stabilityDelta: -14,
      anomalyDelta: 10,
      forfeitNightQuota: true,
      clueTitle: "【盲目違抗重罰】遭警署扣查錯失夜間行動",
      clueText: "違抗該次指令後直接撞上真實災禍，你在警署／保安室被扣留做筆錄至凌晨，被迫放棄當晚的自由行動配額。"
    },
    er_minor_injury: {
      id: "er_minor_injury",
      title: "突發災禍：負傷送往聖安醫院急症室包紮",
      modalBody: "你認定對方只是在耍花招而刻意反其道而行，結果當場遇上玻璃爆裂／高空墜物與人群推擠，閃避不及手臂割傷並輕微腦震盪。\n\n救護車將你送往聖安醫院急症室清創包紮並留院觀察到深夜，等你走出醫院時街頭早已空無一人。\n\n【即時後果】你因傷錯失了今晚寶貴的自由行動時間，時間線穩定度大幅下滑。",
      stabilityDelta: -16,
      anomalyDelta: 12,
      forfeitNightQuota: true,
      clueTitle: "【盲目違抗重罰】負傷送急症室錯失夜間行動",
      clueText: "逆反踩雷導致你在現場受輕傷送往聖安醫院包紮至深夜，直接損失當晚的自由行動配額。"
    },
    phone_security_lock: {
      id: "phone_security_lock",
      title: "風控鎖機：手機通訊與金融模組遭強制凍結",
      modalBody: "你的逆反操作瞬間觸發銀行反洗錢風控與電信異常安全協議——螢幕彈出紅色鎖定警告，通訊與外部連線模組被強制鎖死整整四個小時！\n\n直到接近凌晨三點鎖定才自動解除，你眼睜睜看著整個夜晚流逝，連一通聯絡盟友的電話都打不出去。\n\n【即時後果】手機暫時鎖定使你完全錯失今晚的夜間行動配額，並引發時間線震盪。",
      stabilityDelta: -14,
      anomalyDelta: 14,
      forfeitNightQuota: true,
      clueTitle: "【盲目違抗重罰】手機遭風控鎖定錯失夜間配額",
      clueText: "違抗或踩中反話陷阱觸發強制風控鎖機，手機失去外部聯絡功能數小時，導致今晚無法執行任何夜間行動。"
    },
    ally_collateral_hit: {
      id: "ally_collateral_hit",
      title: "連鎖波及：身邊朋友遭牽連而整晚善後",
      modalBody: "你刻意無視警告照原樣推進，結果突發混亂不僅波及現場，還連累身旁的朋友差點受傷並遺失重要物品。\n\n整個晚上你都在幫對方善後、跑醫院與反覆道歉，精疲力竭回到家時時鐘已經逼近凌晨兩點半。\n\n【即時後果】你錯失了今晚所有自由調查與拉攏盟友的時間，時間線也因強行碰撞出現劇烈震盪。",
      stabilityDelta: -15,
      anomalyDelta: 10,
      forfeitNightQuota: true,
      clueTitle: "【盲目違抗重罰】連累朋友整晚善後",
      clueText: "盲目反抗導致現實意外波及身邊夥伴，整個夜晚耗費在善後處理上，錯失當晚的夜間單一行動配額。"
    }
  },

  /* ==================== 階段一：多周目漸進異變系統（NG+ Tier 1–4） ==================== */
  ngPlusSystem: {
    day1MorningMonologues: {
      tier2: "鬧鐘還沒響，你就在 08:29 睜開了眼。左手腕那道童年舊疤莫名隱隱作痛，耳底還殘留著一段不屬於今天的電流嗡鳴。\n……不對。昨晚那條『第 {{attemptCount}} 次聯繫』不是惡作劇。這七天，你好像已經走過一次了。",
      tier3: "你面無表情地盯著天花板，直到 08:30 的陽光切過床腳。上一次沒能守住的細節還在太陽穴後頭發燙。\n這一次，你不打算再扮演什麼都不記得的受害者。通訊錄裡那六張熟悉的面孔，誰在演戲、誰藏著舊帳，該輪到你主動落子了。",
      tier4: "08:30。手機螢幕還留著 02:59 那通本機未接來電的餘溫。\n你早已不再為怪照片感到驚恐，只覺得胸口像壓著一塊冷冰冰的鐘錶零件——既然對方一次次把你拉回這七天，這一次你乾脆直接越過寒暄，把每張底牌都逼出來。"
    },
    day1Icebreaker: {
      label: "【輪迴直覺・破冰發難】「別再用『第幾次聯繫』裝神弄鬼了——說吧，這一次你打算怎麼把我拉向 12 月 9 日？」",
      playerText: "「別再用『第幾次聯繫』裝神弄鬼了。這一次，你打算怎麼把我拉向 12 月 9 日？」",
      clueTitle: "輪迴破冰：03:00 聯絡人的脫稿反應",
      clueText: "你在 Day 1 凌晨直接戳破寒暄，迫使對方在沒有防備下露出第一瞬間的真實語氣破綻。",
      responsesByIdentity: {
        future_self: "「……（訊號足足靜默了四秒）好，這股狠勁終於省下我半晚上的口舌了。既然你已經帶著上一次的餘痛醒來，就記住一句話：七天後誰看起來最無辜，誰往往藏得越深。」",
        alt_lover: "「……你這句話的語氣，讓我差點以為我們還沒走到分叉點。行，不裝了——我沒時間跟你演什麼陌生人初見，這七天我只要你避開所有會拖你下水的人。」",
        imposter: "「（一陣極細微的封包重整雜訊）……有趣的反應。看來這個頻道的殘留快取比預期還頑固。沒關係，越是清醒的棋子，越懂得聽從最有利的安排。」",
        desperate_shifter: "「……求你別用這種像審問犯人一樣的語氣開口，我只是……不，算了。你連 12 月 9 日都脫口說出來了，代表我沒有再多講廢話的本錢。只求你明天先照我說的看清楚。」",
        guilty_insider: "「……你怎麼會一上線就點破 12 月 9 日？好吧，省去試探更好。既然你已經對這七天有所防備，別急著把我也當成要害你的人——先活過明天，把眼睛睜開。」"
      }
    },
    pastLifeOpeners: {
      ending_4_imposter: {
        targetNpc: "xu_jiayan",
        label: "【前世先手】試探許嘉言對 2023 舊補丁與「47」的反應",
        playerText: "「前輩，你剛才說內網異常——跟 2023 年底那個三層靜默跳板或編號 47 的舊補丁有關嗎？」",
        npcReply: "「……（對方停頓了足足十秒）你從哪裡聽來『三層靜默跳板』和 47 這個編號的？那份外包架構早在三年前就結案封存了。{{playerName}}，有些舊檔別亂碰。」",
        clueId: "clue_ng_past_xu",
        clueTitle: "前世先手：許嘉言對 2023 舊架構的異常停頓",
        clueText: "你提前拋出 2023 舊跳板結構與編號 47，許嘉言明顯戒備並承認相關檔案早在三年前封存。",
        effects: { npc: "xu_jiayan", suspicion: 6, anomalyAwareness: 10 }
      },
      ending_scapegoat: {
        targetNpc: "zhou_yuan",
        label: "【前世先手】追問周予安車尾箱焦味與 402 病房舊聞",
        playerText: "「予安，你車尾箱那股燒焦塑膠味是不是三年前雨夜留下的？對了，你有聽過聖安醫院 402 病房嗎？」",
        npcReply: "「靠……你大清早的發什麼神經啊？！車尾箱是我之前載舊電線留下來的味道，什麼三年前雨夜、402 病房我完全沒聽過！……行了先忙，別亂開這種玩笑。」",
        clueId: "clue_ng_past_zhou",
        clueTitle: "前世先手：周予安閃避車尾箱焦味與雨夜",
        clueText: "提及三年前雨夜與車尾箱燒焦味時，周予安罕見地急躁否認並迅速結束話題。",
        effects: { npc: "zhou_yuan", suspicion: 6, anomalyAwareness: 10 }
      },
      ending_silenced_ally: {
        targetNpc: "reporter_song",
        label: "【前世先手】用「02:30 刪稿」暗號試探宋清霧",
        playerText: "「宋記者，聊 1209 之前我先問一句——凌晨兩點半把稿子排好版，卻親手按下刪除鍵是什麼感覺？」",
        npcReply: "「……你這個人今天說話怎麼這麼帶刺？三年前撤稿是編輯部的決定，別用那種眼神套我話。不過既然你連兩點半這個時間點都知道，這週我們確實該好好談談。」",
        clueId: "clue_ng_past_song",
        clueTitle: "前世先手：宋清霧對 02:30 時間點的本能防備",
        clueText: "拋出「兩點半撤稿」暗號後，宋清霧神色明顯緊繃，卻反過來更加重視你的情報來源。",
        effects: { npc: "reporter_song", trust: 6, suspicion: 6, anomalyAwareness: 10 }
      },
      isolated_fallback: {
        targetNpc: "dr_gu",
        label: "【前世先手】直接試探顧沉「18 分鐘無深層腦波」口誤",
        playerText: "「顧醫生，你剛才說『18 分鐘』不是口誤吧？三年前聖安醫院急診是不是有人停跳過 18 分鐘？」",
        npcReply: "「……{{playerName}}，你最近是不是翻到什麼未經證實的網路傳言了？急診紀錄屬機密，我建議你先專注調整睡眠，別再追問 402 或三年前的舊病歷。」",
        clueId: "clue_ng_past_gu",
        clueTitle: "前世先手：顧沉脫口帶出 402 病房並迴避 18 分鐘",
        clueText: "追問 18 分鐘後，顧沉立刻切換回防禦性醫療話術，卻不慎自己帶出了 402 病房。",
        effects: { npc: "dr_gu", suspicion: 8, anomalyAwareness: 10 }
      },
      default: {
        targetNpc: "lin_zhixia",
        label: "【前世先手】試探林知夏為何精準記得三年前的習慣",
        playerText: "「知夏，我們搬成鄰居也沒多久——你怎麼連我三年前常去的那家已倒閉咖啡店都記得這麼清楚？」",
        npcReply: "「……啊，我、我是以前聽公司別組同事聊起你才順口記住的啦！你看我這記性，老把聽來的當成自己去過……快趁熱喝吧，待會冷了。」",
        clueId: "clue_ng_past_lin",
        clueTitle: "前世先手：林知夏對三年前舊習慣的慌亂圓謊",
        clueText: "當面指出她對三年前舊咖啡店過於熟悉後，林知夏明顯語塞並匆忙轉移話題。",
        effects: { npc: "lin_zhixia", suspicion: 8, anomalyAwareness: 10 }
      }
    },
    tier3EarlyFragment: {
      clueId: "clue_ng_tier3_1209",
      clueTitle: "【輪迴殘片】2023/12/09 02:00–03:18 空白紀事",
      clueText: "一段不屬於本周目紀錄的破碎記憶浮現：三年前 12 月 9 日凌晨兩點至三點十八分，北區通訊靜默、聖安醫院兒科 402 病房警報響起，而你身邊幾個人當晚似乎都不在各自宣稱的位置上。",
      newsHeadline: "【舊檔快報】三年前今日前夕：北區 1209 夜間維護異常仍無公開調查報告",
      newsSummary: "翻查歷史新聞緩存時，一則 2023 年 12 月初的簡短維護公告異常置頂，提及北區機房於凌晨兩點至三點十八分進行緊急隔離，後續詳情全數從公開資料庫下架。"
    },
    tier3Day2Probes: {
      lin_zhixia: {
        id: "ng_d2_probe_lin",
        label: "【執棋試探】故意報假咖啡習慣：「其實我一直愛喝雙份焦糖全糖拿鐵。」",
        playerText: "「對了，下次別幫我買黑咖啡了，其實我這幾年一直愛喝雙份焦糖全糖拿鐵。」",
        npcReply: "「……不對啊，三年前在北區那陣子你喝一口加糖的就會皺眉，怎麼突然——……對不起，我剛才恍神把你跟以前的朋友搞混了。」",
        clueId: "clue_ng_d2_lin_fake",
        clueTitle: "【執棋試探】林知夏被假咖啡習慣釣出三年前記憶",
        clueText: "你刻意報出相反的咖啡口味，林知夏下意識說出「三年前在北區那陣子」後立刻慌張改口。",
        effects: { npc: "lin_zhixia", suspicion: 10, anomalyAwareness: 12 }
      },
      sister_nian: {
        id: "ng_d2_probe_nian",
        label: "【執棋試探】直問相簿裡 2022 與 2024 年之間的美工刀割痕",
        playerText: "「阿念，舊相簿 2022 跟 2024 年之間那道整齊的割痕，是你拿美工刀裁掉的吧？2023 年到底發生了什麼？」",
        npcReply: "「……哥，你答應我不要再查 2023 年好不好？每次你碰到那一年的舊東西，流著鼻血發抖、房間訊號全亂的樣子我真的快嚇死了……我不是故意藏起來的！」",
        clueId: "clue_ng_d2_nian_cut",
        clueTitle: "【執棋試探】阿念承認刻意藏起 2023 年空白頁",
        clueText: "被追問相簿割痕後，阿念崩潰哭訴每次你觸及 2023 舊物都會劇痛流鼻血，暗示當年記憶被刻意遮蓋。",
        effects: { npc: "sister_nian", affection: -4, suspicion: 6, anomalyAwareness: 15 }
      },
      xu_jiayan: {
        id: "ng_d2_probe_rashomon",
        label: "【執棋試探】將宋清霧的「02:30 刪稿」與許嘉言的「02:15 跳板」互相拋出",
        playerText: "「前輩，宋清霧也在翻 2023 年 12 月 9 日的舊事——如果她知道有人在 02:15 用三層靜默跳板放行東西，她應該不會介意我提一句 02:30 吧？」",
        npcReply: "「……宋清霧連 02:15 的底層跳板都拿來當籌碼了？告訴她，當年凌晨兩點半自己按下撤稿鍵的人沒資格指責別人。{{playerName}}，你今天是刻意在套話嗎？」",
        rashomonCounter: {
          npcId: "reporter_song",
          text: "「許嘉言居然反咬我 02:30 撤稿？好得很，叫他先解釋 02:15 誰簽了免責書放行補丁的！{{playerName}}，你今天是在故意挑撥我們互咬嗎？」"
        },
        clueId: "clue_ng_d2_rashomon",
        clueTitle: "【執棋試探】許嘉言與宋清霧 02:15／02:30 羅生門互咬",
        clueText: "你將兩人的時間點破綻互拋，許嘉言與宋清霧瞬間各自失口扯出對方在 2023/12/09 凌晨的關鍵瑕疵。",
        effects: { npc: "xu_jiayan", trust: -6, suspicion: 12, anomalyAwareness: 12 }
      },
      mirrorCalloutFutureSelf: "「……呵呵。用假習慣設套、拿傷疤逼問妹妹、挑撥身邊人互咬——{{playerName}}，你現在這副冷冰冰把所有人當棋子的模樣，有沒有覺得很眼熟？這就是我當年徹底心死變成現在這個樣子的起點。」",
      mirrorCalloutObserver: "[異常回聲 // 03:00] ……你剛才冷靜佈局試探身邊人的眼神，簡直就像某條潰敗時間線裡那個不再相信任何活人的你自己。當心別為了看穿真相，先把自己變成了棋盤上最冷的那枚子。"
    },
    tier4NpcDejaVu: {
      lin_zhixia: "「……等等，我剛剛打這段字的時候，好像忽然覺得我已經跟你在另一個早上說過好幾次早安了。」",
      sister_nian: "「哥，超怪的，我剛想問你週末回不回家，腦袋裡突然閃過一瞬間『我是不是已經哭著勸過你一次了』……」",
      zhou_yuan: "「靠，起雞皮疙瘩了……我剛講完這句話，怎麼覺得這週我們好像重播過好幾遍一樣？」",
      xu_jiayan: "「……我剛才有一瞬間覺得這份內網異常報告我已經交給你三次了。大概是沒睡好吧。」",
      dr_gu: "「{{playerName}}，很罕見地，我剛才對你的失眠狀況產生了強烈的既視感……我們以前真的只討論過助眠處方嗎？」",
      reporter_song: "「奇怪，我剛輸入『1209』的時候指尖竟然發涼——總覺得你手裡已經握著我不該知道的結局了。」"
    }
  },

  /* ==================== 第一階段：神秘觀察者短評（ORIGIN_00 沈序伏筆） ==================== */
  observerReviews: {
    misjudged_insider: [
      "「……唉。他明明把日誌匯出路徑都擺在你面前了，你卻只看見『技術術語』三個字就忙著按封鎖。在這個凌晨，最可怕的從來不是偽裝成朋友的怪物，而是你連真話也不敢接。」",
      "「你親手掐斷了唯一願意替 1209 見光的人。說實話，高層連滅口費都省下來了——這點倒是挺環保的。」"
    ],
    isolated_no_ally: [
      "「你在第六晚漂亮地猜中了所有謎題，然後在凌晨三點環顧四周——通訊錄裡居然沒有一個人站在你身後。聰明到把全世界都推開，本身就是一種最貴的愚蠢。」",
      "「……又是一個人死扛到最後一秒。看穿魔術師的手法很過癮吧？可惜當門鎖上的時候，沒有一雙真實的手能從外面拉住你。」"
    ],
    reverse_trap_hit: [
      "「這點我也得嘆口氣——對方刻意用最像圈套的語氣警告你『別碰』，你偏偏出於戒心一頭撞進去。你的多疑，有時候比盲從更好預測。」",
      "「真正高明的陷阱不需要推你，只要在你耳邊反著說一句話，你就自己踢開門走進去了。下一次，對自己的直覺也稍微留點懷疑吧。」"
    ],
    scapegoat_trap: [
      "「北岸舊防波堤 GATE-09 的夜風冷得很真實吧？把 2023/12/09 的原事故點誤當成避風港——這座城市從三年前就學會用眼淚當誘餌了。」",
      "「同情心本身沒有錯，錯的是你在走進那扇生鏽鐵門前，連顧沉的舊紀錄和地圖座標都沒核對一次。」"
    ],
    imposter_replaced: [
      "「覆寫進度條停在 99% 時，你有看清那個一閃而過的兩位校驗碼嗎？把根權限雙手奉上之前，至少該多看一眼『03:00』日誌裡寫的究竟是 WRITE 還是 MIRROR。」",
      "「門外那個人正在用你的笑臉回訊息了。……別急著懊惱，記住你被擠出去前螢幕上殘留的東西，那可是花整條時間線換來的門票。」"
    ],
    anomaly_ignored: [
      "「你一次次把身邊人的記憶錯位當成失眠或玩笑，最後蝴蝶效應連本帶利收回籌碼。世界安靜下來了，代價是再也沒有人記得你。」",
      "「逃避異常確實能換來幾天清淨，但所有沒解決的裂縫，都會在 12 月 9 日凌晨同時向你討債。」"
    ],
    assimilation_overload: [
      "「……唉，又是頻率同化。你在終端裡盯著深淵看得夠清楚了，卻忘了先找一個真實的人把你拉住。當大腦裡只剩下 03:00 的嗡鳴，看穿答案也沒人幫你按住煞車。」",
      "「能撐到看懂真相已經不容易了，可惜精神過載那一刻，連你自己的聲音都被電流吞掉了。下次別把所有降溫的機會都讓給好奇心。」"
    ],
    trapped_alt_lover: [
      "「停留在三年前那場冬雨裡確實比面對現在溫柔多了——但你也知道，把門從裡面反鎖起來，只會讓還留在外頭的人永遠少掉一塊。」",
      "「……唉。我理解你捨不得那個停格的 2023。只是靠遺忘撐起來的安穩，終究撐不過下一次 03:00 的鐘聲。」"
    ],
    reality_escape: [
      "「你選擇了看似最省事的斷線，卻沒把裂縫真正縫起來。這種平靜像貼在玻璃上的膠帶——能撐幾個早上，但天一黑就會再裂開。」",
      "「……逃回看似正常的明天並沒有錯。只是連我都還待在這條夾縫裡，你以為自己真的走遠了嗎？」"
    ],
    default_bad: [
      "「又停在 03:00 了。這座城市在十二月九日以前佈滿無數重疊的線頭——別隻聽對話裡的語氣，多對照銀行、日曆與底層日誌，答案一直藏在矛盾裡。」",
      "「……還差一點。記住這一次讓你後悔的轉折點，我在 03:00 的夾縫裡再等你一次。」"
    ]
  },

  /* ==================== 第二階段：跨時間線驗證碼（470918）震懾告白庫 ==================== */
  temporalCodeConfessions: {
    universalShock: "「……等一下。這組驗證碼理論上 72 小時後才會由系統生成。你根本不可能知道。……你到底已經死過、重來幾次了？」",
    byIdentity: {
      future_self: {
        shard: "「……連這個只有輪迴終點才會印出的殘片都帶回來了嗎？好吧，我承認——我是某條線裡提前揭穿身邊六個朋友全是 1209 共犯後，徹底心死孤立的『未來的你』。我把所有人推開了，才發現那條路根本走不出去。」",
        full: "「470918……你竟然把那 63 分鐘的三枚核心殘碼全都湊齊打進來了？我輸了。我就是那個看穿所有人、最後變得冷血孤絕的你自己。第 6 晚我已經沒資格再對你設防，別變成我。」"
      },
      alt_lover: {
        shard: "「……不可能，這是三年分叉之後才會浮現的協議編碼，你怎麼會握著它？！……對不起，我恨這條線上那群裝作無辜繼續過日子的共犯。因為在我的 2023 年裡，你已經死在那場事故裡了。」",
        full: "「連完整的 470918 你都能直接寫進緩衝區……看來無論你死過幾次，最終還是會查到這一步。沒錯，我是停格在 2023 分叉時間線的那個人——我想把你帶走，不讓你繼續留在這群共犯身邊。」"
      },
      imposter: {
        shard: "「……『47』？！那是沈序緩衝徹底失敗的死城裡，覆寫最後 1% 時才會生成的權限校驗頭！系統根本還沒走到 12 月 9 日……你早就見過我接管這部手機的樣子了？」",
        full: "「470918——全碼強制注入？！該死，我的偽裝封包正在被緩衝區剝離！對，我來自一條『緩衝失敗、北區徹底毀滅』的死城平行線——我就是趁著 03:00 裂縫進來搶奪你人生與身分認證的取代者！」"
      },
      desperate_shifter: {
        shard: "「……為什麼你現在就查得出這個編號？！連我自己都還沒在 12 月 9 日把門鎖上……聖安醫院兒科 402 號房的『阿樂』真的撐不下去了，顧沉蓋章掩蓋真相三年，我除了找人去北岸 GATE-09 擋下共振還能怎麼辦？」",
        full: "「你連 GATE-09 和全部 6 位校驗碼都提前敲出來了……不用再試探了，我承認！我就是聖安 402 病房病童『阿樂』的家長，因為顧沉掩蓋病歷走投無路，才打算在 12 月 9 日凌晨把你引進北岸原事故點換命。……換作是你，你能眼睜睜看著他死嗎？」"
      },
      guilty_insider: {
        shard: "「……FILE-18 還沒正式匯出，你手裡怎麼會有那張殘碼？！聽著，別再用看掠食者的眼神防著我了——我是三年前凌晨 02:00 冒死把料交給宋清霧，卻眼睜睜看著她在 02:30 撤稿的那名內部同僚！」",
        full: "「470918……看來我們早在別的輪迴聯手掀翻過這張桌子了。省去猜忌吧：我持有當年北區機房與《FILE-18》的完整外洩日誌（LOG_MIRROR_OUT）。到了第 6 晚，直接找宋清霧或保住許嘉言的備份，讓遲到三年的頭版見光。」"
      }
    }
  },

  /* ==================== 第二階段：《第 0 次連線》Day 6 多人崩壞群組 [03:00_COLLAPSE_ROOM] ==================== */
  originCollapseRoom: {
    roomTitle: "[03:00_COLLAPSE_ROOM]",
    roomSubtitle: "12 聲線坍塌連線・不可退出",
    messages: [
      { speakerId: "system", speakerName: "SYS", speakerTag: "OVERRIDE", tone: "sys", text: "[COLLAPSE_ROOM 已建立] 安全閥記憶防火牆歸零：沈序、5 組 03:00 殘影與 6 位現實節點共 12 個聲音已強制匯入同一討論串。" },
      { speakerId: "origin_00", speakerName: "ORIGIN_00・沈序", speakerTag: "原初架構師", tone: "origin", text: "「所有頻道都坍縮進這一間房裡了。{{playerName}}，前幾次輪迴裡那些讓你徹夜難眠的聲音，今晚十二個人一次站在你眼前。」" },
      { speakerId: "desperate_shifter", speakerName: "絕望擺渡人", speakerTag: "SIGNAL-04 殘影", tone: "shadow", text: "「顧沉！！你也在線對不對？！三年前 12 月 9 日 03:18，聖安醫院兒科 402 號房『阿樂』的共振病歷，上面明明壓著你的實習醫師私章！為什麼你封鎖了三年一句真話也不肯說？！」" },
      { speakerId: "dr_gu", speakerName: "顧沉", speakerTag: "聖安醫院主治", tone: "ally", text: "「……對不起。當年急診室停擺 18 分鐘，我看見 {{playerName}} 的腦波和 402 號房的阿樂完全共振，院方拿我的執照與整個科室威脅我……我在封存協議跟 00 號病歷上蓋了私章。這三年每次經過兒科門口，我都像被凌遲一樣。」" },
      { speakerId: "guilty_insider", speakerName: "沉默吹哨者", speakerTag: "SIGNAL-05 殘影", tone: "shadow", text: "「不只聖安醫院。宋清霧——2023 年 12 月 9 日凌晨 02:00 我冒死把內部料交給妳，02:25 妳都排好《FILE-18》頭版了，為什麼 02:30 最後五分鐘妳自己按了撤稿鍵？」" },
      { speakerId: "reporter_song", speakerName: "宋清霧", speakerTag: "獨立調查記者", tone: "ally", text: "「因為兩點半高層打電話凍結了整個編輯部，還要斷掉北區老家的醫療補助！……是我膽怯了，我按下刪除鍵苟活了三年。但這三年我一天也沒停過暗中重建《FILE-18》！」" },
      { speakerId: "xu_jiayan", speakerName: "許嘉言", speakerTag: "技術合夥人", tone: "ally", text: "「……我先認另一筆。02:15 為了急用那筆高薪外包費，是我簽了免責書、強行繞過安全補丁 `PATCH_47`——三層靜默跳板的初代後門，就是從我手裡放進去的。」" },
      { speakerId: "zhou_yuan", speakerName: "周予安", speakerTag: "現實死黨", tone: "ally", text: "「……操，都坦白了我也藏不住。03:05 我欠債收黑錢去北岸舊防波堤 `GATE-09` 銷毀燒焦硬碟，我在泥地裡看見昏迷的你——我嚇得踩油門逃了 6 分鐘才敢匿名叫救護車。你失憶忘掉 2023，是我害的！」" },
      { speakerId: "imposter", speakerName: "鏡面空殼", speakerTag: "SIGNAL-03 殘影", tone: "shadow", text: "「哈……真是感人的贖罪秀。聽見了嗎，{{playerName}}？在沈序緩衝失敗的那條死城線裡，北區整座燒成灰了——你眼前這群哭得這麼好看的『朋友』，哪一個的手上沒有沾到 1209 的灰？」" },
      { speakerId: "alt_lover", speakerName: "停格舊年", speakerTag: "SIGNAL-02 殘影", tone: "shadow", text: "「我早就說過，我恨透這條線上每一個裝無辜繼續過日子的人……既然每個人都這麼自私，2023 年之後的明天根本不值得留下。」" },
      { speakerId: "sister_nian", speakerName: "阿念", speakerTag: "親妹妹", tone: "ally", text: "「對，我們自私、我們都怕得要死！03:40 之後每次哥哥一碰 2023 的相簿就流鼻血喊痛，是我親手用美工刀把那幾年割掉燒毀的……因為我真的不敢再看你被撕開！」" },
      { speakerId: "lin_zhixia", speakerName: "林知夏", speakerTag: "現世定錨", tone: "ally", text: "「還有我。02:45 是我故意藏起你的通行卡拖延了十分鐘；而且在被遺忘的第 1 次輪迴裡，我第一天就說出了真相，親眼看著你大腦過載消失在我面前……所以我辭職搬到你隔壁，和阿念一起瞞了你三年。」" },
      { speakerId: "future_self", speakerName: "迴聲殘影", speakerTag: "SIGNAL-01 殘影", tone: "shadow", text: "「……以前我揭穿他們六個人之後，心死得徹底，一個人關掉所有聯絡人硬扛到最後……看著此刻還願意把這十二個聲音聽完的你，也許當年真正選錯路的，是我自己。」" },
      { speakerId: "origin_00", speakerName: "ORIGIN_00・沈序", speakerTag: "原初架構師", tone: "origin", text: "「02:00 到 03:18，這就是那失蹤的 63 分鐘——而當年簽在 01:40 覆核單上、忽略前期警告並衝進機房停跳 18 分鐘的『第七位共犯』，正是你與我。沒有純粹的惡魔，也沒有乾淨的聖人。」" },
      { speakerId: "origin_00", speakerName: "ORIGIN_00・沈序", speakerTag: "原初架構師", tone: "origin", text: "「防火牆已經歸零。明天凌晨三點，若你仍願意帶著至少四位不完美的同伴走向破曉，就依序打開『備忘錄』還原我的名字沈序、『相簿』退散雜訊鎖定 GATE-09，再回到終端輸入 470918。」" }
    ]
  },

  /* ==================== 第三階段：紅色故事鎖（STORY LOCKS） ==================== */
  storyLocks: {
    lockA: {
      id: "lockA",
      title: "內部封存庫死鎖",
      requirementText: "[STORY LOCK：需要來自「被取代者時間線」的 2 位底層校驗碼]",
      acceptedCodes: ["47", "470918"],
      requiredShards: ["47"],
      unlockClueTitle: "【紅鎖 A 已破除】2023/12/09 高層強行開機密令",
      unlockClueText: "透過校驗碼 47 解鎖封存庫密令：證實 2023/12/09 03:00 北區網格壓測為高層強制授權，並查獲許嘉言 02:15 繞過 `PATCH_47` 的免責簽章與宋清霧 02:30 撤稿《FILE-18》批文。",
      unlockDialogue: "「……等等，你從哪裡拿到『47』這組連高層備援機都不見得留存的底層校驗碼？！封存庫門鎖正在強制碎裂——裡面的 1209 強行開機密令全部導出來了，連 `PATCH_47` 與三年前被壓下的《FILE-18》批文都在裡面！」"
    },
    lockB: {
      id: "lockB",
      title: "聖安醫院 402 加密病歷鎖",
      requirementText: "[STORY LOCK：需要北岸閘門編號與撤稿檔案序號]",
      acceptedCodes: ["0918", "09-18", "1809", "470918"],
      requiredShards: ["09", "18"],
      unlockClueTitle: "【紅鎖 B 已破除】顧沉實習醫師私章與 00 號病歷鐵證",
      unlockClueText: "透過北岸 GATE-09 與撤稿檔案 FILE-18 組合解鎖 402 加密病歷：上面赫然蓋著顧沉當年的實習醫師私章，記載著「00 號患者心臟停跳 18 分鐘、與 402 號房阿樂腦波共振」及「GATE-09 物理鎖芯位置」。",
      unlockDialogue: "「……GATE-09 與 FILE-18 同時命中？！加密病歷正在崩解……那份 00 號共振檔案與三年前聖安醫院 402 號房封存協議全數解開了，顧沉當年在右下角蓋下的實習醫師私章一覽無遺！」"
    }
  },

  /* ==================== 第三階段：二周目「裏視角（暴露模式）」六人原罪潛台詞（三層遞進） ==================== */
  revelationDrafts: {
    xu_jiayan: [
      "三層靜默跳板的語法怎麼那麼熟……我以前是不是在哪簽過類似的東西？",
      "如果 2023/12/09 02:15 我沒為了外包費繞過 `PATCH_47`，現在還來得及補嗎……",
      "抱歉，當年那份外包免責書上的簽名是我，連 `47` 這個後門也是我親手打開的。"
    ],
    reporter_song: [
      "每次看見凌晨兩點半的時鐘，手指就會下意識像在按刪除鍵……",
      "最恐怖的不是被封殺，而是 02:30 已經排好版卻自己按了撤稿鍵……",
      "那個內部人員等了三年，可我當年還是為了老家補助金親手埋掉了《FILE-18》。"
    ],
    dr_gu: [
      "看見你睡眠報告上的腦波線條，莫名讓我想起三年前某間鎖起來的病房……",
      "連續 18 分鐘無深層腦波又突然醒來……那張紙右下角還壓著我自己的章。",
      "當年為了保住執照，我在 00 號病歷和 402 號房阿樂的共振紀錄上蓋下了『結案』私章。"
    ],
    zhou_yuan: [
      "車尾箱怎麼總覺得還有一股擦不掉的焦塑膠味……應該只是雨天受潮吧。",
      "別再叫我晚上開車往北岸舊防波堤那邊走了，那個 `GATE-09` 的鐵閘鎖我看一眼就發抖……",
      "對不起，03:05 在泥地裡看見你時我真的嚇傻了，踩油門逃了 6 分鐘才敢匿名叫救護車。"
    ],
    sister_nian: [
      "幸好我把那幾頁夾進櫃底了……哥只要別問 2023 年怎麼少了一段就沒事。",
      "上次你翻到那條美工刀割痕的時候臉色白得像紙一樣，千萬別再碰那一年了……",
      "對不起，2023 年那本相簿和日記是我親手割掉燒毀的，我怕你一想起來又會痛到消失。"
    ],
    lin_zhixia: [
      "你的咖啡依然不加糖……奇怪，我搬來隔壁明明沒多久，為什麼會記得三年前的事？",
      "如果那年 02:45 我沒藏起你的通行卡拖延那十分鐘，你是不是就不會停跳 18 分鐘……",
      "第 1 次輪迴我第一天就告訴了你，然後看著你過載不見……這次就算要騙你我也不能放手。"
    ]
  },

  originSinReconciliation: {
    xu_jiayan: {
      choiceLabel: "【原諒並肩】「嘉言，那晚 01:40 的上線單我也簽了名。一起把 `PATCH_47` 封死吧。」",
      playerText: "「嘉言，我已經在裏層看過你的愧疚——02:15 繞過 `PATCH_47` 的免責書不是你一個人的錯，上面還有我忽略警告的簽章。今天一起從根部終結它。」",
      reply: "「……{{playerName}}，你連 `PATCH_47` 跟那份外包免責書都看透了嗎。有你這句並肩，今晚就算燒掉我所有權限帳號，我也替你把 1209 網格切乾淨！」",
      clueTitle: "【原罪和解 3/6】許嘉言的徹底釋懷與 `PATCH_47` 權限移交",
      clueText: "點破並諒解許嘉言 02:15 繞過安全補丁 `PATCH_47` 的原罪後，他毫無保留地移交了零號反向腳本。"
    },
    reporter_song: {
      choiceLabel: "【原諒並肩】「清霧，02:30 被迫撤稿不是終點——天亮前，這篇《FILE-18》我們一起發出去。」",
      playerText: "「清霧，三年前凌晨兩點半《FILE-18》被逼撤稿的苦衷我都看見了。妳已經孤軍重建了三年，這次換我替妳守住全城鏡像的後方。」",
      reply: "「……（電話那端安靜了足足三秒）連我親手按下刪除鍵那五分鐘你都願意接住……謝謝你沒看輕那個曾屈服過的我。明天凌晨三點，整座城市都會讀到遲到三年的頭版。」",
      clueTitle: "【原罪和解 5/6】宋清霧與《FILE-18》終極共鳴",
      clueText: "諒解宋清霧 02:30 被迫撤稿的隱痛後，她將《FILE-18》與三年暗查檔案同步備份至全部離線節點。"
    },
    dr_gu: {
      choiceLabel: "【原諒並肩】「顧醫師，03:18 蓋下私章的壓力我都懂——今天親手替 00 號病歷與阿樂寫下結局吧。」",
      playerText: "「顧醫師，402 病房與 00 號病歷上那枚實習醫師私章，我早就看見了。三年愧疚該結束了，這一次我需要你站在急診線外替我們校準。」",
      reply: "「……你竟然連那枚實習私章都查出來了。謝謝你還願意叫我一聲顧醫師——作為醫生，我三年前欠你和阿樂一次真實紀錄；明天凌晨，我拿執照和全部數據陪你打破閉環。」",
      clueTitle: "【原罪和解 4/6】顧沉卸下 03:18 醫師愧疚枷鎖",
      clueText: "點破並寬恕顧沉當年迫於執照威脅蓋章封存 00 號病歷的原罪，他以完整生理共振數據全力支援同步陣營。"
    },
    zhou_yuan: {
      choiceLabel: "【原諒並肩】「予安，你 6 分鐘後還是匿名叫了救護車——明天去把 `GATE-09` 的鎖親手砸開吧。」",
      playerText: "「予安，03:05 北岸 `GATE-09` 燒焦硬碟的事，還有你嚇傻逃跑了 6 分鐘才敢匿名叫救護車，我全都知道了。但最後是你救了我一命——明天一起砸開那道門！」",
      reply: "「……靠，連那 6 分鐘你都查得一清二楚還肯叫我兄弟？行！當年是我親手扣上 `GATE-09` 的鎖、又把你丟在泥地裡——明晚 03:00 我帶液壓剪連門帶鎖一起砸開！」",
      clueTitle: "【原罪和解 6/6】周予安的生死託付與 `GATE-09` 破局",
      clueText: "接納周予安當年清場 `GATE-09` 與驚慌逃逸 6 分鐘後匿名叫救護車的過去，兩人徹底化解三年心魔並備妥物理斷電方案。"
    },
    sister_nian: {
      choiceLabel: "【原諒並肩】「傻丫頭，割掉 2023 相簿是怕哥哥痛得消失對吧？這次不會再痛、也不會不見了。」",
      playerText: "「阿念，我都知道——2022 跟 2024 之間那道美工刀割痕，是妳在 03:40 以後怕哥哥再流鼻血撕開裂縫，才親手割掉燒掉的，對不對？」",
      reply: "「……嗚、哥哥你是笨蛋嗎……連這種擅自抹掉過去的事你都能原諒我啊。剩下的時間戳都在枕頭底下——明天凌晨三點，我和知夏姐在兩邊一起牽著你！」",
      clueTitle: "【原罪和解 1/6】阿念卸下割毀相簿的守密恐懼",
      clueText: "溫柔接納阿念因恐懼而親手割毀 2023 相簿的舉動，血緣定錨完成滿格共振。"
    },
    lin_zhixia: {
      choiceLabel: "【原諒並肩】「知夏，謝謝妳獨自扛著『第 1 次輪迴』與 02:45 的內疚——這一次我們一起走到 03:01。」",
      playerText: "「知夏，我知道妳不是剛搬來的新鄰居。02:45 藏通行卡也好、第 1 次輪迴親眼看我過載消失也好，妳一個人撐得夠久了，不用再瞞著我了。」",
      reply: "「……你全都想起來了啊。（螢幕對端像是終於鬆開了緊繃好幾個輪迴的肩膀）好，我再也不把你藏在謊言裡了。明天凌晨三點，這一次我們光明正大一起走過 03:01 的太陽下。」",
      clueTitle: "【原罪和解 2/6】林知夏走出第 1 次輪迴創傷的完整定錨",
      clueText: "化解林知夏 02:45 藏通行卡與目睹第 1 次輪迴過載消失的創傷，兩人達成無保留的現世雙向定錨。"
    }
  },

  /* ========================================================================
     相簿實戰化與多周目聯動系統（EXIF 雙重解讀、限次轉傳、原罪分流、物證破局）
     ======================================================================== */
  photoIntelSystem: {
    identityExifProfiles: {
      future_self: {
        device: "與本機完全相同 [IMEI / 硬體指紋衝突]",
        timeNote: "寫入時鐘比本機快 72h+，標記為本機離線快取",
        coordNote: "/local/0300_buffer（無外部基站中轉紀錄）",
        memoSummary: "異常相片 EXIF 顯示裝置序號與本機 IMEI 完全衝突且無外部中轉（可能是本機未來快取，也可能是同號鏡像終端）。"
      },
      imposter: {
        device: "與本機完全相同 [IMEI 衝突 // 虛擬鏡像分區]",
        timeNote: "建立時間早於快取覆寫 0.4 秒（靜默注入寫入特徵）",
        coordNote: "{{city}}市區住宅網段殘碼（距離本機 < 50m）",
        memoSummary: "異常相片 EXIF 出現本機 IMEI 衝突與近距離住宅網段靜默覆寫特徵（可能是本機殘影，也可能是近場仿冒注入）。"
      },
      alt_lover: {
        device: "舊型號手持終端（系統韌體停留在 2023 年冬）",
        timeNote: "原始寫入：2023/12/09 03:04（未同步近三年校時）",
        coordNote: "{{city}}舊城區街口殘碼（該地標於 2024 年已拆除改建）",
        memoSummary: "異常相片 EXIF 顯示原始寫入停在 2023/12/09 03:04 且含舊城區已拆地標（指向三年前舊檔或滯留 2023 的設備）。"
      },
      guilty_insider: {
        device: "北區內網封存掃描終端（2023/12 舊版韌體）",
        timeNote: "原始寫入：2023/12/09 03:04（經離線媒體匯出後二次轉存）",
        coordNote: "聖安醫院西翼／北岸舊基站覆蓋區殘碼",
        memoSummary: "異常相片 EXIF 含 2023/12/09 03:04 原始寫入與聖安醫院西翼／北岸基站殘碼（可能出自當年醫療現場當事人，或封存內網外流檔）。"
      },
      desperate_shifter: {
        device: "老舊行動裝置（紀錄電量 4% // 低溫降頻異常）",
        timeNote: "寫入時間：03:00:09（弱訊號經三次重傳才完成落盤）",
        coordNote: "聖安醫院西翼／北岸防波堤訊號重疊區",
        memoSummary: "異常相片 EXIF 顯示低電量舊機於聖安醫院西翼／北岸防波堤重疊區多次重傳（可能為該區當事人或三年前遺留終端）。"
      },
      origin_00: {
        device: "PROJECT_0300 // NODE_00（2023/12/09 03:00 鎖定）",
        timeNote: "原始時間戳：2023/12/09 03:00:00（18 分鐘緩衝計時凍結）",
        coordNote: "北岸 GATE-09 × 聖安醫院 402 號室物理交叉點",
        memoSummary: "異常相片 EXIF 標記零號節點緩衝凍結戳與北岸 GATE-09 × 402 室座標。"
      }
    },

    arcExifHints: {
      arc_bistro: "關聯緩存：預約時段索引偏差 +30m（本機寫入與外端紀錄不一致）",
      arc_archive: "關聯緩存：門禁日誌區塊具預先覆寫戳記 [HASH_MODIFIED]",
      arc_ferry: "關聯緩存：氣象封包風速參數與海事感測器實測值偏差",
      arc_party: "關聯緩存：群組圖像流具二次壓縮與中繼重存標頭",
      arc_midnight_parcel: "關聯緩存：簽收時間戳早於投遞紀錄（時間軸倒置異常）",
      arc_bank_freeze: "關聯緩存：入帳觸發節點校驗碼與官方銀行網關不符",
      arc_blackout_2h: "關聯緩存：停電通報標頭源自非官方離線緩存分區",
      arc_group_hunt: "關聯緩存：匿名截圖具裁切重存痕跡，原始發文時區欄位已被清除"
    },

    sceneExifMeta: {
      wedding_vanish: {
        captureTime: "2029/11/04 19:12（索引異常）",
        deviceBase: "未註冊鏡像快取",
        noteBase: "{{city}}室內宴會背景，黑噪點邊界帶二次寫入壓痕。",
        useIdentityProfile: true
      },
      midnight_crash: {
        captureTime: "2026/12/09 23:42（預置緩存）",
        deviceBase: "未註冊鏡像快取",
        noteBase: "{{city}}{{stationName}}月台畫面，曝光參數與現場低照燈號不符。",
        useIdentityProfile: true
      },
      identity_erasure: {
        captureTime: "2026/12/09 08:15（快取倒寫）",
        deviceBase: "本機分區副本",
        noteBase: "證件掃描邊界殘留 COPY_02 標籤，檔案結構非相機直出。",
        useIdentityProfile: true
      },
      sleeping_profile: {
        captureTime: "今天 02:58:14",
        deviceBase: "本機前／後鏡頭殘留暫存",
        noteBase: "ISO 6400 微光近拍，感測器距離估算 < 0.6m，無快門音效紀錄。",
        useIdentityProfile: true
      },
      death_cert: {
        captureTime: "2023/12/09 03:18（聖安醫院急診封存草稿）",
        deviceBase: "聖安醫院急診室內部掃描件 // 作廢／封存",
        noteBase: "開出一半即蓋印「作廢／封存」之臨床死亡證明草稿，關鍵死因與經手簽章遭塗黑。",
        useIdentityProfile: false
      },
      hospital_corridor: {
        captureTime: "2023/12/09 03:00（舊檔重寫）",
        deviceBase: "舊院區內部巡檢緩存",
        noteBase: "聖安醫院西翼／舊急診轉運道，冷白燈頻閃符合舊式鎮流器特徵。",
        useIdentityProfile: true
      },
      archive_1209: {
        captureTime: "2023/12/09 02:30–03:05（封存檔）",
        deviceBase: "北區舊檔掃描／翻拍副本",
        noteBase: "頁緣具保密核章壓痕，多段基站與姓名紀錄遭人工粗線劃除。",
        useIdentityProfile: true
      },
      elevator_dark: {
        captureTime: "2026/12/05 19:08:22",
        deviceBase: "本機相機（弱網無定位）",
        noteBase: "金屬門反光區塊出現輕微重影拖曳，疑似長時間曝光或信號疊影。",
        useIdentityProfile: true
      },
      pier_rain: {
        captureTime: "2026/12/05 18:45:09",
        deviceBase: "本機相機（雨霧極低照度）",
        noteBase: "畫面極暗、幾乎無可辨識路牌，GPS 因海風干擾僅寫入模糊區段。",
        useIdentityProfile: true
      },
      stalker_street: {
        captureTime: "2026/12/07 22:14:37",
        deviceBase: "遠距長焦／隱蔽終端殘影",
        noteBase: "拍攝點位距主體約 12–15 公尺，街對面暗角反光具人工對焦紀錄。",
        useIdentityProfile: true
      },
      childhood_photo: {
        captureTime: "舊相簿翻拍（日期未寫入）",
        deviceBase: "家庭用手機翻拍（正常）",
        noteBase: "相簿紙頁本身乾燥平整，唯獨 2022 與 2024 年夾頁間留有一道整齊的美工刀割痕。",
        useIdentityProfile: false
      },
      normal_coffee: {
        captureTime: "12/01 16:40:11",
        deviceBase: "本機主鏡頭（正常直出）",
        noteBase: "{{city}}巷口咖啡店室內定位正常，無異常快取或二次寫入痕跡。",
        useIdentityProfile: false
      }
    },

    specialistRules: {
      xu_jiayan: {
        scenes: ["identity_erasure", "wedding_vanish", "midnight_crash", "elevator_dark"],
        repliesByScene: {
          identity_erasure: "「等一下……這張證件圖的寫入標頭根本不是相機直出。你看我拉出來的紀錄，封包是直接從系統底層快取硬寫進去的——跟你說的不一樣，這不是修圖軟體弄得出來的。先別刪，我幫你留份校驗紀錄。」",
          elevator_dark: "「停電那五分鐘我明明只看到我們兩個……但這張反光角落的像素噪點不是拖影，更像是另一層低解析資料硬疊上來。你別一個人亂跑，需要對證據的時候直接拿這張跟我說。」",
          death_cert: "「……你從哪拿到這種掃描件的？紅字那層的編碼跟照片底圖根本不在同一個時間寫入，這不是惡作劇網頁生成的。先收好別隨便亂傳給別人，免得把大家都嚇壞。」",
          default: "「我把你傳來的檔案丟進暫存器看了一眼——這張圖沒有正常的外部通訊轉發痕跡，是直接繞過前台寫進快取的。雖然我現在也說不準發訊人是誰，但至少能確定你沒出現幻覺。」"
        },
        clueTitle: "許嘉言核對物證：非相機直出之底層寫入",
        clueText: "你將異常相片交給許嘉言核對，他確認檔案具繞過前台硬寫入快取的特徵，證實你並非產生幻覺（Day 6 攤牌門檻降至 65 且免低信任反噬）。"
      },
      reporter_song: {
        scenes: ["archive_1209", "stalker_street", "pier_rain", "wedding_vanish", "midnight_crash"],
        repliesByScene: {
          archive_1209: "「……（訊息停了快一分鐘）這張卷宗右下角的保密章樣式，跟我三年前在北區報社看過的一模一樣。我當年凌晨兩點半……沒事，我是說這類檔案後來全部被撤掉了，你手上能留著副本非常關鍵。」",
          stalker_street: "「這種遠距壓縮畫質和對角遮蔽角度，完全是專門跟拍用的手法。我已經順手把街口時間線對進草稿備份了，你這兩天出門盡量走大路，要掀底的時候算我一份。」",
          pier_rain: "「這麼暗的一張照片……等等，右邊防波堤那截鐵欄杆的缺口，我好像在 2023 年那份被抽掉的新聞附圖裡見過。你先留好原檔，這條線值得深挖。」",
          default: "「我比對了一下背景細節和這幾年幾起沒公開的舊案——這畫面不是網路隨便找的舊聞拼貼。好，你既然真拿出了東西，我會把它當成正式新聞線索來看。」"
        },
        clueTitle: "宋清霧核對物證：吻合 2023 被撤舊檔線索",
        clueText: "你將異常相片交給宋清霧比對，她確認畫面細節與三年前遭封存的舊案吻合（Day 6 攤牌門檻降至 65 且免低信任反噬）。"
      },
      dr_gu: {
        scenes: ["hospital_corridor"],
        repliesByScene: {
          hospital_corridor: "「……這是聖安醫院西翼以前那條舊轉運走廊。現在那塊門牌早就換過樣式了，燈管也不長這樣。你怎麼會有三年前冬天的夜班視角？……總之別把這張到處轉傳，有問題先拿來給我看。」",
          death_cert: "「這份掃描件的表格欄位的確是本院舊格式，但簽核日期竟寫著未來——這不可能經過正規醫務流程。先保持冷靜，至少我知道你不是憑空編造焦慮。保存好原檔，需要的時候我可以替你對照紀錄。」",
          default: "「我確認過畫面裡的醫療環境細節，不像隨手偽造。你先深呼吸別急，這張圖至少能證明你遇上的不是單純睡眠不足。」"
        },
        clueTitle: "顧沉核對物證：確認聖安舊格式與異常日期",
        clueText: "你將異常相片交給顧沉核對，他認出畫面屬於三年前舊院區與舊表格格式（Day 6 攤牌門檻降至 65 且免低信任反噬）。"
      },
      zhou_yuan: {
        scenes: ["sleeping_profile", "stalker_street"],
        repliesByScene: {
          sleeping_profile: "「靠！！這什麼鬼東西？！鏡頭離你床沿這麼近你竟然還在睡？先別管是不是什麼靈異啦，你現在馬上起來把門鎖、反鎖扣跟陽台窗戶全部檢查一遍！我今晚晚點繞去你樓下看一圈，誰敢摸進來我跟誰沒完！」",
          stalker_street: "「等等，這角度不就是你家路口那間便利店對面嗎？！操，真的有人躲在暗處偷拍你喔！你今晚別一個人走小巷了，出門跟我說一聲，我直接開車順路盯著周圍！」",
          default: "「臥槽你別嚇我啊，這畫面看得我背脊發涼！先鎖好門別一個人亂晃，有狀況立刻打給我，我馬上趕過去。」"
        },
        trapRelief: 1,
        clueTitle: "周予安確認警戒：揭露實體跟蹤風險",
        clueText: "周予安看到偷拍畫面後立刻緊張確認門鎖與周邊安全，提早揭露現實跟蹤風險（trapDepth -1；Day 6 攤牌門檻降至 65 且免低信任反噬）。"
      }
    },

    sinPhotoReactions: {
      pier_rain__zhou_yuan: {
        npcId: "zhou_yuan",
        run1Reply: "「靠，你半夜傳這麼黑一張雨夜照幹嘛……等等，舊北岸碼頭那道防波堤拆了好久、圍籬也沒修，你可千萬別半夜跑去那裡吹風啊，超危險的。」",
        ngProbeLabel: "「這張照片暗到什麼地標都看不清——予安，你為什麼一眼就認出是北岸 GATE-09？」",
        ngProbePlayerText: "「予安，你再看清楚一點。這張照片暗到連路牌和名字都沒有，你為什麼一眼就知道那是舊北岸碼頭防波堤——甚至連圍籬壞了都記得？」",
        ngProbeReply: "「……（訊息顯示正在輸入中停了十幾秒）……操。{{playerName}}，你別問了行不行。2023 年 12 月 9 日凌晨三點過五分，大雨就是那樣砸在臉上的——那扇鐵閘上的編號就是 GATE-09。我欠債收了黑錢去丟那顆燒焦的硬碟，回頭看見泥地裡渾身濕透的你，嚇得逃跑了整整六分鐘才敢躲在路燈後匿名叫救護車……這三年我天天都在償這條命，你現在想揍我就來吧。」",
        clueId: "clue_sin_zhou_pier",
        clueTitle: "【原罪拼圖】周予安脫口認出黑暗中的北岸 GATE-09",
        clueText: "面對幾乎無地標的極暗雨夜照，周予安承認自己 2023/12/09 03:05 曾到北岸 GATE-09 丟棄燒焦硬碟，並因驚慌延誤 6 分鐘才匿名叫救護車。"
      },
      archive_1209__reporter_song: {
        npcId: "reporter_song",
        run1Reply: "「……（訊息停了快一分鐘）這張卷宗右下角的保密章樣式，跟我三年前在北區報社看過的一模一樣。當年凌晨兩點半……沒事，總之這份檔案後來全被撤掉了，你留著副本非常關鍵。」",
        ngProbeLabel: "「宋記者，你剛才說『當年凌晨兩點半』——那晚你是不是本來要發 FILE-18 頭版？」",
        ngProbePlayerText: "「你不用糊弄過去了。剛才你停了一分鐘、還差點說漏『當年凌晨兩點半』——2023/12/09 02:30，FILE-18 已經排好頭版了，最後是你自己按下撤稿刪除鍵的，對吧？」",
        ngProbeReply: "「……原來你早就查到 02:30 和 FILE-18 了。沒錯，當年裡面的人冒死把料交到我桌上，排版都好了——結果最後五分鐘一通電話打進總編室，說我再碰北區神經網格這條線，就連我家人一起封殺。是我自己發抖按下了刪除鍵……這三年我到處翻舊帳，說穿了只是想補償當晚那五分鐘的懦弱。」",
        clueId: "clue_sin_song_archive",
        clueTitle: "【原罪拼圖】宋清霧坦承 02:30 親手撤下 FILE-18",
        clueText: "借著 1209 封存卷宗照片逼問下，宋清霧承認 2023/12/09 02:30 屈服於威脅，親手刪除了已經排好頭版的 FILE-18 爆料稿。"
      },
      hospital_corridor__dr_gu: {
        npcId: "dr_gu",
        run1Reply: "「……這是聖安醫院西翼以前那條舊轉運走廊。現在那塊門牌早就換過樣式了，燈管也不長這樣。你怎麼會有三年前冬天的夜班視角？……總之別到處轉傳，有問題先給我看。」",
        ngProbeLabel: "「顧醫生，你記得那麼清楚，是因為 03:18 你在急診室見過停跳 18 分鐘的我嗎？」",
        ngProbePlayerText: "「這張走廊圖沒寫醫院年份。你能一眼認出是三年前冬天的夜班，是因為 2023/12/09 03:18，你在那條走廊的封存病歷上蓋過實習醫師私章——還看到我跟 402 病房同時共振，對嗎？」",
        ngProbeReply: "「……你連 03:18 和 402 病房都知道了嗎。那晚我只是個還沒拿正式執照的實習醫師，親眼盯著心電圖拉成直線整整十八分鐘——結果你重新睜開眼的時候，螢幕上同步共振的竟然是兒科 402 號房病童的腦波。院方拿我的醫師執照要脅我封口，我在那份檔案上蓋下了私章……這三年每次看你失眠頭痛，我其實都在等有一天被你問倒。」",
        clueId: "clue_sin_gu_hospital",
        clueTitle: "【原罪拼圖】顧沉坦承 03:18 蓋章封存 402 號病歷",
        clueText: "面對舊急診走廊照的追問，顧沉承認當年 03:18 見證主角停跳 18 分鐘並與兒科 402 室共振，受執照威脅蓋下實習醫師私章封存病歷。"
      },
      childhood_photo__sister_nian: {
        npcId: "sister_nian",
        run1Reply: "「哥怎麼突然翻出這張舊合照呀～哈哈，中間少了一頁可能是以前梅雨季受潮粘住了才撕掉的吧？別盯著相簿看太久了，早點休息喔。」",
        ngProbeLabel: "「阿念，前後兩頁明明乾爽無發霉——那道美工刀割痕是妳割走 2023 年的嗎？」",
        ngProbePlayerText: "「別再騙我說是梅雨季受潮了，阿念。2022 和 2024 紙頁乾乾淨淨，中間那道整齊的美工刀割痕根本是妳親手割的——2023 年 12 月 9 日之後，妳把整年的相片都燒掉了，對吧？」",
        ngProbeReply: "「……哥，你不要再問了啦（打字慢了很久，像是在擦眼淚）……你知不知道以前每次翻到 2023 年的東西，你都會突然流鼻血、頭痛到縮在地上發抖，窗邊連手機畫面都跟著裂開……我那時候嚇壞了，以為只要把那一年從家裡全部撕掉、燒掉，哥哥就不會再痛到消失了……我不是故意要瞞你的，我真的只是好怕失去你。」",
        clueId: "clue_sin_nian_album",
        clueTitle: "【原罪拼圖】阿念承認 03:40 後親手割毀 2023 相簿",
        clueText: "借著相簿美工刀割痕逼問，阿念含淚承認自己為了不讓哥哥觸碰舊物劇痛流鼻血並引發裂縫，在 2023/12/09 後親手割掉並燒毀了整年的家庭紀錄。"
      },
      identity_erasure__xu_jiayan: {
        npcId: "xu_jiayan",
        run1Reply: "「這張證件圖的寫入結構不是相機直出，倒有點像以前 2023 年底棄用的三層靜默跳板快取……咳，我是說舊式異常寫入方式。先別刪，我幫你留份核對紀錄。」",
        ngProbeLabel: "「前輩，沒細看日誌你就說出三層靜默跳板——PATCH_47 的免責書是你簽的嗎？」",
        ngProbePlayerText: "「你剛才連底層封包都還沒開，怎麼就直接說出『2023 年底棄用的三層靜默跳板』？02:15 繞過安全補丁 PATCH_47 的那份外包免責書，是你簽的，對吧？」",
        ngProbeReply: "「……（足足沉默了二十秒）你到底翻到了多少東西。沒錯，2023 年我急著湊那筆高薪外包費，明知三層靜默跳板的風險評估還沒走完，還是在 02:15 簽了免責書強行繞過 `PATCH_47`。後來整個北區失控，我以為自己這輩子只能躲在技術部裡假裝什麼都沒發生……對不起。」",
        clueId: "clue_sin_xu_patch",
        clueTitle: "【原罪拼圖】許嘉言坦承 02:15 繞過補丁 PATCH_47",
        clueText: "許嘉言被拆穿對 2023 三層靜默跳板的本能熟悉，承認當年為急用高薪外包費在 02:15 簽免責書強行繞過安全補丁 PATCH_47。"
      },
      elevator_dark__xu_jiayan: {
        npcId: "xu_jiayan",
        run1Reply: "「停電那五分鐘我明明只看到我們兩個……而且這種五樓斷訊後的緩存壓縮格式，跟 2023 年底停用的三層靜默跳板很像。總之你別一個人亂跑，需要證據直接拿這張跟我說。」",
        ngProbeLabel: "「前輩，那套三層靜默跳板跟 PATCH_47 當年到底是誰簽的免責書？」",
        ngProbePlayerText: "「這張電梯圖你連日誌都沒拉完，就反射性說出『三層靜默跳板』。2023/12/09 02:15 強行繞過 PATCH_47 的那份免責書，上面寫著你的名字吧？」",
        ngProbeReply: "「……操，連這你都問到了嗎。是，當晚 02:15 是我為了外包尾款簽了免責書繞過 `PATCH_47`。本來以為只是測試環境誤差，沒想到真的扯進了整座城市的 03:00。你要揭發我隨時可以，但在那之前我想先把這筆債還清。」",
        clueId: "clue_sin_xu_patch",
        clueTitle: "【原罪拼圖】許嘉言坦承 02:15 繞過補丁 PATCH_47",
        clueText: "許嘉言被拆穿對 2023 三層靜默跳板的本能熟悉，承認當年為急用高薪外包費在 02:15 簽免責書強行繞過安全補丁 PATCH_47。"
      },
      childhood_photo__lin_zhixia: {
        npcId: "lin_zhixia",
        run1Reply: "「哇，你小時候笑起來跟現在還真像……啊，看到這張害我突然想起，你以前冬天早起加班最喜歡喝那家巷口早就倒掉的手沖無糖黑咖啡。欸？我怎麼會知道那家店……大概是聽附近住戶提過吧。」",
        ngProbeLabel: "「知夏，你根本不是剛搬來的新鄰居——02:45 藏起機房通行卡的人是妳吧？」",
        ngProbePlayerText: "「那家咖啡店三年前就倒閉了，你卻脫口說出我當時的習慣。林知夏，你根本不是剛搬來的鄰居——2023/12/09 02:45 怕我送死而藏起通行卡拖延十分鐘的人，是妳對嗎？」",
        ngProbeReply: "「……（訊息等了好久才慢慢跳出來）你連那家店倒了多久都開始核對了啊……好，我不裝了。我當年是北區外圍調度員。02:45 我怕你衝進機房再也回不來，偷偷藏起了你的通行卡十分鐘——結果害一切徹底錯過拉閘。更可怕的是，在一個你早已忘記的『第 1 次輪迴』裡，我第一天就受不了內疚告訴了你全部真相，然後親眼看著你大腦過載消失在我面前……從那之後我搬到你隔壁，寧可被你當成騙子，也不敢再讓你早一秒想起來。」",
        clueId: "clue_sin_lin_card",
        clueTitle: "【原罪拼圖】林知夏坦承 02:45 藏卡與第 1 次輪迴",
        clueText: "林知夏承認自己實為三年前北區外圍調度員，02:45 藏起主角通行卡拖延 10 分鐘，且在遺忘的第 1 次輪迴親眼目睹主角坦白後過載消失。"
      },
      archive_1209__lin_zhixia: {
        npcId: "lin_zhixia",
        run1Reply: "「……這份卷宗裡劃黑線的位置，怎麼看得我胸口好悶。算了別熬夜盯著看了，我下樓幫你買杯你以前最常喝的那家無糖黑咖啡——啊，對不起，那家店三年前好像就收掉了。」",
        ngProbeLabel: "「知夏，你怎麼一直記得三年前的事？02:45 藏通行卡的人是不是妳？」",
        ngProbePlayerText: "「你只是剛搬來不久的鄰居，為什麼看到 1209 舊卷宗會胸口發悶、還脫口提起三年前倒掉的咖啡店？02:45 藏起通行卡拖住我的人，其實是妳吧？」",
        ngProbeReply: "「……對不起，我演不住了。當年我是北區外圍調度員，怕你衝進機房送命，02:45 故意藏起了你的通行卡十分鐘。可是我真正的噩夢是『第 1 次輪迴』——那次我 Day 1 就哭著全盤托出，卻親眼看著你在我面前過載消失……所以我才跟阿念一起把你關在普通的日常裡，只希望這一次你能平安活下去。」",
        clueId: "clue_sin_lin_card",
        clueTitle: "【原罪拼圖】林知夏坦承 02:45 藏卡與第 1 次輪迴",
        clueText: "林知夏承認自己實為三年前北區外圍調度員，02:45 藏起主角通行卡拖延 10 分鐘，且在遺忘的第 1 次輪迴親眼目睹主角坦白後過載消失。"
      }
    },

    wrongTargetReactions: {
      lin_zhixia: {
        lowTrust: "「……{{playerName}}，你突然傳這種讓人心底發毛的照片給我是什麼意思？最近你是不是壓力太大、甚至開始自己拿修圖軟體嚇自己了？我有點不太舒服，我們先各自冷靜一下吧。」",
        highTrust: "「這張照片看得我手都在抖……雖然我完全不懂怎麼查來源，但如果你真的害怕，別一個人憋在房間裡，隨時跟我說。」"
      },
      sister_nian: {
        lowTrust: "「哥！你突然傳這種嚇人的東西幹嘛啦……我半夜一個人在家真的會睡不著！最近你一直怪怪的，不要再開這種恐怖玩笑了好不好？」",
        highTrust: "「哥……這是哪裡來的啊，看得我好緊張。我幫不上什麼技術忙，但你一定要注意安全、早點回家喔。」"
      },
      zhou_yuan: {
        lowTrust: "「靠，你大白天傳這什麼陰森森的圖來整我喔？這不是什麼網上的恐怖合成梗嗎，最近你精神繃太緊了啦，早點睡行不行？」",
        highTrust: "「這張我也看不太懂門道，但感覺氣氛超詭異……總之別亂跑，要出門找人隨時叫我。」"
      },
      xu_jiayan: {
        lowTrust: "「抱歉，你傳這張無頭無尾的照片我也看不出你想表達什麼。如果是惡作劇或情緒發洩，我手邊還有案子要趕，先不陪你猜了。」",
        highTrust: "「這類畫面本身我沒法替你定性，但既然你覺得不對勁，建議還是先留著原檔並多注意最近聯絡紀錄。」"
      },
      dr_gu: {
        lowTrust: "「{{playerName}}，請冷靜評估一下你目前的狀態。你無緣無故把這類帶有強烈驚嚇暗示的圖像傳給我，卻又無法交代來源，我必須懷疑你是否出現了過度焦慮甚至妄想傾向。建議先停下來好好休息。」",
        highTrust: "「這張畫面超出我的專業範圍，沒辦法幫你查證真偽。不過你的狀態聽起來很緊繃，今晚記得好好睡一覺。」"
      },
      reporter_song: {
        lowTrust: "「你只丟一張連脈絡都說不清楚的怪圖過來，是想試探我、還是覺得隨便一張恐怖圖片就能當新聞？恕我直言，沒有背景核實我不會跟進這種東西。」",
        highTrust: "「這張不在我平常處理的舊檔脈絡裡，沒法替你下判斷。但先別刪，等有其他旁證再一起丟過來吧。」"
      }
    },

    unknownContactReplies: {
      future_self: "「……你竟然把它存下來了，還反過來拿來問我？我說過了，別在細節上浪費力氣，記住這張圖裡出現過的時間點，明天之後別走進那個陷阱裡。」",
      imposter: "「……有趣的發現。但區區一張快取殘影說明不了任何事，手機偶爾會把雜訊錯當成影像寫進緩衝區。與其盯著這些模糊像素猜忌，不如專心按我說的做。」",
      alt_lover: "「你終於開始留意那些留下來的影子了嗎……別怕，只要在 12 月 9 日之前切斷不需要的聯絡，這張照片裡的事情就永遠不會再發生在我們身上。」",
      guilty_insider: "「……比我預計的更快注意到了。我沒有打算藏著這些紀錄——如果我不借你的終端把這些殘影先推出來，等三天後系統覆寫，就連它存在過的痕跡都會被徹底抹平。」",
      desperate_shifter: "「……你問我為什麼你手機裡會有這個？我也不知道是哪一層緩衝溢位了……我只是、求你別再追問這些畫面從哪裡來了，先把明天撐過去好嗎？」",
      origin_00: "「你還是看見緩衝區溢出的殘影了。別急著追究哪一段先發生——把這張圖與 `GATE-09`、還有六個人各自刪掉的那幾分鐘拼在一起，答案就在你面前。」"
    },

    anomalyMismatchByScene: {
      wedding_vanish: "對了，你這張照片的背景怎麼像是白天拍的？我記得那場聚會明明約在昨晚暴雨的地下室啊……奇怪，大概是我這幾天睡糊塗看花眼了。",
      midnight_crash: "咦，這張月台圖不是西岸那條已經停運的舊公車站嗎？怎麼連站牌字體我都印象跟別人講的不一樣……算了別理我。",
      identity_erasure: "奇怪，你這張桌上那把鑰匙跟我昨天在舊家客廳看到的明明一模一樣，但顏色怎麼偏亮？大概是我腦袋混亂了吧。",
      sleeping_profile: "等等……你臥室的窗戶不是朝東邊馬路、外面有很大一棵樹嗎？這張怎麼完全沒有？我可能真的太累了。",
      death_cert: "不對啊，這份紙本上的日期我記得上週明明是十二月二號……算了，最近我的記憶老是對不上。",
      hospital_corridor: "咦，聖安醫院哪有這條走廊？我上次去明明記得整層都是木質裝潢的……奇怪，可能是我記錯樓層了。",
      archive_1209: "你確定這疊是舊檔案？我印象裡那批卷宗明明全都是藍色塑膠封皮、沒有半個紅章才對……我頭有點暈。",
      elevator_dark: "這不是我們公司一樓那個透明景觀電梯嗎？怎麼燈全關了？……唔，大概我最近真的睡眠不足。",
      pier_rain: "不對吧，那邊明明早就填海改成大廣場了，哪還有什麼海堤和雨霧？可能我記錯城市了。",
      stalker_street: "等等，便利店對面不是有一間整夜亮燈的藥局嗎？這張怎麼黑漆漆一片……算了，別想太多。",
      childhood_photo: "奇怪，這張陽台後面我怎麼記得以前是一整排紅色屋頂，不是高樓……大概我記錯了吧。"
    },

    tacticalBreakthroughConfig: {
      arcLabel: "【物證破局】出示經專家核實的異常相片物證，冷靜留證而不盲從或硬撞（限用 1 次）",
      arcPlayerText: "「等等，我剛請人核實過異常相片的底層時間戳與快取關聯——這次的情況有明顯人為誘導與時間偏移痕跡。我不打算照單全收，也不會冒險衝過去硬碰硬；先留在原處留存紀錄、從側線核實真偽！」",
      arcRescueNote: "你依據經專家核實的異常相片物證冷靜應對，成功看穿潛在風險，既沒有中計也沒有盲目踩雷（已消耗本局唯一一次破局機會）。",
      arcHostReply: "「……等等，你竟然已經找人核實過快取痕跡了？好吧，那我也就不硬催你動手了。先各自保持距離留存紀錄，反而比衝過去安全得多。」",
      arcSecReply: "「你這一步很穩。保留核實過的原檔比急著表態有用得多，等晚點有進一步消息我再敲你。」",
      dirLabel: "【物證核實】憑經專家核實的異常相片物證暫緩執行指令（限用 1 次）",
      dirPlayerText: "「先等等。我剛請信任的對口夥伴核實過異常相片的寫入痕跡，裝置與時間戳跟你的說法有明顯矛盾。這次我不會直接照做、也不打算跟你硬吵——我先保留物證、暫緩執行。」",
      dirContactReply: "「……（訊號短暫出現半秒失真）你比想像中還冷靜，竟然還懂得先把檔案交給對口的人交叉核實。行，既然你手裡捏著實證不肯輕易上鉤，這一晚我也不強求你了。」",
      dirSummary: "你憑藉經專家核實的相片物證冷靜拆解了這道深夜指令陷阱，既未受誘導也未激化風險（穩定度 +4｜已消耗本局唯一一次破局機會）。",
      clueTitle: "物證破局：憑專家核實相片拆解深夜陷阱",
      clueText: "你將異常相片交給對口專家完成鑑定，憑實證化解一次高風險誘導／反話陷阱並保住當晚夜間行動配額（每局限用 1 次）。"
    }
  },

  /* ========================================================================
     Part 1：8 套主線 storyArc 與現場相片／Day 5 預告／Day 7 收束／T1 替死／結局落幕對齊
     ======================================================================== */
  arcIntegration: {
    arc_bistro: {
      displayTitle: "城南爵士餐酒館之約",
      eventPhotoScene: "stalker_street",
      eventPhotoCaption: "餐酒館街口外暗處的遠距街拍影像，已自動同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日傍晚，{{city}}城南爵士餐酒館一帶的氣體管線將出現致命閃燃。三年前的 1209 靜默正在把這場意外拉回桌面。",
      day7ClimaxText: "2026 年 12 月 9 日，手機螢幕泛出冷白微光，你腦中再度閃過城南爵士餐酒館外那道警戒線與刺鼻的瓦斯氣味——三年前 1209 的週期重疊已正式逼近終局臨界點。",
      t1StrangerNews: {
        headline: "【都會突發】城南巷弄餐酒館傍晚瓦斯漏氣閃燃，一名路過食客灼傷送醫",
        summary: "稍早{{districtSouth}}一間爵士餐酒館於晚餐時段前突然發生廚房管線漏氣意外，一名原定不在現場的陌生路人因避讓積水經過後門而遭輕微灼傷，送往聖安醫院治療後無大礙。",
        clueTitle: "T1 因果轉嫁：城南餐酒館陌生路人受傷",
        clueText: "進入 T1 後，原本指向城南爵士餐酒館之約的氣爆風險並未憑空消失，而是轉嫁給了一名經過後門的陌生路人。"
      },
      endingClosure: {
        survival: "幾天後，城南爵士餐酒館完成全面管線檢修並重新掛出暖黃燈牌，預約系統上再也沒有出現那個詭異的重疊時段。",
        tragic: "新聞捲動條在角落閃過城南餐酒館暫停營業與封鎖調查的簡訊，曾經差點失約的那一晚彷彿成了無人追問的餘燼。"
      }
    },
    arc_archive: {
      displayTitle: "舊廈電梯停電與檔案室",
      eventPhotoScene: "elevator_dark",
      eventPhotoCaption: "舊商廈突發停電時在五樓故障電梯拍下的畫面，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日入夜後，{{city}}舊商業大廈的八樓檔案室與舊電梯井將再次斷電封鎖。有人把不該留下的舊紀錄藏在裡面。",
      day7ClimaxText: "2026 年 12 月 9 日，應急燈管在記憶裡滋滋作響，舊商廈電梯鐵門緩緩反射出漆黑五樓的樓層數字——三年前 1209 的封存門禁正隨著 03:00 同步震動。",
      t1StrangerNews: {
        headline: "【都會快訊】舊商業大廈突發電路跳閘，一名外包人員受困電梯近兩小時",
        summary: "昨夜{{city}}舊商業大廈八樓配電盤異常跳閘，造成老舊客梯急停困於五樓井道內，一名陌生外包人員獲救時出現輕微缺氧驚嚇，所幸送醫後穩定。",
        clueTitle: "T1 因果轉嫁：舊商廈陌生外包受困電梯",
        clueText: "進入 T1 後，你避開了舊商廈停電與檔案室險情，但隔天新聞報導一名陌生外包人員在同一座電梯受困近兩小時。"
      },
      endingClosure: {
        survival: "舊商業大廈的八樓門禁與老舊電梯檢修報告全數結案，曾經在黑暗中閃爍的五樓數字再也沒有無故停擺。",
        tragic: "舊商業大廈八樓檔案室隨後貼上長期維修封條，那些一度差點被翻出的舊門禁紀錄從此沉進無人問津的黑暗裡。"
      }
    },
    arc_ferry: {
      displayTitle: "北岸雨夜碼頭",
      eventPhotoScene: "pier_rain",
      eventPhotoCaption: "暴雨籠罩的西岸／北岸舊碼頭防波堤照片，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日暴雨之夜，舊碼頭防波堤與渡輪側閘將有人獨自消失在濃霧中。三年前 1209 那晚的浪聲從未真正停過。",
      day7ClimaxText: "2026 年 12 月 9 日，聽筒邊彷彿又響起滂沱暴雨拍打防波堤鐵閘的冷響。北岸舊碼頭的潮水與三年前的 1209 靜默重合，逼迫你做出最後決斷。",
      t1StrangerNews: {
        headline: "【海事快訊】暴雨夜舊渡輪碼頭防波堤濕滑，一名獨行民眾不慎跌落幸獲救",
        summary: "受突發強降雨影響，西岸與北岸交界舊碼頭昨晚視線極差，一名陌生民眾冒雨前往防波堤拍照時滑倒落水，被巡邏人員及時拉起送醫觀察。",
        clueTitle: "T1 因果轉嫁：暴雨夜陌生民眾碼頭跌落",
        clueText: "進入 T1 避開渡輪過海合約後，隔天海事新聞通報一名陌生路人在同一處防波堤雨夜滑倒落水。"
      },
      endingClosure: {
        survival: "連日陰雨終於放晴，渡輪碼頭恢復正常班次；風裡不再帶著那晚防波堤鐵鏽與舊帳的寒意。",
        tragic: "渡輪停航警示一直掛在交通公告欄，北岸雨夜碼頭像一截永遠未被翻過的潮濕膠卷，靜靜停留在那個陰冷的夜晚。"
      }
    },
    arc_party: {
      displayTitle: "舊同學聚會風波",
      eventPhotoScene: "stalker_street",
      eventPhotoCaption: "聚會酒吧外街角暗處的偷拍影像，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日，一場看似平凡的舊同學聚會將引發集體失憶與惡意栽贓。小心那些突然出現在相簿裡、你根本不記得拍過的畫面。",
      day7ClimaxText: "2026 年 12 月 9 日，吵雜的舉杯聲與刺眼的閃光燈在腦海裡驟然靜音。舊同學聚會上那道失焦的視線，與三年前 1209 的記憶空白重疊成同一張網。",
      t1StrangerNews: {
        headline: "【社會短訊】中環樓上酒吧晚間爆發不明衝突，一名陌生酒客遭誤認圍堵受傷",
        summary: "稍早一間樓上酒吧聚會期間，因手機匿名照片誤傳引發賓客口角推擠，一名鄰桌陌生男子遭錯誤指認並被碎玻璃劃傷手掌，警方已介入調查。",
        clueTitle: "T1 因果轉嫁：酒吧陌生酒客替你承擔衝突",
        clueText: "進入 T1 缺席舊同學聚會後，隔天短訊出現一名鄰桌陌生酒客因匿名誤傳遭推擠受傷，厄運以相似形式轉嫁他人。"
      },
      endingClosure: {
        survival: "中環那間酒吧的監視器紀錄與群組流言全數歸於平靜，再沒有任何模糊匿名照片能撕開朋友之間的信任。",
        tragic: "同學群組裡關於那一晚的討論悄然沉底，眾人紛紛略過不提，只剩你獨自記得那杯差點傾覆的酒與發冷的手機螢幕。"
      }
    },
    arc_midnight_parcel: {
      displayTitle: "深夜無名包裹",
      eventPhotoScene: "stalker_street",
      eventPhotoCaption: "住宅樓下與巷口暗角殘留的監控截圖，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日清晨，如果你在家門口再次看見那只沒有寄件人的牛皮紙包裹——別打開，也別相信它裡面的簽收時間。",
      day7ClimaxText: "2026 年 12 月 9 日，門鎖外似乎又響起極輕的紙箱摩挲聲。那只沒有寄件人資訊的牛皮紙盒，正把三年前 1209 的陰影一寸寸抵到玄關門縫前。",
      t1StrangerNews: {
        headline: "【社區通報】市區公寓大樓發現無名遺留紙箱，一名住戶誤拆後驚嚇送醫",
        summary: "昨日某住宅大堂管理處接獲通報，一只貼著錯亂簽收日期的無名牛皮紙包裹遭誤放於他戶門前，陌生住戶拆開後因強烈驚嚇與不明粉末刺激送往醫院檢查。",
        clueTitle: "T1 因果轉嫁：無名包裹出現在陌生住戶門前",
        clueText: "進入 T1 後，原本放在你門口的無名包裹風險轉嫁至另一棟公寓的陌生住戶身上，社區通報中仍留著錯亂的簽收時間。"
      },
      endingClosure: {
        survival: "天亮後推開門，玄關外那只無名牛皮紙盒已徹底消失，大堂管理處的門禁與監視紀錄也再無半點異常。",
        tragic: "門外雖然空無一物，但你總覺得走廊感應燈熄滅的那一秒，地板上仍壓著一只沒有寄件人的牛皮紙箱輪廓。"
      }
    },
    arc_bank_freeze: {
      displayTitle: "N-1209 異常入帳",
      eventPhotoScene: "archive_1209",
      eventPhotoCaption: "與 N-1209 異常匯款編號對應的舊封存紀錄影本，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日前夕，備註著「N-1209」的幽靈資金將在清算節點抹平所有痕跡——連同收到它的人的社會身份一起凍結。",
      day7ClimaxText: "2026 年 12 月 9 日，網銀明細上那筆「N-1209」三萬元異常入帳彷彿化作倒數計時器。三年前被掩蓋的帳目與權限，正等待著 03:00 的最終清算。",
      t1StrangerNews: {
        headline: "【金融快訊】數名市民帳戶疑遭錯誤測試碼觸發風控凍結，一商戶資金鏈斷裂",
        summary: "昨夜本地銀行系統疑似遭遇短暫幽靈批次寫入，一名陌生小商戶帳戶無故出現異常入帳並觸發自動凍結，導致當日票據跳票與嚴重財損，銀行正內部清查。",
        clueTitle: "T1 因果轉嫁：陌生商戶帳戶遭異常批次凍結",
        clueText: "進入 T1 避開帳目風波後，隔天金融新聞通報一名陌生商戶因類似異常批次代碼遭到帳戶凍結。"
      },
      endingClosure: {
        survival: "打開銀行 App，那筆刺眼的 N-1209 異常入帳已被無聲抹平，陌生酒店預訂與信用卡風控警示也全數歸零恢復正常。",
        tragic: "帳戶通知頁面停留在待審核的冷白畫面，N-1209 這串代碼像一顆埋在帳本底下的暗刺，靜靜等待下一次清算。"
      }
    },
    arc_blackout_2h: {
      displayTitle: "失蹤的兩小時",
      eventPhotoScene: "hospital_corridor",
      eventPhotoCaption: "與空白兩小時訪客證對應的聖安醫院急診舊走廊照，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日，那些曾憑空遺失兩小時記憶的人，將重新站在聖安醫院舊急診走廊盡頭。別忽略你口袋裡那張不該出現的訪客證。",
      day7ClimaxText: "2026 年 12 月 9 日，消毒水氣味與日光燈低鳴在耳畔重疊——那段空白的 14:00 至 16:00 與聖安醫院急診走廊的殘影，正在 03:00 接成一條冰冷的直線。",
      t1StrangerNews: {
        headline: "【醫療與治安快訊】聖安醫院西翼外圍一名訪客突發短暫暈厥失憶，經留觀無礙",
        summary: "稍早一名陌生男子於聖安醫院舊急診側翼走廊被保全發現恍惚坐地，自稱對過去兩小時去向全無印象且口袋留有一張無名舊訪客證，目前正接受檢查。",
        clueTitle: "T1 因果轉嫁：陌生訪客於聖安醫院失憶兩小時",
        clueText: "進入 T1 後，隔天快訊報導一名陌生男子在聖安醫院舊側翼突發兩小時記憶空白，連情節都與你的處境如出一轍。"
      },
      endingClosure: {
        survival: "再核對行程與醫院查詢紀錄時，聖安醫院的訪客登記已恢復正常，那段一度令你心悸的空白兩小時再也沒有向外擴散。",
        tragic: "日曆裡仍留著那格刺眼的空白時段，彷彿你人生的一部分已永遠留在聖安醫院那條冷白的舊走廊深處。"
      }
    },
    arc_group_hunt: {
      displayTitle: "匿名群組 1209 獵巫",
      eventPhotoScene: "archive_1209",
      eventPhotoCaption: "與匿名群組獵巫截圖對應的 1209 舊卷宗對照影本，已同步進相簿。",
      day5AnonPost: "【匿名預告】12 月 9 日，匿名群組的裁切截圖將把無辜者推上輿論絞架。群裡最急著指認兇手的人，往往正是改動時間軸的人。",
      day7ClimaxText: "2026 年 12 月 9 日，手機螢幕上無數條匿名留言與獵巫截圖化作尖銳白噪音。1209 舊帳的真偽與眾人目光同時壓下，等待著最後一次清白或湮滅的裁決。",
      t1StrangerNews: {
        headline: "【網路社會快訊】本地匿名群組爆烏龍點名公審，一名無辜上班族遭肉搜停職",
        summary: "昨晚本地論壇流傳經裁切的群組截圖，一名與事件毫無瓜葛的陌生職員遭網友誤認並大規模肉搜騷擾，公司已暫停其職務並報警處理。",
        clueTitle: "T1 因果轉嫁：無辜上班族遭匿名獵巫肉搜",
        clueText: "進入 T1 避開公開輿論引爆後，隔天社會快訊報導一名陌生職員替你承受了匿名截圖肉搜與停職風暴。"
      },
      endingClosure: {
        survival: "那個瘋狂轉傳裁切截圖的匿名群組已遭系統徹底清空下架，原本喧囂的熱搜詞條也散作過眼雲煙。",
        tragic: "即便關掉了社群通知，螢幕暗下的一瞬間仍彷彿能看見無數匿名留言正冷冷地盯著你的名字不放。"
      }
    }
  },

  /* ========================================================================
     Part 2：三重加鎖禁斷底牌 death_cert.jpg（2023/12/09 03:18 聖安醫院作廢封存草稿）
     ======================================================================== */
  deathCertSystem: {
    title: "ER_DRAFT_20231209_0318.SCAN",
    dateStamp: "2023/12/09 03:18",
    redactedCaption: "聖安醫院急診室於 2023/12/09 03:18 開出一半的臨床死亡證明草稿，頁角斜蓋著「作廢／封存」紅印。姓名欄赫然印著「{{playerName}}」，但臨床死因欄與經手簽章處已被厚重墨塊覆蓋：[██████ 已塗黑封存]。",
    decodedCaption: "聖安醫院急診室於 2023/12/09 03:18 開出一半的臨床死亡證明草稿，頁角斜蓋「作廢／封存」。共振穿透了塗黑墨層——臨床備註浮現「心跳停頓 18 分鐘後異常復甦」，右下角赫然壓著一枚「實習醫師私章（顧）」。",
    t2FlickerNote: "⚠ T2 異常重影：文件日期正於 2023/12/09 ⇄ 2026/12/09 之間反覆閃爍，彷彿現實正試圖補完三年前未執行的死亡紀錄。",
    overloadNote: "【檔案已過載損毀】安全閥記憶防火牆觸發反噬，此檔案資料已徹底損毀，無法再次轉傳。",
    redactedDetailModal: "文件僅顯示你的姓名「{{playerName}}」、聖安醫院急診室抬頭、時間「2023/12/09 03:18」與「作廢／封存」紅印；臨床備註與簽章處仍為 [██████ 已塗黑封存]（需更高頻率共振或跨周目記憶方可穿透墨層）。",
    decodedDetailModal: "墨層下清晰浮現：\n・臨床備註：心跳停頓 18 分鐘後異常復甦\n・經手簽章：實習醫師私章（顧）\n・文件狀態：2023/12/09 03:18 作廢／封存",
    reactions: {
      dr_gu_run1: "「……（訊息等了很久才慢慢出現）這張紙的排版、急診編號和那枚『作廢／封存』章，確實是聖安醫院三年前用的內部草稿……我不敢相信這種東西竟然還留在外面，而且姓名欄印著你。\n\n別再把它轉給任何人了。雖然裡面的細節都被塗黑、我也還沒搞清楚它怎麼跑進你手機裡，但至少我能確定你這幾天遇到的絕不是單純焦慮。需要的時候，隨時來找我。」",
      dr_gu_decoded: "「……（停了整整半分鐘，彷彿終於放棄了維持三年的鎮定）……你連塗黑層底下的那兩行都看見了嗎。\n\n沒錯。右下角那枚『實習醫師私章（顧）』是我的。2023 年 12 月 9 日凌晨 03:18，我親眼看著心電圖拉成直線整整十八分鐘——結果你重新睜開眼的時候，隔壁兒科 402 號病房的腦波監測儀竟同時跟你產生共振。院方拿我的醫師執照要脅封口，我親手把這份草稿蓋上作廢封存……既然你連它都挖出來了，這筆帳我會陪你一起面對。」",
      unknown: {
        imposter: "「看來你已經碰到不該翻的舊帳了。別抓著三年前的廢紙不放，重點是 12 月 9 號凌晨你能不能活著走出這局。」",
        future_self: "「看來你已經碰到不該翻的舊帳了。別抓著三年前的廢紙不放，重點是 12 月 9 號凌晨你能不能活著走出這局。」",
        desperate_shifter: "「……（停頓三秒）那份文件當晚明明已經蓋印封存了。既然你連這張紙都翻出來了，就該明白那晚在醫院被壓下去的不只你一個。」",
        guilty_insider: "「……（停頓三秒）那份文件當晚明明已經蓋印封存了。既然你連這張紙都翻出來了，就該明白那晚在醫院被壓下去的不只你一個。」",
        alt_lover: "「……把它刪掉。我不想再看到那個日期，也不想再看到那間醫院的任何東西。」",
        origin_00: "「……你連 03:18 那張被我硬壓成作廢封存的草稿都翻出來了。那十八分鐘，我就是拿這張廢紙把你從死門關硬拖回來的。」"
      },
      sister_nian: "「哥……！你、你不要傳這種東西給我啦！！（打字斷斷續續）為什麼上面寫著你的名字跟死亡證明……而且還是三年前 12 月 9 號……求求你快點把它刪掉好不好，我好怕你又像以前一樣突然流鼻血、痛到說不出話……我真的快嚇死了！」",
      lin_zhixia: "「……（訊息停了很久）……怎麼又是十二月九號……」\n\n「……抱歉，我剛才看花眼了。{{playerName}}，把這種讓人心驚的舊紙刪掉好不好？我們別再翻三年前的事了，今晚早點休息。」",
      zhou_yuan: "「臥槽……這什麼鬼東西？！聖安醫院？你的名字？還寫著三年前？而且我剛想放大看就整個跳花屏損毀了……哥們你沒事吧？這絕對不是什麼惡作劇了，你千萬別一個人亂跑！」",
      xu_jiayan: "「等一下……你剛傳過來的檔案一落盤就出現劇烈校驗過載、整張底圖都在損毀。我只來得及掃到聖安醫院抬頭跟你的名字——這不是普通掃描檔，你先別再亂傳觸發反噬了。」",
      reporter_song: "「……（沉默十幾秒）檔案傳到一半就亂碼損毀了，但我瞥見抬頭是聖安醫院、日期停在 2023/12/09 03:18。這份被蓋了作廢印的草稿背後水太深，沒有額外旁證前千萬別再隨便外傳。」"
    }
  },

  /* ========================================================================
     Phase 1 商業級升級：相片熱點搜證座標、備忘錄加密檔案、03:00 倒帶解碼音檔
     ======================================================================== */
  photoHotspots: {
    identity_erasure: { x: 69, y: 44, radius: 15, label: "COPY_02 — 替換完成" },
    identity_erasure_mutated: {
      x: 78,
      y: 65,
      radius: 16,
      label: "手寫便條「別回家」",
      mutatedInspectClue: "便條紙背膠仍帶著新鮮指紋，筆畫轉折與你慣用簽名完全一致，卻沒有出現在昨天的相片裡。"
    },
    sleeping_profile: { x: 60, y: 35, radius: 16, label: "床頭陰影異常錄影紅點" },
    death_cert: { x: 57, y: 49, radius: 18, label: "臨床死因塗黑封存區" },
    hospital_corridor: { x: 51, y: 46, radius: 16, label: "走廊盡頭收治通道門牌" },
    archive_1209: { x: 58, y: 63, radius: 18, label: "1209 封存檔案塗黑欄" },
    elevator_dark: { x: 66, y: 52, radius: 17, label: "不鏽鋼門異常反光輪廓" },
    pier_rain: { x: 86, y: 40, radius: 16, label: "舊防波堤鐵牆警示牌" },
    stalker_street: { x: 48, y: 48, radius: 16, label: "暗處傘下跟蹤視角" },
    wedding_vanish: { x: 63, y: 44, radius: 16, label: "黑色噪點抹除區域" },
    midnight_crash: { x: 64, y: 52, radius: 16, label: "鐵軌旁背對鏡頭人影" },
    childhood_photo: { x: 26, y: 15, radius: 17, label: "相簿 2022–2024 整齊割痕" }
  },

  encryptedMemos: [
    {
      id: "memo_lock_er_0318",
      code: "0318",
      lockedTitle: "[鎖定] 2023/12/09 急診值班殘碼",
      unlockedTitle: "[已解鎖] 2023/12/09 急診值班殘碼",
      hint: "提示：4 位數時間碼（HHMM）。藏於聖安醫院舊值班紀錄或 1209 異常相片檔案詳情中。",
      unlockedText: "【聖安醫院急診值班殘片 // 03:18】\n「2023/12/09 03:00 送入無名重傷男子，心電監護拉成直線整整 18 分鐘。03:18 實習醫師正欲在臨床死亡證明草稿落印時，患者瞳孔驟縮並自行恢復竇性心律——同一秒，兒科 402 號房的腦波紀錄儀竟出現完全同步的波形尖峰。院方急電要求全數封存作廢。」"
    },
    {
      id: "memo_lock_balcony_1209",
      code: "1209",
      lockedTitle: "[鎖定] 舊家陽台秘密備份",
      unlockedTitle: "[已解鎖] 舊家陽台秘密備份",
      hint: "提示：4 位數日期碼（MMDD）。與系統、舊檔與手機裡反覆出現的核心日期一致。",
      unlockedText: "【草稿殘留 // 建立時間不詳】\n「如果哪天我又醒在十二月、什麼都想不起來——先別急著相信『你只是無辜捲入』這句話。那年冬天我有份簽過名，也有一件事是我自己沒攔住的。舊家陽台的東西阿念應該還替我藏著，但 2023 年那幾頁相簿……是我先讓她收起來的，因為我只要盯著那個日期超過十秒，耳邊就會重新響起 03:00 的電流聲。」"
    }
  ],

  terminalCorruptAudio: {
    fileName: "REC_1209_CORRUPT.WAV",
    targetMin: -0.6,
    targetMax: -0.4,
    holdMs: 1200,
    clueId: "clue_decoded_audio_1209",
    clueTitle: "解碼音檔：REC_1209_CORRUPT.WAV",
    lines: [
      "……（倒帶雜訊漸清，背景傳來雨夜電流低鳴與急促心電儀長音）",
      "「……別拉斷總閘！03:00 的塌縮已經壓進北區了……誰去把 402 房的監護切到備用線——」",
      "「……他的心跳停了！計時開始……把十二月九號這十八分鐘往後推三年，用這支終端當安全閥——千萬別讓醒來後的他一次記起全部，否則北區會當場崩塌……」",
      "（錄音在 03:18 處戛然而止，只剩一聲沉重的關門聲。）"
    ]
  },

  /* ========================================================================
     Phase 2 商業級升級：雙軌語音訊息（Voice Note）劇情資料
     ======================================================================== */
  voiceNotes: {
    nian_night: {
      id: "voice_nian_01",
      audioFile: "audio/voice_nian_01.mp3",
      fallbackProfile: "nian_whisper",
      durationSec: 6,
      durationLabel: "0:06",
      ambientHint: "背景：壓低嗓音與靜止的樓道微響",
      transcript: "……哥，你還沒睡吧？剛才我好像聽見舊家樓梯間有人慢慢走上來，停在門外沒按電鈴……可我從貓眼看出去走廊燈是暗的，什麼都沒有。我不知道是不是自己太敏感，你這兩天晚上千萬別一個人出門，好不好？"
    },
    unknown_knock: {
      id: "voice_door_knock",
      audioFile: "audio/voice_door_knock.mp3",
      fallbackProfile: "door_knock",
      durationSec: 5,
      durationLabel: "0:05",
      ambientHint: "背景：低頻靜默底噪 → 尾段門鎖轉動與輕叩門聲",
      transcript: "（前 3.5 秒僅有極微弱的低頻電流與近距離靜默雜音——第 4 秒尾段突然傳來一聲金屬門鎖轉動與兩下極輕微的指節叩門聲，彷彿就貼在你房門外。）",
      clueId: "clue_voice_door_knock",
      clueTitle: "03:00 空白語音尾段異常",
      clueText: "Day 4 凌晨未知聯絡人傳來一段 5 秒空白雜音語音，尾段錄到極清晰的門鎖轉動與輕叩門聲。"
    },
    gu_hospital: {
      id: "voice_gu_hospital",
      audioFile: "audio/voice_gu_hospital.mp3",
      fallbackProfile: "hospital_ecg",
      durationSec: 7,
      durationLabel: "0:07",
      ambientHint: "背景：聖安醫院急診走廊低鳴與規律心電監護儀聲",
      transcript: "（背景隱約傳來規律的心電監護儀「嗶——嗶——」聲與推床滾輪聲）……剛下夜班，抽空給你留句話。這兩天急診系統的舊日期索引跳了兩次錯碼，如果你手上有任何寫著三年前日期的奇怪紀錄，別一個人硬扛，天黑前拿來聖安醫院給我看一眼。"
    }
  },

  /* ========================================================================
     Phase 3 商業級升級：多語系框架（zh-TW / zh-HK / en）＋ Day 1 完整對白譯本
     ======================================================================== */
  i18n: {
    "ui": {
      "zh-TW": {
        "common.backToHub": "返回大廳",
        "common.backToHubFull": "返回遊戲大廳",
        "common.desktop": "桌面",
        "common.back": "返回",
        "common.cancel": "取消",
        "common.close": "關閉",
        "common.confirm": "確定",
        "common.now": "現在",
        "common.unknown": "未知",
        "init.title": "凌晨三點的手機",
        "init.tagline": "有些消息，不該被收到。",
        "init.language": "語言 / Language",
        "init.name": "姓名",
        "init.namePlaceholder": "輸入你的名字（例如：林澄）",
        "init.gender": "性別",
        "init.genderMale": "男性",
        "init.city": "居住城市",
        "init.job": "職業",
        "init.relationship": "初始感情狀態",
        "init.viewMode": "觀察模式",
        "init.viewCinema": "電影模式 ＋ 懸疑保護（推薦）",
        "init.viewFirstPerson": "第一人稱模式（純主觀視角）",
        "init.revelationMode": "二周目裏視角（暴露模式）",
        "init.revOff": "關閉（標準周目對話）",
        "init.revOn": "開啟（顯示聯絡人打出來又刪掉的 1209 真意）",
        "init.randomBg": "隨機生成背景",
        "init.startBtn": "開始連線",
        "init.continueBtn": "繼續上次時間線存檔",
        "init.cloudBtn": "雲端存檔編號同步",
        "init.footnote": "建議佩戴耳機於低光環境遊玩。本遊戲不包含低廉突發驚嚇，所有異常皆發生於細節之中。",
        "intro.title": "建議佩戴耳機、調暗燈光",
        "intro.sub": "本體驗包含低頻環境聲與細節異常，無突發驚嚇",
        "intro.enterBtn": "輕觸螢幕開啟連線",
        "lock.unlockBtn": "點擊解鎖手機",
        "lock.easterEgg": "「你現實裡也還沒睡啊。」",
        "home.dayPhaseNight": "凌晨 03:00",
        "home.dayPhaseFrozen": "凌晨 03:00（時間凍結）",
        "home.dayPhaseDay": "白天日常",
        "home.countdownEnded": "時間線已收束",
        "home.countdownFrozen": "時間已凍結於 03:00",
        "home.countdownActive": "異常連線進行中",
        "home.countdownCalc": "距離下次 03:00 計算中",
        "home.countdownNext": "距離下次 03:00 尚餘 {{hrs}} 小時 {{mins}} 分鐘",
        "home.advanceDefault": "進入下一時段",
        "home.advanceBtnDay1Night": "天亮：進入 Day 1 白天",
        "home.advanceBtnDay1Day": "結束今天，進入 Day 2",
        "home.advanceBtnDay": "結束今天，進入深夜 02:59",
        "home.advanceBtnNightNext": "進入 Day {{nextDay}} 清晨",
        "home.advanceBtnDay6Night": "迎接 Day 7 終局",
        "home.advanceBtnContinue": "繼續",
        "home.revelationHint": "你現在能看見聊天室裡，他們「打出來又刪掉」的那半句話。",
        "home.pendingQuotaBanner": "尚未完成今晚行動：點擊返回選擇",
        "home.pendingQuotaCta": "返回選擇 ›",
        "home.pendingQuotaBannerDusk": "尚未完成 Day 5 黃昏深談，請先做出選擇",
        "home.pendingQuotaBannerNight": "尚未完成 Day {{day}} 今晚行動配額，請先做出選擇",
        "home.pendingQuotaBtn": "返回選擇行動",
        "home.advanceFallback": "已完成當前階段調查",
        "home.modeCinema": "電影模式",
        "home.modeFirstPerson": "第一人稱",
        "apps.messages": "訊息",
        "apps.gallery": "相簿",
        "apps.feed": "動態與新聞",
        "apps.finance": "銀行與日曆",
        "apps.notes": "備忘錄",
        "msg.pinnedSection": "置頂異常訊號",
        "msg.normalSection": "日常聯絡人",
        "msg.unreadCount": "{{n}} 則未讀",
        "msg.unknownName": "未知聯絡人（無號碼）",
        "msg.unknownShort": "未知聯絡人",
        "msg.unknownEmpty": "尚無對話紀錄",
        "msg.normalEmpty": "點擊查看對話",
        "msg.unknownStatusNight": "03:00 連線中・無法封鎖",
        "msg.unknownStatusDay": "離線・無法查詢來源",
        "msg.unknownProfileBody": "無電信商註冊號碼、無法封鎖、無法刪除對話紀錄。\n系統僅標記：來源時間軸不明。",
        "msg.profileBtn": "檔案",
        "msg.profileAria": "查看檔案",
        "msg.profileNoteLabel": "個人備註：",
        "msg.qbarLabel": "03:00 異常連線",
        "msg.qbarQuota": "今日正式提問：",
        "msg.typing": "對方正在輸入",
        "msg.inputPlaceholder": "請選擇回覆或提問…",
        "gallery.count": "{{n}} 張",
        "gallery.tabAll": "全部",
        "gallery.tabNormal": "日常相簿",
        "gallery.tabAnomaly": "異常照片",
        "feed.tabSocial": "社群動態",
        "feed.tabNews": "城市新聞",
        "finance.tabBank": "銀行帳戶",
        "finance.tabCalendar": "行事曆",
        "finance.balanceLabel": "可用餘額",
        "finance.txSection": "近期交易明細",
        "finance.eventsSection": "日程與提醒",
        "finance.monthLabel": "{{year}} 年 {{month}} 月",
        "finance.weekdays": [
          "日",
          "一",
          "二",
          "三",
          "四",
          "五",
          "六"
        ],
        "notes.tabPredictions": "預言驗證",
        "notes.tabTimelines": "時間線",
        "notes.tabProfiles": "人物檔案",
        "notes.clueCount": "{{clues}} 條線索 · {{preds}} 則預言",
        "notes.predSection": "03:00 預言查核紀錄",
        "notes.predEmpty": "尚無已記錄的 03:00 預言。",
        "notes.predVerified": "已成真",
        "notes.predDebunked": "存在偏差",
        "notes.predPending": "待驗證",
        "notes.cluesSection": "已收集真相碎片",
        "notes.cluesEmpty": "尚未收集到核心異常碎片。仔細檢查相簿、新聞與舊訊息。",
        "notes.lockedSection": "加密檔案（密碼保險庫）",
        "notes.lockedEmpty": "尚無加密檔案。",
        "notes.lockedUnlocked": "已解密",
        "notes.tlSection": "時間線分歧軌跡（T0 / T1 / T2 / TX）",
        "notes.profilesSection": "已掌握人物情報",
        "notes.trustHigh": "深厚信任",
        "notes.trustMid": "關係平穩",
        "notes.trustLow": "略顯疏離",
        "notes.trustShort": "信任",
        "lightbox.exifBtn": "ⓘ 檔案詳情",
        "lightbox.forwardBtn": "轉傳給聯絡人核對",
        "lightbox.inspectBtn": "放大檢視異常細節",
        "lightbox.inspectDoneBtn": "查看已鎖定異常細節",
        "lightbox.inspectEventBtn": "檢視異常事件細節",
        "lightbox.shotDate": "拍攝日期：{{date}}",
        "lightbox.docDate": "文件日期：2023/12/09 03:18（封存作廢）",
        "lightbox.docDateT2": "文件日期：2023/12/09 ⇄ 2026/12/09（異常重影）",
        "lightbox.memoryAbnormal": "拍攝日期：記憶紀錄異常",
        "terminal.audioTitle": "異常截獲音檔：REC_1209_CORRUPT.WAV",
        "terminal.playAudio": "▶ 播放音檔",
        "terminal.pauseAudio": "❚❚ 暫停音檔",
        "terminal.revLabel": "-1.5x 倒播",
        "terminal.fwdLabel": "+1.5x 順播",
        "terminal.audioHint": "拖動調速與倒帶滑桿以校正失真頻段",
        "terminal.codePlaceholder": "輸入驗證碼 / 碎片代碼…",
        "terminal.codeSubmit": "執行",
        "terminal.stabStable": "穩定",
        "terminal.stabShifted": "偏移",
        "terminal.stabUnstable": "動搖",
        "terminal.stabCritical": "瀕危",
        "terminal.anomQuiet": "靜默",
        "terminal.anomResonant": "共振",
        "terminal.anomOverload": "過載",
        "cinema.nextBtn": "繼續 ›",
        "call.decline": "掛斷",
        "call.accept": "接聽",
        "call.activeHint": "訊號加密中・無法手動中斷",
        "archive.title": "1209 檔案庫與聯絡人圖鑑",
        "archive.tabCodex": "1209 檔案庫與圖鑑",
        "archive.tabFlowchart": "時間軸分歧圖",
        "archive.statEndings": "已解鎖結局",
        "archive.statShards": "1209 核心拼圖",
        "archive.statAttempts": "跨周目輪迴",
        "cloud.title": "雲端存檔管理",
        "cloud.myCode": "我的雲端存檔編號",
        "cloud.notCreated": "尚未建立",
        "cloud.copyBtn": "一鍵複製",
        "cloud.notSynced": "尚未同步至雲端",
        "cloud.uploadBtn": "☁️ 上傳／更新雲端存檔",
        "cloud.newCodeBtn": "產生新編號",
        "cloud.inputLabel": "輸入存檔編號同步進度",
        "cloud.inputPlaceholder": "輸入編號，例如 0300-K7M9P2",
        "cloud.downloadBtn": "📥 讀取雲端進度",
        "cloud.advancedSummary": "進階備用：本機 JSON 檔案匯出／匯入",
        "cloud.exportBtn": "匯出本機 JSON 存檔",
        "cloud.importBtn": "匯入本機 JSON 存檔",
        "cloud.switchPlayerBtn": "🔄 切換玩家／開全新紀錄（不刪除雲端）",
        "cloud.securityTip": "請妥善保管你的存檔編號，切勿公開分享。",
        "passcode.title": "輸入密碼",
        "ending.statTimeline": "最終時間線",
        "ending.statStability": "現實穩定度",
        "ending.statAnomaly": "異常入侵度",
        "ending.statCollection": "結局收錄",
        "ending.observerTitle": "無名觀察者・殘留短評",
        "ending.toggleReport": "展開【時間線解密報告】（含本局真相）",
        "ending.openArchive": "檢視 1209 跨周目檔案庫",
        "ending.nextLoop": "開啟下一次輪迴",
        "console.drawerLabel": "03:00 設定",
        "console.audioOn": "音效：開",
        "console.audioOff": "音效：關",
        "console.viewModeTitle": "切換觀察模式",
        "console.displayModeTitle": "切換介面顯示模式（沉浸體感 / 透明數值）",
        "console.displayImmersive": "介面：沉浸模式",
        "console.displayTransparent": "介面：透明數值",
        "console.languageTitle": "切換語言 / Language",
        "console.languageLabel": "語言：繁體中文",
        "console.revOn": "裏視角：開",
        "console.revOff": "裏視角：關",
        "console.paceFast": "節奏：加快",
        "console.paceNormal": "節奏：正常",
        "console.archive": "1209 檔案庫",
        "console.cloudSave": "雲端存檔",
        "console.restart": "重啟輪迴",
        "modal.defaultTitle": "系統提示",
        "modal.interferenceTitle": "03:00 訊號干擾",
        "modal.interferenceBody": "異常連線進行期間，該應用程式暫時無法連線至外部伺服器。請先前往『訊息』、相簿或備忘錄處理 03:00 異常。",
        "modal.gotIt": "知道了",
        "modal.d1PhotoTitle": "Day 1 清晨・殘留的快取影像",
        "modal.d1PhotoHome": "先看手機桌面",
        "modal.d1PhotoOpen": "前往『相簿』查看",
        "modal.displayToastTitle": "介面顯示模式已切換",
        "modal.displayToastImmersive": "已切換至沉浸模式：隱藏數值字眼，改以心理體感呈現。",
        "modal.displayToastTransparent": "已切換至透明數值模式：顯示完整信任與異常數值變化。",
        "modal.langToastTitle": "語言已切換",
        "modal.langToastBody": "介面與 Day 1 內容已切換為繁體中文。",
        "feedback.immersive.trustUp": "對方語氣明顯緩和了。",
        "feedback.immersive.trustDown": "空氣安靜了半拍，對方似乎多了一層防備。",
        "feedback.immersive.anomalyUp": "耳後傳來一陣細微的刺耳低鳴。",
        "feedback.immersive.anomalyDown": "呼吸慢慢平穩下來，螢幕噪點退開了一點。",
        "feedback.immersive.stabilityDown": "掌心發冷，周遭的日常細節彷彿出現了微細錯位。",
        "feedback.immersive.stabilityUp": "眼前的時間戳不再跳動，心口稍微踏實了些。",
        "feedback.immersive.firewallBacklash": "記憶防火牆震盪，耳膜嗡鳴並伴隨強烈的暈眩，死亡證檔案已過載損毀。",
        "feedback.immersive.toastTitle": "細微感應",
        "feedback.transparent.toastTitle": "數值變動",
        "feedback.transparent.trustLabel": "信任度",
        "feedback.transparent.affectionLabel": "好感度",
        "feedback.transparent.suspicionLabel": "疑心度",
        "feedback.transparent.anomalyLabel": "異常值",
        "feedback.transparent.stabilityLabel": "穩定度",
        "feedback.transparent.firewallToast": "異常值 +15，死亡證檔案已過載損毀",
        "demo.badge": "ITCH.IO DEMO // DAY 1–2 試玩版",
        "demo.kicker": "SIGNAL CUT // END OF DEMO",
        "demo.title": "試玩版至此中斷",
        "demo.hook": "明天凌晨三點，門外響起的敲門聲究竟是誰？你的六位熟人裡，又有哪些記憶開始錯位？",
        "demo.feat1": "完整 7 日心理懸疑時間軸 × 8 套隨機主線事件鏈",
        "demo.feat2": "5＋1 位神秘聯絡人深度偽裝對決 × 14 個多分支結局",
        "demo.feat3": "相片熱點搜證、加密檔案鎖、03:00 倒帶音檔與多周目真相",
        "demo.ctaFull": "前往 itch.io 關注完整版",
        "demo.ctaReplay": "重玩試玩版（探索不同預言與主線）",
        "demo.ctaInspect": "返回手機暫時翻看紀錄",
        "demo.cliffhangerLine": "【訊號於 03:04 異常切斷 — 未完待續：Day 3 的現實裂縫即將開始擴散】",
        "demo.advanceReady": "試玩版已抵達懸念終點",
        "demo.wishlistTitle": "關注完整版消息",
        "demo.wishlistBody": "完整版包含 7 日完整劇情、8 套主線事件鏈、14 個結局與隱藏《第 0 次連線》終極線。\n\n發行商可於 app.js 頂部設定 DEMO_FULL_GAME_URL 連結至正式 itch.io 頁面。"
      },
      "zh-HK": {
        "common.backToHub": "返大廳",
        "common.backToHubFull": "返去遊戲大廳",
        "common.desktop": "桌面",
        "common.back": "返去",
        "common.cancel": "取消",
        "common.close": "閂咗佢",
        "common.confirm": "確定",
        "common.now": "而家",
        "common.unknown": "唔知邊個",
        "init.title": "凌晨三點嘅手機",
        "init.tagline": "有啲消息，唔應該收到。",
        "init.language": "語言 / Language",
        "init.name": "你叫咩名",
        "init.namePlaceholder": "打你個名（例如：林澄）",
        "init.gender": "性別",
        "init.genderMale": "男",
        "init.city": "住邊個城市",
        "init.job": "做邊行",
        "init.relationship": "而家感情狀況",
        "init.viewMode": "睇法模式",
        "init.viewCinema": "電影模式 ＋ 懸疑保護（推介）",
        "init.viewFirstPerson": "第一身視角（純主觀）",
        "init.revelationMode": "二周目裏視角（睇穿刪除字）",
        "init.revOff": "熄咗（普通對話）",
        "init.revOn": "開咗（睇到佢哋打出嚟又刪返嘅 1209 真意）",
        "init.randomBg": "隨機抽個背景",
        "init.startBtn": "開始連線",
        "init.continueBtn": "繼續上次個存檔",
        "init.cloudBtn": "雲端存檔編號同步",
        "init.footnote": "建議戴耳機、熄暗啲燈玩。呢隻 game 冇低級嚇鬼 jump scare，所有怪嘢都收埋喺細節入面。",
        "intro.title": "建議戴返耳機、較暗盞燈",
        "intro.sub": "入面有低頻環境聲同細節異樣，冇突發驚嚇",
        "intro.enterBtn": "撳一下個芒開線",
        "lock.unlockBtn": "撳解鎖部機",
        "lock.easterEgg": "「你現實入面都仲未瞓呀。」",
        "home.dayPhaseNight": "凌晨 03:00",
        "home.dayPhaseFrozen": "凌晨 03:00（時間停咗）",
        "home.dayPhaseDay": "日頭日常",
        "home.countdownEnded": "時間線收咗尾",
        "home.countdownFrozen": "時間凍實咗喺 03:00",
        "home.countdownActive": "異常連線進行緊",
        "home.countdownCalc": "計緊距離下次 03:00",
        "home.countdownNext": "距離下次 03:00 仲有 {{hrs}} 粒鐘 {{mins}} 分鐘",
        "home.advanceDefault": "去下一個時段",
        "home.advanceBtnDay1Night": "天光啦：入 Day 1 日頭",
        "home.advanceBtnDay1Day": "完咗今日，入 Day 2",
        "home.advanceBtnDay": "完咗今日，入深夜 02:59",
        "home.advanceBtnNightNext": "入 Day {{nextDay}} 朝早",
        "home.advanceBtnDay6Night": "迎接 Day 7 終局",
        "home.advanceBtnContinue": "繼續",
        "home.revelationHint": "你而家睇得到傾計室入面，佢哋「打出嚟又刪返」嗰半句說話。",
        "home.pendingQuotaBanner": "今晚仲未決定做咩：撳返去揀",
        "home.pendingQuotaCta": "返去揀 ›",
        "home.pendingQuotaBannerDusk": "Day 5 黃昏仲未揀搵邊個傾，撳返去揀先",
        "home.pendingQuotaBannerNight": "Day {{day}} 今晚仲未揀行動，撳返去揀先",
        "home.pendingQuotaBtn": "返去揀行動",
        "home.advanceFallback": "呢個時段睇完晒啦",
        "home.modeCinema": "電影模式",
        "home.modeFirstPerson": "第一身",
        "apps.messages": "訊息",
        "apps.gallery": "相簿",
        "apps.feed": "動態同新聞",
        "apps.finance": "銀行同日曆",
        "apps.notes": "備忘錄",
        "msg.pinnedSection": "置頂怪訊號",
        "msg.normalSection": "平常聯絡人",
        "msg.unreadCount": "{{n}} 則未睇",
        "msg.unknownName": "未知聯絡人（冇號碼）",
        "msg.unknownShort": "未知聯絡人",
        "msg.unknownEmpty": "仲未有對話紀錄",
        "msg.normalEmpty": "撳入去睇對話",
        "msg.unknownStatusNight": "03:00 連緊線・封鎖唔到",
        "msg.unknownStatusDay": "離緊線・查唔到來源",
        "msg.unknownProfileBody": "冇電訊商登記號碼、封鎖唔到、刪唔到對話。\n手機淨係記低：來源時間軸不明。",
        "msg.profileBtn": "檔案",
        "msg.profileAria": "睇聯絡人檔案",
        "msg.profileNoteLabel": "私人備註：",
        "msg.qbarLabel": "03:00 異常連線",
        "msg.qbarQuota": "今日正式問：",
        "msg.typing": "對面打緊字",
        "msg.inputPlaceholder": "揀一句覆佢或者問嘢…",
        "gallery.count": "{{n}} 張",
        "gallery.tabAll": "全部",
        "gallery.tabNormal": "平時啲相",
        "gallery.tabAnomaly": "異常相",
        "feed.tabSocial": "社群動態",
        "feed.tabNews": "本地新聞",
        "finance.tabBank": "銀行戶口",
        "finance.tabCalendar": "行事曆",
        "finance.balanceLabel": "仲有幾多錢",
        "finance.txSection": "最近轉數紀錄",
        "finance.eventsSection": "行程同提醒",
        "finance.monthLabel": "{{year}} 年 {{month}} 月",
        "finance.weekdays": [
          "日",
          "一",
          "二",
          "三",
          "四",
          "五",
          "六"
        ],
        "notes.tabPredictions": "預言對數",
        "notes.tabTimelines": "時間線",
        "notes.tabProfiles": "熟人檔案",
        "notes.clueCount": "{{clues}} 條線索 · {{preds}} 則預言",
        "notes.predSection": "03:00 預言核對紀錄",
        "notes.predEmpty": "暫時未有 03:00 預言紀錄。",
        "notes.predVerified": "中咗",
        "notes.predDebunked": "有偏差",
        "notes.predPending": "未有結果",
        "notes.cluesSection": "執到嘅真相碎片",
        "notes.cluesEmpty": "仲未搵到核心異常碎片。翻勻啲相簿、新聞同舊 msg 啦。",
        "notes.lockedSection": "鎖咗嘅檔案（密碼保險庫）",
        "notes.lockedEmpty": "暫時冇加密檔案。",
        "notes.lockedUnlocked": "解開咗",
        "notes.tlSection": "時間線分歧紀錄（T0 / T1 / T2 / TX）",
        "notes.profilesSection": "身邊人印象筆記",
        "notes.trustHigh": "信到足",
        "notes.trustMid": "相處算穩",
        "notes.trustLow": "有少少隔膜",
        "notes.trustShort": "信任",
        "lightbox.exifBtn": "ⓘ 檔案詳情",
        "lightbox.forwardBtn": "轉發畀人對一對",
        "lightbox.inspectBtn": "放大搵唔妥位",
        "lightbox.inspectDoneBtn": "睇返已鎖定異狀",
        "lightbox.inspectEventBtn": "睇異常事件細節",
        "lightbox.shotDate": "影相日期：{{date}}",
        "lightbox.docDate": "文件日期：2023/12/09 03:18（封存作廢）",
        "lightbox.docDateT2": "文件日期：2023/12/09 ⇄ 2026/12/09（異常重影）",
        "lightbox.memoryAbnormal": "影相日期：記憶紀錄唔妥",
        "terminal.audioTitle": "異常截獲錄音：REC_1209_CORRUPT.WAV",
        "terminal.playAudio": "▶ 播錄音",
        "terminal.pauseAudio": "❚❚ 停一停",
        "terminal.revLabel": "-1.5x 倒播",
        "terminal.fwdLabel": "+1.5x 順播",
        "terminal.audioHint": "拖拉調速同倒帶條，較返啱失真頻段",
        "terminal.codePlaceholder": "打驗證碼 / 碎片碼…",
        "terminal.codeSubmit": "執行",
        "terminal.stabStable": "穩定",
        "terminal.stabShifted": "飄移",
        "terminal.stabUnstable": "搖緊",
        "terminal.stabCritical": "就崩",
        "terminal.anomQuiet": "平靜",
        "terminal.anomResonant": "共振",
        "terminal.anomOverload": "過載",
        "cinema.nextBtn": "繼續 ›",
        "call.decline": "收線",
        "call.accept": "聽電話",
        "call.activeHint": "訊號加密緊・中途 cut 唔到線",
        "archive.title": "1209 檔案庫同圖鑑",
        "archive.tabCodex": "1209 檔案同圖鑑",
        "archive.tabFlowchart": "時間軸分歧圖",
        "archive.statEndings": "解鎖咗結局",
        "archive.statShards": "1209 核心拼圖",
        "archive.statAttempts": "跨周目輪迴",
        "cloud.title": "雲端存檔管理",
        "cloud.myCode": "我嘅雲端存檔編號",
        "cloud.notCreated": "未整好",
        "cloud.copyBtn": "一撳複製",
        "cloud.notSynced": "仲未同步上雲端",
        "cloud.uploadBtn": "☁️ 上載／更新雲端存檔",
        "cloud.newCodeBtn": "開過個新編號",
        "cloud.inputLabel": "打存檔編號同步返進度",
        "cloud.inputPlaceholder": "打編號，例如 0300-K7M9P2",
        "cloud.downloadBtn": "📥 攞返雲端進度",
        "cloud.advancedSummary": "進階備份：本機 JSON 匯出／匯入",
        "cloud.exportBtn": "匯出本機 JSON 存檔",
        "cloud.importBtn": "匯入本機 JSON 存檔",
        "cloud.switchPlayerBtn": "🔄 轉第二個玩家／開新紀錄（唔會刪雲端）",
        "cloud.securityTip": "記住收好你個存檔編號，唔好周圍貼。",
        "passcode.title": "入密碼",
        "ending.statTimeline": "最後時間線",
        "ending.statStability": "現實穩定度",
        "ending.statAnomaly": "異常入侵度",
        "ending.statCollection": "結局收錄",
        "ending.observerTitle": "無名觀察者・留低嘅短評",
        "ending.toggleReport": "打開【時間線解密報告】（有今局真相）",
        "ending.openArchive": "睇 1209 跨周目檔案庫",
        "ending.nextLoop": "開下一次輪迴",
        "console.drawerLabel": "03:00 設定",
        "console.audioOn": "音效：開",
        "console.audioOff": "音效：關",
        "console.viewModeTitle": "轉觀察模式",
        "console.displayModeTitle": "轉顯示模式（沉浸體感 / 透明數值）",
        "console.displayImmersive": "介面：沉浸模式",
        "console.displayTransparent": "介面：透明數值",
        "console.languageTitle": "轉語言 / Language",
        "console.languageLabel": "語言：香港粵語",
        "console.revOn": "裏視角：開",
        "console.revOff": "裏視角：關",
        "console.paceFast": "節奏：快啲",
        "console.paceNormal": "節奏：正常",
        "console.archive": "1209 檔案庫",
        "console.cloudSave": "雲端存檔",
        "console.restart": "重開輪迴",
        "modal.defaultTitle": "手機提示",
        "modal.interferenceTitle": "03:00 訊號干擾",
        "modal.interferenceBody": "凌晨連線緊嘅時候，呢個 App 暫時上唔到網。去『訊息』、相簿或者備忘錄睇下先啦。",
        "modal.gotIt": "知道啦",
        "modal.d1PhotoTitle": "Day 1 朝早・多咗張唔明來歷嘅相",
        "modal.d1PhotoHome": "睇下桌面先",
        "modal.d1PhotoOpen": "開『相簿』望望",
        "modal.displayToastTitle": "轉咗顯示模式",
        "modal.displayToastImmersive": "而家係沉浸模式：收起晒數值字眼，用感覺同氣氛提示你。",
        "modal.displayToastTransparent": "而家係透明數值模式：睇得清晒信任同異常數值點變。",
        "modal.langToastTitle": "轉咗語言",
        "modal.langToastBody": "介面同 Day 1 對白已經轉咗做香港粵語口語。",
        "feedback.immersive.trustUp": "感覺到對面語氣鬆返少少。",
        "feedback.immersive.trustDown": "對面靜咗半秒，好似多咗層戒心。",
        "feedback.immersive.anomalyUp": "耳仔後面突然「嗡」一聲耳鳴。",
        "feedback.immersive.anomalyDown": "抖氣順返啲，個芒啲雜訊退開少少。",
        "feedback.immersive.stabilityDown": "個背脊涼一涼，周圍啲日常細節好似有少少錯位。",
        "feedback.immersive.stabilityUp": "上面個時間唔再亂跳，個心定返少少。",
        "feedback.immersive.firewallBacklash": "腦入面轟一聲耳鳴眼花，份死亡證檔案即時過載燒壞咗。",
        "feedback.immersive.toastTitle": "唔妥嘅感覺",
        "feedback.transparent.toastTitle": "數值變動",
        "feedback.transparent.trustLabel": "信任度",
        "feedback.transparent.affectionLabel": "好感度",
        "feedback.transparent.suspicionLabel": "疑心度",
        "feedback.transparent.anomalyLabel": "異常值",
        "feedback.transparent.stabilityLabel": "穩定度",
        "feedback.transparent.firewallToast": "異常值 +15，死亡證檔案過載損毀",
        "demo.badge": "ITCH.IO DEMO // DAY 1–2 試玩版",
        "demo.kicker": "SIGNAL CUT // 試玩版斷線",
        "demo.title": "試玩版去到呢度截斷",
        "demo.hook": "聽晚凌晨三點，門出面傳嚟嗰幾下敲門聲到底係邊個？你六個熟人入面，又係邊個嘅記憶開始唔對路？",
        "demo.feat1": "完整 7 日心理懸疑時間線 × 8 套隨機主線事件",
        "demo.feat2": "5＋1 位神秘聯絡人深度對決 × 14 個結局",
        "demo.feat3": "相片熱點搵線索、密碼備忘錄、03:00 倒帶錄音同多周目真相",
        "demo.ctaFull": "去 itch.io 關注完整版",
        "demo.ctaReplay": "再玩一次試玩版（試其他預言同主線）",
        "demo.ctaInspect": "返去部手機睇下紀錄先",
        "demo.cliffhangerLine": "【訊號喺 03:04 異常斷線 — 下集待續：Day 3 嘅裂縫就嚟擴散】",
        "demo.advanceReady": "試玩版到咗懸念終點",
        "demo.wishlistTitle": "完整版消息",
        "demo.wishlistBody": "完整版有齊 7 日劇情、8 套主線事件、14 個結局同隱藏《第 0 次連線》。\n\n發行時只需要喺 app.js 最頂改 DEMO_FULL_GAME_URL 就可連去正式 itch.io 頁。"
      },
      "en": {
        "common.backToHub": "Lobby",
        "common.backToHubFull": "Return to Game Lobby",
        "common.desktop": "Home",
        "common.back": "Back",
        "common.cancel": "Cancel",
        "common.close": "Close",
        "common.confirm": "Confirm",
        "common.now": "now",
        "common.unknown": "Unknown",
        "init.title": "03:00 AM Phone",
        "init.tagline": "Some messages were never meant to be received.",
        "init.language": "Language / 語言",
        "init.name": "Name",
        "init.namePlaceholder": "Enter your name (e.g. Lin Cheng)",
        "init.gender": "Gender",
        "init.genderMale": "Male",
        "init.city": "City",
        "init.job": "Occupation",
        "init.relationship": "Relationship Status",
        "init.viewMode": "Narrative View",
        "init.viewCinema": "Cinema Mode + Mystery Protection (Recommended)",
        "init.viewFirstPerson": "First-Person Mode (Pure Subjective)",
        "init.revelationMode": "NG+ Inner Lens (Exposure Mode)",
        "init.revOff": "Off (Standard Dialogue)",
        "init.revOn": "On (Reveal deleted 1209 subtext)",
        "init.randomBg": "Randomize Profile",
        "init.startBtn": "Connect",
        "init.continueBtn": "Resume Last Timeline",
        "init.cloudBtn": "Cloud Save Sync",
        "init.footnote": "Headphones and dim lighting recommended. No cheap jump scares—every anomaly hides in the details.",
        "intro.title": "Headphones & dim lights recommended",
        "intro.sub": "Contains low-frequency ambience and subtle anomalies. No jump scares.",
        "intro.enterBtn": "Tap to Establish Connection",
        "lock.unlockBtn": "Tap to Unlock",
        "lock.easterEgg": "\"You're still awake in reality too, aren't you?\"",
        "home.dayPhaseNight": "03:00 AM",
        "home.dayPhaseFrozen": "03:00 AM (Time Frozen)",
        "home.dayPhaseDay": "Daytime",
        "home.countdownEnded": "Timeline Resolved",
        "home.countdownFrozen": "Time frozen at 03:00",
        "home.countdownActive": "Anomaly link active",
        "home.countdownCalc": "Calculating next 03:00…",
        "home.countdownNext": "Next 03:00 in {{hrs}}h {{mins}}m",
        "home.advanceDefault": "Next Phase",
        "home.advanceBtnDay1Night": "Dawn: Enter Day 1",
        "home.advanceBtnDay1Day": "End Day 1 → Day 2",
        "home.advanceBtnDay": "End Day → 02:59 AM",
        "home.advanceBtnNightNext": "Enter Day {{nextDay}} Morning",
        "home.advanceBtnDay6Night": "Enter Day 7 Finale",
        "home.advanceBtnContinue": "Continue",
        "home.revelationHint": "You can now glimpse the half-sentences they typed—and deleted.",
        "home.pendingQuotaBanner": "Evening action pending: tap to choose",
        "home.pendingQuotaCta": "Resume ›",
        "home.pendingQuotaBannerDusk": "Day 5 dusk meeting pending—choose who to see",
        "home.pendingQuotaBannerNight": "Day {{day}} evening action pending—tap to choose",
        "home.pendingQuotaBtn": "Choose Action",
        "home.advanceFallback": "Current phase complete",
        "home.modeCinema": "Cinema",
        "home.modeFirstPerson": "1st-Person",
        "apps.messages": "Messages",
        "apps.gallery": "Photos",
        "apps.feed": "Feed & News",
        "apps.finance": "Bank & Cal",
        "apps.notes": "Notes",
        "msg.pinnedSection": "Pinned Signal",
        "msg.normalSection": "Contacts",
        "msg.unreadCount": "{{n}} unread",
        "msg.unknownName": "Unknown Contact (No ID)",
        "msg.unknownShort": "Unknown",
        "msg.unknownEmpty": "No messages yet",
        "msg.normalEmpty": "Tap to open chat",
        "msg.unknownStatusNight": "03:00 Linked · Unblockable",
        "msg.unknownStatusDay": "Offline · Source Untraceable",
        "msg.unknownProfileBody": "No carrier ID registered. Cannot be blocked or deleted.\nSystem label: Origin timeline unknown.",
        "msg.profileBtn": "Info",
        "msg.profileAria": "View Contact Info",
        "msg.profileNoteLabel": "Personal note: ",
        "msg.qbarLabel": "03:00 Anomaly Link",
        "msg.qbarQuota": "Formal Question: ",
        "msg.typing": "Typing",
        "msg.inputPlaceholder": "Choose a reply or question…",
        "gallery.count": "{{n}} items",
        "gallery.tabAll": "All",
        "gallery.tabNormal": "Daily",
        "gallery.tabAnomaly": "Anomalies",
        "feed.tabSocial": "Social",
        "feed.tabNews": "City News",
        "finance.tabBank": "Bank",
        "finance.tabCalendar": "Calendar",
        "finance.balanceLabel": "Available Balance",
        "finance.txSection": "Recent Transactions",
        "finance.eventsSection": "Schedule & Alerts",
        "finance.monthLabel": "{{month}}/{{year}}",
        "finance.weekdays": [
          "S",
          "M",
          "T",
          "W",
          "T",
          "F",
          "S"
        ],
        "notes.tabPredictions": "Predictions",
        "notes.tabTimelines": "Timelines",
        "notes.tabProfiles": "Contacts",
        "notes.clueCount": "{{clues}} clues · {{preds}} predictions",
        "notes.predSection": "03:00 Prediction Checks",
        "notes.predEmpty": "No 03:00 predictions logged yet.",
        "notes.predVerified": "Verified",
        "notes.predDebunked": "Deviated",
        "notes.predPending": "Pending",
        "notes.cluesSection": "Collected Fragments",
        "notes.cluesEmpty": "No core anomaly fragments yet. Check Photos, News, and past chats.",
        "notes.lockedSection": "Encrypted Memos (Passcode Vault)",
        "notes.lockedEmpty": "No locked files.",
        "notes.lockedUnlocked": "Unlocked",
        "notes.tlSection": "Timeline Divergences (T0 / T1 / T2 / TX)",
        "notes.profilesSection": "Contact Dossiers",
        "notes.trustHigh": "Deep Trust",
        "notes.trustMid": "Steady",
        "notes.trustLow": "Guarded",
        "notes.trustShort": "Trust",
        "lightbox.exifBtn": "ⓘ Details",
        "lightbox.forwardBtn": "Forward to Verify",
        "lightbox.inspectBtn": "Inspect Anomalies",
        "lightbox.inspectDoneBtn": "View Locked Detail",
        "lightbox.inspectEventBtn": "Inspect Event Detail",
        "lightbox.shotDate": "Captured: {{date}}",
        "lightbox.docDate": "Dated: 2023/12/09 03:18 (SEALED/VOID)",
        "lightbox.docDateT2": "Dated: 2023/12/09 ⇄ 2026/12/09 (SHIFTING)",
        "lightbox.memoryAbnormal": "Captured: Memory record corrupted",
        "terminal.audioTitle": "Intercepted Audio: REC_1209_CORRUPT.WAV",
        "terminal.playAudio": "▶ Play Audio",
        "terminal.pauseAudio": "❚❚ Pause",
        "terminal.revLabel": "-1.5x REV",
        "terminal.fwdLabel": "+1.5x FWD",
        "terminal.audioHint": "Drag speed & rewind slider to align the distorted band",
        "terminal.codePlaceholder": "Enter passcode / shard code…",
        "terminal.codeSubmit": "Run",
        "terminal.stabStable": "STABLE",
        "terminal.stabShifted": "DRIFT",
        "terminal.stabUnstable": "SHAKY",
        "terminal.stabCritical": "CRITICAL",
        "terminal.anomQuiet": "QUIET",
        "terminal.anomResonant": "RESONANT",
        "terminal.anomOverload": "OVERLOAD",
        "cinema.nextBtn": "Continue ›",
        "call.decline": "Decline",
        "call.accept": "Accept",
        "call.activeHint": "Signal encrypted · Cannot disconnect",
        "archive.title": "1209 Archive & Codex",
        "archive.tabCodex": "1209 Archive & Codex",
        "archive.tabFlowchart": "Timeline Flowchart",
        "archive.statEndings": "Endings",
        "archive.statShards": "1209 Shards",
        "archive.statAttempts": "Attempts",
        "cloud.title": "Cloud Save Manager",
        "cloud.myCode": "My Cloud Save Code",
        "cloud.notCreated": "Not created",
        "cloud.copyBtn": "Copy",
        "cloud.notSynced": "Not synced yet",
        "cloud.uploadBtn": "☁️ Upload / Update Save",
        "cloud.newCodeBtn": "New Code",
        "cloud.inputLabel": "Enter Save Code to Sync",
        "cloud.inputPlaceholder": "e.g. 0300-K7M9P2",
        "cloud.downloadBtn": "📥 Load Cloud Save",
        "cloud.advancedSummary": "Advanced: Local JSON Export / Import",
        "cloud.exportBtn": "Export Local JSON",
        "cloud.importBtn": "Import Local JSON",
        "cloud.switchPlayerBtn": "🔄 Switch Player / New Run (Cloud Kept)",
        "cloud.securityTip": "Keep your save code private. Do not share it publicly.",
        "passcode.title": "Enter Passcode",
        "ending.statTimeline": "Final Timeline",
        "ending.statStability": "Stability",
        "ending.statAnomaly": "Anomaly",
        "ending.statCollection": "Collection",
        "ending.observerTitle": "Nameless Observer · Final Note",
        "ending.toggleReport": "Toggle Timeline Decryption Report",
        "ending.openArchive": "Open 1209 Cross-Loop Archive",
        "ending.nextLoop": "Begin Next Loop",
        "console.drawerLabel": "03:00 Settings",
        "console.audioOn": "Audio: On",
        "console.audioOff": "Audio: Off",
        "console.viewModeTitle": "Toggle Narrative View",
        "console.displayModeTitle": "Toggle Display Mode (Immersive / Numeric)",
        "console.displayImmersive": "UI: Immersive",
        "console.displayTransparent": "UI: Numeric",
        "console.languageTitle": "Switch Language",
        "console.languageLabel": "Lang: English",
        "console.revOn": "Inner Lens: On",
        "console.revOff": "Inner Lens: Off",
        "console.paceFast": "Pace: Fast",
        "console.paceNormal": "Pace: Normal",
        "console.archive": "1209 Archive",
        "console.cloudSave": "Cloud Save",
        "console.restart": "Restart Loop",
        "modal.defaultTitle": "System Notice",
        "modal.interferenceTitle": "03:00 Signal Interference",
        "modal.interferenceBody": "External servers are unreachable during the 03:00 anomaly link. Check Messages, Photos, or Notes first.",
        "modal.gotIt": "Got it",
        "modal.d1PhotoTitle": "Day 1 Morning · Unexplained Cached Photo",
        "modal.d1PhotoHome": "Check Home Screen",
        "modal.d1PhotoOpen": "Open Photos",
        "modal.displayToastTitle": "Display Mode Updated",
        "modal.displayToastImmersive": "Immersive mode on: numeric values hidden in favor of sensory cues.",
        "modal.displayToastTransparent": "Numeric mode on: exact trust & anomaly deltas are now visible.",
        "modal.langToastTitle": "Language Updated",
        "modal.langToastBody": "UI and Day 1 content switched to English (later days fall back to zh-TW).",
        "feedback.immersive.trustUp": "Their tone softened noticeably.",
        "feedback.immersive.trustDown": "A brief pause hangs in the air—they sound guarded.",
        "feedback.immersive.anomalyUp": "A sharp, low ringing creeps in behind your ears.",
        "feedback.immersive.anomalyDown": "Your breathing steadies as the static recedes slightly.",
        "feedback.immersive.stabilityDown": "A chill runs across your palms. Something feels slightly out of place.",
        "feedback.immersive.stabilityUp": "The timestamp stops jittering. Your chest feels a fraction lighter.",
        "feedback.immersive.firewallBacklash": "A deafening ringing spikes inside your skull as the death certificate overloads.",
        "feedback.immersive.toastTitle": "Subtle Shift",
        "feedback.transparent.toastTitle": "Stat Change",
        "feedback.transparent.trustLabel": "Trust",
        "feedback.transparent.affectionLabel": "Affection",
        "feedback.transparent.suspicionLabel": "Suspicion",
        "feedback.transparent.anomalyLabel": "Anomaly",
        "feedback.transparent.stabilityLabel": "Stability",
        "feedback.transparent.firewallToast": "Anomaly +15, Death Certificate overloaded",
        "demo.badge": "ITCH.IO DEMO // DAY 1–2",
        "demo.kicker": "SIGNAL CUT // END OF DEMO",
        "demo.title": "Demo Transmission Terminated",
        "demo.hook": "Tomorrow at 03:00 AM, whose knuckles tap on the other side of your door? And which of your six friends is losing their real memories?",
        "demo.feat1": "Full 7-day psychological mystery × 8 randomized story arcs",
        "demo.feat2": "5+1 deceptive mysterious contacts × 14 branching endings",
        "demo.feat3": "Hotspot forensics, locked memos, 03:00 rewind audio & NG+ truth",
        "demo.ctaFull": "Follow Full Version on itch.io",
        "demo.ctaReplay": "Replay Demo (New Prediction & Arc)",
        "demo.ctaInspect": "Return to Phone to Inspect Logs",
        "demo.cliffhangerLine": "[SIGNAL SEVERED AT 03:04 — TO BE CONTINUED: Day 3 fractures are spreading]",
        "demo.advanceReady": "Demo cliffhanger reached",
        "demo.wishlistTitle": "Full Release",
        "demo.wishlistBody": "The full release features all 7 days, 8 story arcs, 14 endings, and the hidden Route 0.\n\nPublishers can set DEMO_FULL_GAME_URL at the top of app.js to link to their live itch.io page."
      }
    },
    "locales": {
      "zh-HK": {
        "weekdays": [
          "星期四",
          "星期五",
          "星期六",
          "星期日",
          "星期一",
          "星期二",
          "星期三"
        ],
        "cities": {
          "香港": {
            "name": "香港",
            "districtSouth": "城南灣區",
            "stationName": "金鐘轉乘站",
            "newsOutlet": "港島即時報",
            "weathers": [
              "微涼多雲 22°C",
              "陰轉陣雨 21°C",
              "多雲有風 20°C",
              "雨後初晴 23°C",
              "悶熱陰天 24°C",
              "雷陣雨 20°C",
              "大霧 19°C"
            ]
          },
          "台北": {
            "name": "台北",
            "districtSouth": "城南大安區",
            "stationName": "台北轉運主線站",
            "newsOutlet": "都會即時新聞",
            "weathers": [
              "微涼多雲 21°C",
              "陰轉陣雨 20°C",
              "東北季風 19°C",
              "雨後初晴 22°C",
              "陰沉微雨 21°C",
              "強陣雨 18°C",
              "薄霧 18°C"
            ]
          },
          "首爾": {
            "name": "首爾",
            "districtSouth": "城南江南區",
            "stationName": "江南換乘站",
            "newsOutlet": "首爾日報快訊",
            "weathers": [
              "晴朗微寒 14°C",
              "多雲轉陰 13°C",
              "晚風偏冷 11°C",
              "雨後清冷 12°C",
              "陰天 10°C",
              "驟雨 9°C",
              "濃霧 8°C"
            ]
          },
          "東京": {
            "name": "東京",
            "districtSouth": "城南港區",
            "stationName": "新宿中央月台",
            "newsOutlet": "東京都市速報",
            "weathers": [
              "秋涼多雲 17°C",
              "陰轉小雨 16°C",
              "晴轉多雲 15°C",
              "雨後清澈 18°C",
              "陰天 16°C",
              "深夜強雨 14°C",
              "微霧 13°C"
            ]
          },
          "上海": {
            "name": "上海",
            "districtSouth": "城南徐匯區",
            "stationName": "人民廣場轉乘站",
            "newsOutlet": "申城即時報",
            "weathers": [
              "多雲 19°C",
              "陰轉陣雨 18°C",
              "微風 17°C",
              "雨後放晴 20°C",
              "陰天 18°C",
              "雷雨 16°C",
              "夜霧 15°C"
            ]
          }
        },
        "jobs": {
          "上班族": "打工仔／上班族",
          "自由設計師": "自由設計師",
          "物業與活動企劃": "物業同活動企劃",
          "研究生": "研究生"
        },
        "relationships": {
          "single": "單身",
          "ambiguous": "曖昧緊",
          "dating": "拍緊拖",
          "breakup": "啱啱分手"
        },
        "npcs": {
          "lin_zhixia": {
            "name": "林知夏",
            "role": "隔離組同事 · 成日一齊買啡",
            "profileBio": "次次記得我飲黑啡唔落糖，連我 OT 冇食飯都睇得出。平時講嘢好溫柔，不過察覺我收埋嘢嗰陣會突然靜咗。"
          },
          "zhou_yuan": {
            "name": "周予安",
            "role": "大學死黨",
            "profileBio": "識咗十幾年嘅老友，把口最賤成日話我諗太多，但真係有事佢從來冇甩底。最近好似手頭有少少緊，問佢就笑笑口帶過。"
          },
          "xu_jiayan": {
            "name": "許嘉言",
            "role": "技術部前輩",
            "profileBio": "公私分明嘅前輩，覆 msg 永遠簡短直接，對系統異常紀錄特別敏感。聽講三年前喺北區專案睇過一批後來封咗存嘅舊檔。"
          },
          "sister_nian": {
            "name": "阿念",
            "role": "親妹 · 住舊屋附近",
            "profileBio": "喺市區讀大學兼職嘅細妹，住舊屋附近，平時把口最鍾意串我，其實最擔心我有冇準時食飯。"
          },
          "dr_gu": {
            "name": "顧沉",
            "role": "聖安醫院急診醫生",
            "profileBio": "之前失眠去聖安醫院覆診識嘅醫生，平時好理性。但一講起 2023 年 12 月 9 號深夜醫院啲舊事，佢就會停一停。"
          },
          "reporter_song": {
            "name": "宋清霧",
            "role": "識得嘅都市線記者",
            "profileBio": "以前喺大報館跑深度報導，三年前追查 1209 之後轉做獨立記者。料好靈、講嘢好直，同許嘉言之間好似有啲舊心結。"
          }
        }
      },
      "en": {
        "weekdays": [
          "Thu",
          "Fri",
          "Sat",
          "Sun",
          "Mon",
          "Tue",
          "Wed"
        ],
        "cities": {
          "香港": {
            "name": "Hong Kong",
            "districtSouth": "South Harbour District",
            "stationName": "Admiralty Interchange",
            "newsOutlet": "Harbour Express",
            "weathers": [
              "Cool & Cloudy 22°C",
              "Overcast / Showers 21°C",
              "Breezy Clouds 20°C",
              "Clearing 23°C",
              "Humid Grey 24°C",
              "Thunderstorms 20°C",
              "Dense Fog 19°C"
            ]
          },
          "台北": {
            "name": "Taipei",
            "districtSouth": "Da'an South",
            "stationName": "Taipei Main Line",
            "newsOutlet": "Metro Daily",
            "weathers": [
              "Cool & Cloudy 21°C",
              "Showers 20°C",
              "Monsoon Wind 19°C",
              "Clearing 22°C",
              "Drizzle 21°C",
              "Heavy Rain 18°C",
              "Light Fog 18°C"
            ]
          },
          "首爾": {
            "name": "Seoul",
            "districtSouth": "Gangnam South",
            "stationName": "Gangnam Transfer",
            "newsOutlet": "Seoul Dispatch",
            "weathers": [
              "Clear & Chilly 14°C",
              "Overcast 13°C",
              "Cold Breeze 11°C",
              "Crisp 12°C",
              "Cloudy 10°C",
              "Sudden Rain 9°C",
              "Thick Fog 8°C"
            ]
          },
          "東京": {
            "name": "Tokyo",
            "districtSouth": "Minato South",
            "stationName": "Shinjuku Central",
            "newsOutlet": "Tokyo Bulletin",
            "weathers": [
              "Autumn Clouds 17°C",
              "Light Rain 16°C",
              "Partly Cloudy 15°C",
              "Clear 18°C",
              "Cloudy 16°C",
              "Night Storm 14°C",
              "Mist 13°C"
            ]
          },
          "上海": {
            "name": "Shanghai",
            "districtSouth": "Xuhui South",
            "stationName": "People's Sq. Transfer",
            "newsOutlet": "Shanghai Wire",
            "weathers": [
              "Cloudy 19°C",
              "Showers 18°C",
              "Breezy 17°C",
              "Sunny Break 20°C",
              "Overcast 18°C",
              "Storms 16°C",
              "Night Mist 15°C"
            ]
          }
        },
        "jobs": {
          "上班族": "Office Worker",
          "自由設計師": "Freelance Designer",
          "物業與活動企劃": "Event Planner",
          "研究生": "Grad Student"
        },
        "relationships": {
          "single": "Single",
          "ambiguous": "Complicated",
          "dating": "In a Relationship",
          "breakup": "Recently Broke Up"
        },
        "npcs": {
          "lin_zhixia": {
            "name": "Lin Zhixia",
            "role": "Next-desk colleague · Coffee buddy",
            "profileBio": "Always remembers I take black coffee unsweetened. Gentle on the surface, yet goes startlingly quiet whenever she senses I'm hiding something."
          },
          "zhou_yuan": {
            "name": "Zhou Yuan",
            "role": "College best friend",
            "profileBio": "Known him over a decade. Loud-mouthed and skeptical, but never disappears when trouble hits. Lately seems tight on cash—laughs it off every time."
          },
          "xu_jiayan": {
            "name": "Xu Jiayan",
            "role": "Tech lead",
            "profileBio": "Crisp, brief, strictly professional. Hyper-sensitive to system anomalies. Rumor says he handled a sealed 2023 North Sector archive."
          },
          "sister_nian": {
            "name": "Nian",
            "role": "Younger sister · Near old home",
            "profileBio": "College student working part-time near our old neighborhood. Teases me endlessly, secretly worries whether I'm eating on time."
          },
          "dr_gu": {
            "name": "Dr. Gu Chen",
            "role": "ER doctor, St. Ann Hospital",
            "profileBio": "Met him during an insomnia visit. Calm and clinical—except whenever December 9, 2023 at the hospital comes up."
          },
          "reporter_song": {
            "name": "Song Qingwu",
            "role": "Urban-beat journalist",
            "profileBio": "Left a major paper after chasing the 1209 incident three years ago. Sharp tongue, deep contacts, and an unresolved grudge with Xu Jiayan."
          }
        }
      }
    },
    "day1TextMap": {
      "zh-HK": {
        "「你終於醒了。」": "「你終於醒咗啦。」",
        "「這已經是我第 {{attemptCount}} 次嘗試聯繫你。」": "「呢個已經係我第 {{attemptCount}} 次試下搵你。」",
        "「別急著封鎖我。這張照片還沒發生，但距離 12 月 9 日只剩七天。」": "「唔好急住 block 我住。呢張相啲嘢仲未發生，不過距離 12 月 9 號得返七日。」",
        "「你是誰？惡作劇找錯人了吧。」": "「你邊位呀？整蠱搵錯人啦。」",
        "「我沒有時間跟你開玩笑，{{playerName}}。」": "「我冇時間同你講笑，{{playerName}}。」",
        "「你怎麼會有這張合成照？」": "「你點會有呢張 P 圖嘅？」",
        "「合成？你放大看看照片上的時間戳，再看看 12 月 9 日還有幾天。」": "「P 圖？你放大睇下個時間戳，再數下距離 12 月 9 號仲有幾多日。」",
        "（已讀不回，沉默五秒）": "（已讀唔覆，靜咗五秒）",
        "「沉默解決不了任何事。這七天很短。」": "「唔出聲解決唔到任何嘢。呢七日好快過。」",
        "「為什麼說是第 {{attemptCount}} 次聯繫我？」": "「點解你話係第 {{attemptCount}} 次搵我？」",
        "「因為前 {{attemptCountMinus1}} 次，你不是把我當詐騙封鎖，就是問錯了問題。每次走到 12 月 9 日，訊號就會被切斷，我只能重新回到這個時間點。」": "「因為頭 {{attemptCountMinus1}} 次，你唔係當我詐騙 block 咗我，就係問錯問題。每次去到 12 月 9 號訊號就會斷，我只可以返嚟呢一點。」",
        "「因為 1209 靜默事故的通訊窗口極窄，前幾次發送都在封包校驗階段就中斷了。這次訊號勉強穩定，但留給我們的時間一樣只有七天。」": "「因為 1209 靜默事故嘅通訊窗口好窄，之前幾次喺驗證階段已經斷咗。今次勉強連得穩，但淨返時間一樣得七日。」",
        "「數據同步需要反覆校準。前幾次的干擾噪點太大，今晚是第一次訊號完整接通。別緊張，我接下來給你的每條資訊，都能幫你避開麻煩。」": "「數據同步要反覆校準。頭幾次干擾太大，今晚先係第一次完整通到。唔好緊張，跟住我俾你嘅資訊可以避開唔少麻煩。」",
        "「因為前面那麼多次我都失敗了……每次看著那個倒數歸零，我都快撐不住了。求你，這次至少聽我說完。」": "「因為前面咁多次我都失敗咗……每次睇住個倒數歸零我都就快頂唔住。求下你，今次聽我講埋先。」",
        "「因為過去幾次發送都被高層的過濾閘道攔截了。距離 2023/12/09 剛好滿三年，只有這個週期重疊窗口能把封包送進你的手機。」": "「因為以前幾次發送都俾高層過濾閘攔截咗。距離 2023/12/09 啱啱三年，得呢個重疊窗口先送得到入你部手機。」",
        "「你到底是誰？我們認識嗎？」": "「你到底係邊個？我哋識唔識？」",
        "「你現在聽了也不會信。我只說一件事——你床頭櫃最底層壓著一本沒寫完的筆記本，這件事連周予安都不知道。」": "「你而家聽咗都唔會信。我講一件事——你床頭櫃最底壓住本未寫完嘅筆記簿，連周予安都唔知。」",
        "「一個在 1209 事故裡活下來、並且查到你也在名單上的知情者。對了，你書架上那台舊型號隨身聽還在嗎？……算了，先專心處理明天的事。」": "「一個喺 1209 事故入面生存落嚟、又查到你喺名單上嘅知情者。對啦，你書架嗰部舊 Walkman 仲喺唔喺度？……算啦，搞掂聽日先。」",
        "「你可以把我當成一個……比你早看過劇本的旁觀者。我的名字不重要，重要的是我能幫你拿到你原本會錯過的東西。」": "「你可以當我係一個……早過你睇咗劇本嘅旁觀者。我叫咩名唔緊要，緊要係我幫到你攞返本應會錯過嘅嘢。」",
        "「我是個跟你一樣、只想在 12 月 9 日保住重要之人的普通人。我的名字不重要，重要的是我知道這七天會發生什麼。」": "「我同你一樣，淨係想喺 12 月 9 號保住緊要人嘅普通人。我叫咩名唔重要，重要係我知呢七日會發生咩事。」",
        "「一個七天後才敢站出來贖罪的知情者。三年前 1209 我選擇了沉默，這一次，我不想再讓無辜的人替這場掩蓋買單。」": "「一個七日後先敢企出嚟贖罪嘅知情者。三年前 1209 我揀咗收聲，今次唔想再有唔關事嘅人埋單。」",
        "「照片裡到底發生了什麼事？」": "「張相入面到底發生咗咩事？」",
        "「一場你以為只是普通日常，最後卻在 12 月 9 日徹底毀掉一切的意外。說太多會讓時間線提前崩潰。」": "「一場你以為好平常，結果喺 12 月 9 號摧毀晒一切嘅意外。講太多條時間線會提早冧。」",
        "「那是 12 月 9 日若不提前隔離干預就會發生的事故紀錄。我無法一次傳送全部檔案，只能分日引導你避開關鍵節點。」": "「嗰個係 12 月 9 號如果唔提早隔開就會發生嘅事故紀錄。我一次過傳唔晒，只可以逐日提醒你避開關鍵位。」",
        "「那是原始軌跡 T0 的終點。你不喜歡這個結局對吧？沒關係，從明天開始，我們一步一步把它換掉。」": "「嗰個係原始軌跡 T0 嘅終點。你唔鍾意呢個結局係咪？唔緊要，聽日起我哋一步步換走佢。」",
        "「那是 12 月 9 日如果不避開就會降臨的厄運……我看過太多人因為不信而後悔，你一定不想走到那一步。」": "「嗰個係 12 月 9 號唔避開就會出嘅事……我見過太多人因為唔信而後悔，你一定唔想行到嗰步。」",
        "「那是三年週期重疊後，1209 靜默事故再次啟動的結果。如果你按原本軌跡走，沒有人會記得那天發生過什麼。」": "「嗰個係三年重疊之後，1209 靜默事故再嚟一次嘅結果。照返原本咁行，到時冇人會記得嗰日發生過咩。」",
        "「我知道你現在半信半疑。給你一個證明——{{predictionText}}明天自己確認。凌晨三點再見。」": "「我知你而家半信半疑。俾個證明你——{{predictionText}}聽日自己對證。凌晨三點見。」",
        "無服務 — 訊號已於 03:04 切斷": "冇服務 — 訊號喺 03:04 斷咗",
        "地鐵停電預言": "地鐵停電預言",
        "『明天下午 14:20，{{city}}市中心地鐵線會因為訊號故障全線暫停 18 分鐘。』": "『聽日下晝 14:20，{{city}}市中心地鐵線會因為訊號故障成條停 18 分鐘。』",
        "好友遺失物品預言": "老友唔見嘢預言",
        "『明天早上，周予安會在公司樓下咖啡店弄丟他的門禁卡，還差點被主管罵。』": "『聽日朝早，周予安會喺公司樓下咖啡店唔見門禁卡，差啲俾老細鬧。』",
        "反常暴雨與車禍預言": "怪雨同撞車預言",
        "『天氣預報說明天大晴天，但明天傍晚 18:05 會突然下起暴雨，你家附近路口會有貨車急煞翻車。』": "『天文台話聽日好天，但傍晚 18:05 會突然落大雨，你屋企附近路口有架貨車急煞反車。』",
        "職場專案調動預言": "公司調位預言",
        "『明天上午十點，許嘉言會突然被調去接手一個叫「北區舊檔案重整」的臨時專案。』": "『聽朝十點，許嘉言會突然俾人調去跟「北區舊檔案重整」呢個臨時項目。』",
        "待明天（Day 2）查證新聞與好友動態。": "等聽日（Day 2）睇新聞同朋友動態對數。",
        "點擊『訊息』查看未知聯絡人傳來的凌晨三點消息。": "撳『訊息』睇下未知聯絡人凌晨三點傳咗咩嚟。",
        "03:00 訊號已斷開，可檢查相簿與備忘錄後進入白天": "03:00 斷咗線，可以睇埋相簿同備忘錄先去天光",
        "昨晚的未知聯絡人留下了一則明日預言與一張未來照片。檢查完畢後可迎接 Day 1 白天。": "尋晚個未知聯絡人留低咗個聽日預言同張奇怪相，睇完就可以入 Day 1 日頭。",
        "已完成今日日常互動，可推進至 Day 2": "今日傾完偈啦，可以去 Day 2",
        "你用輪迴直覺逼出了對方的脫稿反應。檢查完相簿與備忘錄後即可迎接 Day 1 白天。": "你憑輪迴直覺逼到對方講漏咗嘴。睇完相簿同備忘錄就可以入 Day 1 日頭。",
        "擺在木桌上的身分證與房門鑰匙特寫。證件上印著你的姓名與照片，右上角卻壓著極小的浮水印：COPY_02 — 替換完成。": "擺喺木枱面嘅身分證同屋企鎖匙特寫。證件印住你個名同相，不過右上角壓住粒超細水印：COPY_02 — 替換完成。",
        "放大檢視證件旁的鑰匙齒痕，與你口袋裡的家門鑰匙完全一致，金屬表面卻像剛配好的複製品。": "放大睇隔離條鎖匙啲齒痕，同你袋入面嗰條完全一樣，但金屬面新到好似啱啱配出嚟。",
        "週末下午在巷口咖啡店隨手拍的熱拿鐵。那時候還以為這只是一個普通秋天。": "週末下晝喺街口咖啡店求其影嘅熱拿鐵。嗰陣仲以為只係個普通秋天。",
        "舊家陽台回憶": "舊屋露台回憶",
        "泛黃的童年合照。你和妹妹阿念站在舊家陽台花盆旁笑得很開心，陽光把兩個人的影子拉得很長。（相簿翻頁處，2022 與 2024 年之間留著一道整齊的美工刀割痕，但前後紙頁都乾爽無發霉。）": "發黃嘅童年合照。你同細妹阿念企喺舊屋露台花盆隔離笑得好開心，太陽將兩個人嘅影拉到好長。（相簿 2022 同 2024 年之間有道齊口𠝹刀痕，但前後紙頁全部乾爽冇發霉。）",
        "照片裡的舊家陽台陽光刺眼，相簿 2022 與 2024 年之間留有一道整齊的美工刀割痕，像是有人刻意撕走了中間那一年的頁面。": "相入面舊屋露台個太陽好刺眼，2022 同 2024 年中間有道齊口𠝹痕，好似有人特登撕走咗中間嗰一年。",
        "剛翻到這張我們小時候在舊家陽台的合照，超懷念的！": "啱啱搵返呢張細個喺舊屋露台影嘅相，好懷念呀！",
        "窗外天亮了。相簿最近項目裡憑空多出一張不屬於昨晚的照片，先翻看『相簿』詳情，再回朋友們的訊息。": "出面天光啦。相簿最近項目無啦啦多咗張唔係尋晚影嘅相，睇下『相簿』詳情，再覆啲朋友 msg 啦。",
        "鬧鐘響過八點半。冷氣早停了，窗外街車聲和平常一樣。可你解鎖手機時卻發現——昨晚根本沒碰過相機，相簿最頂端卻安靜躺著一張來歷不明的照片。\n\n趁天亮，先打開『相簿』看看它的檔案詳情，也許能查出到底是哪台裝置塞進來的。": "鬧鐘響過八點半。冷氣一早停咗，出面車聲和平時一樣。但一解鎖部機——尋晚根本冇開過相機，相簿最頂卻靜靜地多咗張唔知邊度嚟嘅相。\n\n趁天光，開『相簿』睇下個檔案詳情，話唔定查到係邊部機塞入嚟。",
        "科技與通訊觀察": "科技通訊觀察",
        "{{city}}十二月初氣溫轉涼，氣象台預報未來三日以晴到多雲為主": "{{city}}十二月初轉涼，天文台預測未來三日晴至多雲",
        "受乾燥氣流影響，{{city}}市區早晚溫差略大，市民外出建議攜帶薄外套。": "受乾燥氣流影響，{{city}}早晚溫差幾大，出街記得帶件薄外套。",
        "多家本地電信商回應深夜短暫訊號波動：屬例行基站維護": "多間電訊商回應半夜短暫斷線：話係例行維護",
        "昨晚凌晨三點前後有零星用戶反映手機短暫無服務。有網友翻出 2023 年 12 月 9 日亦曾出現類似三分鐘訊號靜默，電信商未予置評。": "尋晚三點前後有唔少人話部機突然冇服務。有網民搵返 2023 年 12 月 9 號都試過類似三分鐘靜默，電訊商暫時冇回應。",
        "整理上月資料交給許嘉言": "執好上個月資料交俾許嘉言",
        "公司／遠端": "公司／WFH",
        "月薪入帳 — 企業營運部": "出糧 — 企業營運部",
        "便利店午餐與咖啡": "便利店午餐同咖啡",
        "專案尾款 — 視覺設計委託": "尾數 — 視覺設計委託",
        "咖啡館工作位消費": "Cafe 坐低做嘢",
        "月薪入帳 — 綜合項目策劃部": "出糧 — 綜合項目策劃部",
        "場地勘查交通與簡餐": "睇場車錢同簡餐",
        "研究助學津貼": "研究助學津貼",
        "校園餐廳與影印費": "飯堂同影印費",
        "Day 1 ・ 22:30 ・ {{city}}某公寓書房": "Day 1 ・ 22:30 ・ {{city}}某間屋書房",
        "螢幕幽暗的光映在許嘉言平靜的臉上。他盯著一份內部伺服器日誌，眉頭罕見地皺了起來——昨晚凌晨 03:00 整，公司的區域網路與基地台紀錄裡，出現了一個不存在任何電信商編號的封包，收件終端指向 {{playerName}} 的手機。封包標頭的編碼格式，與三年前 2023 年 12 月 9 日那份被封存的報告一模一樣。": "個芒暗暗地照住許嘉言塊面。佢望住份內部日誌罕見地皺起眉頭——尋晚凌晨 03:00 整，公司內網同基站紀錄多咗個冇任何電訊商編號嘅封包，收件終端指住 {{playerName}} 部手機。個標頭格式，同三年前 2023 年 12 月 9 號份封存報告一模一樣。",
        "「早安，昨晚又熬夜了嗎？我凌晨帶家裡領養的那隻橘貓去急診，回來時看到你三點多還顯示在線上。」": "「早晨，尋晚又捱夜呀？我凌晨帶隻橘貓睇急診，返到嚟見你三點幾仲在線。」",
        "「還好醫生說牠只是吃太急腸胃炎，現在已經乖乖在窩裡睡著了。」": "「好彩醫生話佢食得太急腸胃炎，而家乖乖哋瞓緊。」",
        "「辛苦你了，貓咪沒事就好！我也是一時失眠。」": "「辛苦晒，隻貓冇事就好！我都係一時訓唔著。」",
        "「謝謝關心呀，你今天也記得找時間補眠喔。」": "「多謝關心呀，你今日記得搵時間補下眠。」",
        "「沒事就好，你半夜一個人跑急診也早點休息吧。」": "「冇事就好，你半夜一個去急診都早啲唞啦。」",
        "「嗯，剛泡了杯熱洋甘菊茶，有空再聊。」": "「嗯，啱啱沖咗杯洋甘菊茶，得閒再傾。」",
        "「早安！昨天傍晚下班我一個人去海傍散步看渡輪，順手幫你帶了杯不加糖的深焙黑咖啡放桌上。你以前不是最愛北街口那家烘焙坊的豆子嗎？……啊，我忘記那家三年前冬天就收掉了。」": "「早晨！尋晚放工我行海傍睇渡輪，順手買咗杯走糖黑啡放你枱面。你以前唔係最鍾意北街口嗰間嘅豆咩？……啊，唔記得佢三年前冬天執咗。」",
        "「話說你昨晚很晚才睡嗎？半夜三點多好像看到你上線了一下。」": "「話說你尋晚好夜瞓？三點幾好似見你上咗一陣線。」",
        "「海傍晚上風很大吧，下次想去散步可以叫我一起。」": "「海傍夜晚好大風喎，下次想行可以叫埋我。」",
        "「好呀！那我下次提前發訊息給你。」": "「好呀！下次我早啲 msg 你。」",
        "「昨晚醒了一下看時間而已，沒什麼事。」": "「尋晚醒一醒睇下幾點啫，冇咩事。」",
        "「……嗯，最近氣溫降了，半夜起來別著涼喔。」": "「……嗯，最近凍咗，半夜起身唔好凍親。」",
        "「早安，剛進公司就被通知我們組又要調動主管，大家一早就人心惶惶的……先幫你泡了不加糖的熱黑咖啡，你以前總嫌北街口那家關掉之後再也喝不到這個味道——咦，我好像記岔了，當我沒說。」": "「早晨，一返到公司就聽講又要換阿頭，成組都慌慌張張……沖定杯走糖熱黑啡俾你，你以前成日話北街口執咗就飲唔返呢個味——咦，我可能記錯，當我冇講。」",
        "「對了，你昨晚三點多還醒著嗎？該不會也在煩工作的事吧？」": "「係啦，你尋晚三點幾仲未瞓？唔通都煩緊工？」",
        "「人事變動最磨人了，下班想吐槽隨時打給我。」": "「換老細最煩人，放工想呻隨時搵我。」",
        "「有你這句話就安心多了，等我撐過今天！」": "「有你呢句就安心好多，等我頂埋今日！」",
        "「先觀望一下吧，別太快給自己壓力。」": "「睇定啲先啦，唔好咁快俾自己壓力。」",
        "「嗯，希望不要影響到我手上的專案就好。」": "「嗯，希望唔會搞到我手上嗰單嘢啦。」",
        "「救命，我樓上昨晚半夜兩點多一直傳來『答、答、答』掉彈珠的聲音，吵到我差點衝上去按門鈴！」": "「救命，樓上尋晚兩點幾一直『嗒、嗒、嗒』跌波子咁聲，嘈到我差啲衝上去撳鐘！」",
        "「中午要不要一起叫外賣？我記得你不吃香菜，這次保證不會點錯。」": "「晏晝一齊叫外賣？我記得你唔食芫荽，今次實唔會叫錯。」",
        "「聽說那是老建築水管熱脹冷縮啦。外賣幫我點份少冰黑咖啡。」": "「聽講舊樓啲喉管熱脹冷縮咋。外賣幫我加杯少冰黑啡。」",
        "「原來如此，嚇我一跳！行，黑咖啡不加糖，老樣子交給我。」": "「原來係咁，嚇死我！得，走糖黑啡交俾我。」",
        "「我昨晚也沒睡好，外賣你決定就好。」": "「我尋晚都冇瞓好，外賣你決定啦。」",
        "「收到，午休記得補個眠啊。」": "「收到，晏晝記得補下眠啊。」",
        "「炫耀一下，我昨晚在二手網站撿漏收到一台九成新的底片相機！打算週末去拍街景。」": "「威威先，尋晚喺二手網執到部九成新菲林機！諗住週末去影街景。」",
        "「中午一起吃飯嗎？我記得你喝咖啡不加糖、吃麵不加香菜，今天我請飲料！」": "「晏晝一齊食飯？我記得你啡走糖、麵走芫荽，今日嘢飲我請！」",
        "「可以啊，洗出底片記得給我看看，順便幫我點杯無糖美式。」": "「得呀，曬咗相記得俾我睇，順便幫我叫杯無糖美式。」",
        "「一言為定，拍壞了別笑我啊！」": "「講定啦，影衰咗唔好笑我啊！」",
        "「你又亂花錢了，中午隨便吃點吧。」": "「你又亂使錢，晏晝求其食啲啦。」",
        "「這叫投資興趣懂不懂！中午見。」": "「呢啲叫投資興趣識唔識！晏晝見。」",
        "「崩潰，昨晚熬夜看球賽結果補時階段被絕殺，我跟同事打賭的那頓宵夜飛了！對了最近一變天我車尾箱老泛出一股淡淡的燒焦塑膠味，洗車行都找不出源頭……」": "「崩潰，尋晚睇波補時俾人絕殺，同同事賭嗰餐宵夜飛咗！係啦最近轉天氣我車尾箱成日有陣燒膠味，洗車都搵唔到源頭……」",
        "「話說你臉色看起來比我還慘，中午要不要一起叫外賣順便聊聊？」": "「話時話你塊面仲殘過我，晏晝一齊叫外賣傾下？」",
        "「哈哈活該，外賣記得幫我備註不加香菜，我昨晚收到怪簡訊沒睡好。」": "「哈哈抵死，記得走芫荽，我尋晚收到怪 msg 冇瞓好。」",
        "「現在詐騙簡訊花樣超多，直接無視啦！中午見。」": "「而家啲呃人 msg 好多花臣，唔好理佢啦！晏晝見。」",
        "「沒事，單純失眠而已，外賣你點吧。」": "「冇事，單純失眠啫，你點啦。」",
        "「行，老樣子不加香菜、黑咖啡不加糖，搞定！」": "「得，照舊走芫荽、黑啡走糖，搞掂！」",
        "「早。下午三點前把上個月的資料整理好傳給我。另外，最近{{city}}這邊內網老是出現異常登入紀錄，你自己的帳號密碼記得改複雜一點。」": "「早晨。下晝三點前執好上個月資料 send 俾我。另外最近{{city}}內網成日有異常登入，自己個密碼記得改複雜啲。」",
        "「收到，三點前整理完發你。帳號我也會檢查一下。」": "「收到，三點前整好 send 你，戶口我都會睇睇。」",
        "「嗯。如果手機出現不明登入提醒，截圖留存。」": "「嗯。如果部機彈咩唔明登入提示，cap 圖留底。」",
        "「好的，我下午處理。」": "「好，我下晝搞。」",
        "「收到。」": "「收到。」",
        "「早。上個月的報表下午三點前發我。順便問一句，你最近有得罪什麼人嗎？我昨晚在公司樓下咖啡廳遇到一個陌生人，一直盯著我看，還突然問起你的名字。」": "「早晨。上月報表三點前俾我。順口問句，最近有冇得罪人？尋晚喺公司樓下 cafe 撞到個陌生人，死望住我仲問起你個名。」",
        "「陌生人問起我？他長什麼樣子？報表我會準時交。」": "「陌生人問我？佢咩樣？報表我準時交。」",
        "「戴著帽簷很低的鴨舌帽，沒等我反問就走了。你自己多留意周圍。」": "「戴住頂壓到好低嘅 cap 帽，我未嚟得及問就走咗。你自己小心周圍。」",
        "「應該是我以前的客戶吧，報表三點前給您。」": "「應該以前啲客嚟嘅，三點前俾你。」",
        "「希望如此。自己注意安全。」": "「希望係啦。自己小心。」",
        "「早。下午三點前把上月資料發我。另外，這件事先別外傳——我最近在考慮年底離職換個環境，這兩週會陸續把幾個重要窗口交接給你。」": "「早晨。三點前交資料。呢單唔好周圍講——我諗緊年尾辭職轉環境，呢兩星期會慢慢交接幾個重要窗口俾你。」",
        "「這麼突然？不管怎麼樣我都會配合交接，三點前先把資料發你。」": "「咁突然？唔理點我都配合交接，三點前交資料先。」",
        "「嗯，你做事還算細心，交給你我比較放心。」": "「嗯，你做嘢算細心，交俾你我放心啲。」",
        "「明白了，我會保密並準時交資料。」": "「明白，我會守密準時交。」",
        "「好。」": "「好。」",
        "「哥！我剛回舊家幫媽整理陽台，在書架底層翻到一本以前的舊相簿，陽光把那張照片邊邊曬得超黃哈哈哈！」": "「哥！啱啱返舊屋幫媽執露台，喺書架底搵到本舊相簿，啲太陽曬到張相邊黃晒哈哈哈！」",
        "「你這週末有空回來吃飯嗎？我想順便拿給你看。」": "「週末有冇空返嚟食飯？我想順便拎俾你睇。」",
        "「別亂塞回去弄丟了！週末我盡量排時間回去，順便帶你愛吃的泡芙。」": "「唔好亂塞整唔見呀！週末我盡量返，帶埋你鍾意嘅泡芙。」",
        "「耶！就知道哥最好了，我幫你把相簿收好放回原位！」": "「正呀！知你最好啦，幫你收好放返原位！」",
        "「居然還留著……這週有點忙，下週再回去吧。」": "「竟然仲留住……呢個禮拜有啲忙，下個禮拜先返啦。」",
        "「好吧，你自己在外頭記得按時吃飯喔。」": "「好啦，自己出面記得準時食飯。」",
        "「哥，我剛在學校切水果差點劃到手，嚇了我一大跳……還好沒事。」": "「哥，啱啱喺學校切生果差啲鎅親手，嚇死我……好彩冇事。」",
        "「你最近工作那麼忙，在外面一定要注意安全、別再老是熬夜喔！」": "「你最近做嘢咁忙，出面要小心唔好成日捱夜呀！」",
        "「切水果專心點，別毛手毛腳的。我這邊沒事，放心。」": "「切嘢專心啲啦。我呢邊冇事，放心。」",
        "「知道啦老哥～你最近別老是熬夜喔！」": "「知啦老哥～唔好成日捱夜呀！」",
        "「沒事就好，你在學校自己小心。」": "「冇事就好，喺學校小心啲。」",
        "「好喔，週末見！」": "「好呀，週末見！」",
        "「哥！媽燉了蘿蔔排骨湯讓我問你今晚回不回來喝？她說你最近好像都沒好好回家吃飯。」": "「哥！媽煲咗蘿蔔排骨湯問你今晚返唔返去飲？佢話你排成日冇返屋企食飯。」",
        "「今晚加班先不回去了，幫我跟媽說週末一定回去喝。」": "「今晚 OT 唔返啦，幫我同媽講週末一定返去飲。」",
        "「好滴，我幫你轉達！別太晚睡喔哥。」": "「收到，幫你講！唔好咁夜瞓呀哥。」",
        "「收到，最近事比較多，晚點再聯絡。」": "「收到，最近多嘢搞，遲啲再搵你。」",
        "「嗯嗯，哥你聲音聽起來好累，早點休息。」": "「嗯嗯，你聽落好攰，早啲唞啦。」",
        "「{{playerName}}，我是聖安醫院的顧沉。診所覆診單提醒你上次開的助眠藥快吃完了，這兩週凌晨醒來的次數有減少嗎？」": "「{{playerName}}，我係聖安醫院嘅顧沉。覆診單提你上次隻安眠藥差唔多食晒，呢兩星期半夜醒有冇少啲？」",
        "「顧醫生早，最近反而老在凌晨三點醒來，還收到很怪的訊息。」": "「顧醫生早晨，最近反而次次三點醒，仲收到怪 msg。」",
        "「長期睡眠剝奪有時會出現連續 18 分鐘無深層腦波——抱歉，口誤，我是說深層睡眠週期中斷。先別過度緊張，紀錄好時間，下次回診我們再看。」": "「長期唔夠瞓有時會出現連續 18 分鐘冇深層腦波——唔好意思，講錯，係深層睡眠中斷。唔好太緊張，記低時間，覆診再睇。」",
        "「還算穩定，謝謝顧醫生提醒。」": "「算穩定啦，多謝醫生提我。」",
        "「那就好。盡量避免睡前長時間盯著手機藍光。」": "「咁就好。瞓前盡量少啲睇手機藍光。」",
        "「早安，{{playerName}}。年底門診失眠患者激增，提醒你若最近工作壓力大，出現輕微耳鳴或時間錯覺先別自己嚇自己，隨時可以回聖安醫院複診。」": "「早晨，{{playerName}}。年尾失眠病人多咗好多，壓力大有輕微耳鳴或者時間錯覺唔好嚇親自己，隨時返聖安覆診。」",
        "「謝謝顧醫生，最近確實有點耳鳴，有空我去掛號。」": "「多謝醫生，最近真係有啲耳鳴，得閒去掛號。」",
        "「好，規律作息最重要。」": "「好，作息規律最緊要。」",
        "「{{playerName}}，剛下大夜班順手回訪一下近況。對了，你這陣子如果晚上收到奇怪的推銷或惡作劇訊息，記得直接開勿擾模式，睡眠比什麼都重要。」": "「{{playerName}}，啱啱收夜班順手問下你。夜晚收到咩怪推銷或者整蠱 msg 記得開勿擾，瞓夠最緊要。」",
        "「顧醫生辛苦了，我會注意休息。」": "「醫生辛苦晒，我會多唞。」",
        "「嗯，有狀況再訊息我。」": "「嗯，唔妥再 msg 我。」",
        "「哈囉 {{playerName}}，我是獨立記者宋清霧，之前採訪行業專題時交換過聯絡方式。順口打聽一下，你跟許嘉言同組吧？他最近有沒有在翻三年前北區的舊檔案？」": "「哈囉 {{playerName}}，我係獨立記者宋清霧，之前做專題換過電話。問句，你同許嘉言同組？佢最近有冇翻三年前北區啲舊檔？」",
        "「宋記者好，沒聽前輩提過北區舊檔案，你在查什麼專題嗎？」": "「宋記者好，未聽前輩講過北區舊檔，你查緊咩專題？」",
        "「一點 2023 年 12 月 9 日被壓下來的舊事罷了。如果你手機或公司最近遇到什麼『官方不肯承認的怪事』，隨時賣我個消息。」": "「啲 2023 年 12 月 9 號俾人撳住嘅舊料啫。你部機或者公司有咩官方唔認嘅怪事，隨時放料俾我。」",
        "「抱歉，公司內部資料我不方便透露。」": "「唔好意思，公司內部嘢唔方便講。」",
        "「口風這麼緊，果然跟許嘉言一個樣。行吧，有需要輿論幫忙的時候再找我。」": "「把口咁密，同許嘉言一樣。得啦，需要輿論幫手再搵我。」",
        "「嗨 {{playerName}}，我是宋清霧。昨晚凌晨三點{{city}}多處基站短暫失聯，電信商說是例行維護——我一個字都不信。你昨晚沒收到什麼怪東西吧？」": "「嗨 {{playerName}}，我係宋清霧。尋晚凌晨三點{{city}}幾個基站斷咗線，電訊商話維護——我一個字都唔信。你尋晚冇收到咩怪嘢？」",
        "「你為什麼特別盯著昨晚凌晨三點？」": "「點解你特別睇實尋晚凌晨三點？」",
        "「因為三年前 2023/12/09 凌晨三點也發生過一模一樣的訊號靜默。保持聯絡，直覺告訴我這週會有大新聞。」": "「因為三年前 2023/12/09 凌晨三點一樣試過訊號靜默。保持聯絡，呢個禮拜應該有大新聞。」",
        "「我睡死了沒注意。」": "「我瞓死咗唔覺。」",
        "「真羨慕你睡得著。有風吹草動記得找我。」": "「羨慕你瞓得著。有啲咩動靜記得搵我。」",
        "「{{playerName}}，剛才在新聞資料室翻到 2023 年 12 月的一份空白剪報，上面連記者署名都被抹掉了。有時候覺得這行最恐怖的不是查不到料，而是凌晨兩點半把頭版都排好了，最後卻自己按了刪除鍵。……算了，說點別的，你身邊最近有沒有覺得時間怪怪的？」": "「{{playerName}}，啱啱喺資料室搵到份 2023 年 12 月空白剪報，連個記者名都冇埋。做呢行最恐怖唔係搵唔到料，係凌晨兩點半排好頭版，最後自己撳咗刪除。……算啦講第二啲，你覺得最近時間怪唔怪？」",
        "「聽起來很像都市傳說，但你查到什麼可以跟我分享嗎？」": "「聽落好似都市傳說，查到咩可以話我知？」",
        "「情報要等價交換喔。等哪天你手上有猛料，我們坐下來慢慢談。」": "「料要等價交換㗎。等你手頭有猛料，坐低慢慢傾。」",
        "「對了，這週六晚上你有空嗎？我想帶你去{{districtSouth}}那家新開的爵士餐酒館，聽說位子難訂到要排一個月呢。」": "「對啦，今個禮拜六晚得唔得閒？想帶你去{{districtSouth}}嗰間新開爵士餐酒館，話好難book。」",
        "城南爵士餐酒館晚餐（林知夏）": "城南爵士餐酒館晚飯（林知夏）",
        "林知夏": "林知夏",
        "2 小時前": "2 粒鐘前",
        "終於搶到城南爵士餐酒館的預約名額！希望這週六晚上不要下雨。": "終於 book 到城南爵士餐酒館！希望禮拜六晚唔好落雨。",
        "周予安：哇，聽說那家超難訂！": "周予安：嘩，聽講超難 book！",
        "小晴：求分享探店照片～": "小晴：到時影多啲相～",
        "「另外先說一聲，舊檔案室核對出少了一份 2023 年 12 月的卷宗。這週六傍晚你陪我去舊商廈八樓再清點一次。」": "「另外講聲，舊檔案室唔見咗份 2023 年 12 月卷宗。禮拜六傍晚陪我去舊商廈八樓點多一次。」",
        "舊商廈八樓檔案室盤點（許嘉言）": "舊商廈八樓點檔案（許嘉言）",
        "{{city}}舊商業大廈 8F": "{{city}}舊商業大廈 8F",
        "都會老建築紀錄": "城市舊樓紀錄",
        "3 小時前": "3 粒鐘前",
        "聽說市中心那棟建於八零年代的舊商廈下個月要翻新電力系統，最近電梯老是卡頓，晚上去加班的人記得走樓梯。": "聽講市中心棟八十年代舊商廈下個月整電，最近部𨋢成日窒，夜晚 OT 記得行樓梯。",
        "上班族阿明：上禮拜才閃過一次燈超嚇人": "阿明：上禮拜閃咗一次燈嚇死",
        "小雯：八樓檔案室冷氣聲音超大": "小雯：八樓冷氣勁嘈",
        "「週六下午有份急件合約要人搭渡輪過海到對岸碼頭簽收，我先暫定派你去，幫我空出下午那段時間。」": "「禮拜六下晝有份急合約要坐船過對岸碼頭簽，暫定派你去，留定時間。」",
        "過海碼頭交接緊急合約（許嘉言指派）": "過海碼頭交收急合約（許嘉言派）",
        "{{city}}西岸渡輪碼頭": "{{city}}西岸渡輪碼頭",
        "整理搬家紙箱翻出一堆以前的舊物，突然覺得心裡空空的……這週末有人有空陪我喝杯熱茶嗎。": "執搬屋紙箱搵到好多舊嘢，突然覺得心空落落……週末有冇人陪我飲杯熱茶。",
        "小晴：搬家真的最容易感傷，抱抱！": "小晴：搬屋係易感觸，抱抱！",
        "周予安：需要搬重物再叫我": "周予安：要搬嘢叫我",
        "「對了，大學同系的阿豪這週六晚上辦婚前派對，指名要拉你去喝兩杯，你可不准放我飛機啊。」": "「係啦，大學阿豪禮拜六晚搞婚前派對，指定要拉你去飲兩杯，唔準放我飛機呀。」",
        "舊同學婚前派對（周予安同行）": "舊同學婚前派對（同周予安）",
        "{{city}}中環樓上酒吧": "{{city}}中環樓上酒吧",
        "周予安": "周予安",
        "阿豪居然都要結婚了，週六婚前派對準備把大學那幫老同學全部叫出來重聚！": "阿豪竟然要結婚啦，禮拜六約齊班大學老友重聚！",
        "阿豪：週六不醉不歸！": "阿豪：禮拜六唔醉唔歸！",
        "小琪：好久沒見大家了": "小琪：好耐冇見晒班人",
        "「哥，你家那棟大樓最近是不是換了新保安？我剛聽朋友說前幾天有人半夜在樓梯間看到沒登記的外人。」": "「哥，你大廈最近係咪換咗新看更？聽講前幾日有人半夜喺樓梯見過唔係住客嘅人。」",
        "管理處提醒：晚間大堂門禁例行檢修": "管理處通告：今晚大堂門禁檢查",
        "住處大堂": "屋苑大堂",
        "北區住戶互助群": "北區街坊谷",
        "40 分鐘前": "40 分鐘前",
        "最近晚上收快遞要留意一下，有住戶反映門口出現沒貼快遞單的牛皮紙袋，保安查監控居然剛好斷訊兩分鐘……": "最近夜晚收件小心啲，有人門口多咗個冇運單嘅牛皮紙袋，看更睇 CCTV 竟然啱啱黑屏兩分鐘……",
        "鄰居：太毛了吧，是惡作劇嗎？": "街坊：好得人驚，惡作劇嚟？",
        "「對了兄弟，你最近網銀有沒有收到什麼莫名其妙的簡訊驗證碼？我昨天莫名收到一封境外登入提醒，嚇得我趕緊改密碼。」": "「對啦兄弟，最近銀行有冇彈啲怪驗證碼？尋晚收到封境外登入提醒，嚇到我即刻轉密碼。」",
        "銀行信用卡帳單結算日": "信用卡截數日",
        "線上銀行": "網上銀行",
        "財經速報": "財經快訊",
        "1 小時前": "1 粒鐘前",
        "【資安提醒】近期出現多起來源標註『N-1209』之異常測試入帳，警方呼籲市民切勿私下轉出不明款項，以免觸發洗錢凍結。": "【資安提醒】最近有多宗寫住『N-1209』嘅怪入數，警方叫市民唔好亂轉走，免得俾銀行鎖戶口。",
        "網友：天上掉下來的三萬塊誰敢動啊？": "網民：無啦啦多三萬蚊邊個敢郁呀？",
        "「{{playerName}}，這幾天如果覺得記憶偶爾斷片、或者突然記不起剛剛去過哪裡，別硬撐，記得跟我說一聲。」": "「{{playerName}}，呢幾日若果覺得偶爾斷片，或者突然唔記得啱啱去過邊，唔好死頂，話我知。」",
        "（空白時段 — 14:00 至 16:00 無行程紀錄）": "（空白時段 — 14:00 至 16:00 冇行程）",
        "未知": "未知",
        "聖安醫院醫護匿名版": "聖安醫護匿名版",
        "最近夜班走廊 B1 儲物區燈光老是閃，今天下午還看到有人拿著過期訪客證匆匆跑出去……": "最近夜班 B1 走廊盞燈成日閃，今晏仲見到有人揸張過期訪客證衝出去……",
        "護理師：該不會又是 1209 那區吧？": "護士：唔通又係 1209 嗰邊？",
        "「{{playerName}}，今天手機一直跳出奇怪的匿名群組邀請連結，我直接刪掉了，你也別亂點喔。」": "「{{playerName}}，今日部機係咁彈怪匿名谷邀請，我直接刪咗，你都唔好亂撳。」",
        "社群匿名爆料熱搜預警": "匿名爆料熱搜提醒",
        "動態牆 / 匿名群組": "動態牆 / 匿名谷",
        "吃瓜匿名牆": "食花生匿名牆",
        "25 分鐘前": "25 分鐘前",
        "聽說這週有人準備把三年前 1209 靜默案的內部名單直接丟上群組，點名好幾個當年的知情者……": "聽講呢個禮拜有人打算將三年前 1209 內部名單放上谷，點埋當年幾個知情者名……",
        "網友：真的假的？卡一個吃瓜！": "網民：真定假？留名睇戲！"
      },
      "en": {
        "「你終於醒了。」": "\"You're finally awake.\"",
        "「這已經是我第 {{attemptCount}} 次嘗試聯繫你。」": "\"This is attempt #{{attemptCount}} to reach you.\"",
        "「別急著封鎖我。這張照片還沒發生，但距離 12 月 9 日只剩七天。」": "\"Don't block me yet. This photo hasn't happened—and December 9 is only seven days away.\"",
        "「你是誰？惡作劇找錯人了吧。」": "\"Who is this? Wrong number for a prank.\"",
        "「我沒有時間跟你開玩笑，{{playerName}}。」": "\"I don't have time for jokes, {{playerName}}.\"",
        "「你怎麼會有這張合成照？」": "\"Where did you get this doctored photo?\"",
        "「合成？你放大看看照片上的時間戳，再看看 12 月 9 日還有幾天。」": "\"Doctored? Zoom in on the timestamp—then count how many days remain until December 9.\"",
        "（已讀不回，沉默五秒）": "(Read. Stay silent for five seconds.)",
        "「沉默解決不了任何事。這七天很短。」": "\"Silence won't fix this. Seven days go fast.\"",
        "「為什麼說是第 {{attemptCount}} 次聯繫我？」": "\"Why do you say this is attempt #{{attemptCount}}?\"",
        "「因為前 {{attemptCountMinus1}} 次，你不是把我當詐騙封鎖，就是問錯了問題。每次走到 12 月 9 日，訊號就會被切斷，我只能重新回到這個時間點。」": "\"Because the last {{attemptCountMinus1}} times you either blocked me as spam or asked the wrong question. Every time December 9 arrives, the link cuts and I fall back here.\"",
        "「因為 1209 靜默事故的通訊窗口極窄，前幾次發送都在封包校驗階段就中斷了。這次訊號勉強穩定，但留給我們的時間一樣只有七天。」": "\"The transmission window from the 1209 blackout is razor-thin. Previous packets died in handshake. This signal barely holds—still only seven days.\"",
        "「數據同步需要反覆校準。前幾次的干擾噪點太大，今晚是第一次訊號完整接通。別緊張，我接下來給你的每條資訊，都能幫你避開麻煩。」": "\"Data sync takes calibration. Interference ruined earlier runs; tonight is the first clean link. Stay calm—everything I send helps you dodge trouble.\"",
        "「因為前面那麼多次我都失敗了……每次看著那個倒數歸零，我都快撐不住了。求你，這次至少聽我說完。」": "\"Because I failed all those times before... Watching that countdown hit zero breaks me every loop. Please, just listen to me this once.\"",
        "「因為過去幾次發送都被高層的過濾閘道攔截了。距離 2023/12/09 剛好滿三年，只有這個週期重疊窗口能把封包送進你的手機。」": "\"Because previous relays were stopped by upper-level filters. Exactly three years after 2023/12/09, this overlap window is the only way through.\"",
        "「你到底是誰？我們認識嗎？」": "\"Who are you really? Do we know each other?\"",
        "「你現在聽了也不會信。我只說一件事——你床頭櫃最底層壓著一本沒寫完的筆記本，這件事連周予安都不知道。」": "\"You wouldn't believe me yet. I'll say one thing: buried at the bottom of your nightstand is an unfinished notebook. Even Zhou Yuan doesn't know about it.\"",
        "「一個在 1209 事故裡活下來、並且查到你也在名單上的知情者。對了，你書架上那台舊型號隨身聽還在嗎？……算了，先專心處理明天的事。」": "\"Someone who survived 1209 and found your name on the list. By the way, is that old portable player still on your shelf?... Never mind. Focus on tomorrow.\"",
        "「你可以把我當成一個……比你早看過劇本的旁觀者。我的名字不重要，重要的是我能幫你拿到你原本會錯過的東西。」": "\"Think of me as an observer who read the script ahead of you. My name doesn't matter—what matters is getting you what you'd otherwise miss.\"",
        "「我是個跟你一樣、只想在 12 月 9 日保住重要之人的普通人。我的名字不重要，重要的是我知道這七天會發生什麼。」": "\"Just an ordinary person trying to keep someone precious alive on December 9. My name doesn't matter; what's coming in seven days does.\"",
        "「一個七天後才敢站出來贖罪的知情者。三年前 1209 我選擇了沉默，這一次，我不想再讓無辜的人替這場掩蓋買單。」": "\"An insider who only found courage seven days from now. Three years ago I stayed silent about 1209. This time, nobody innocent pays for that cover-up.\"",
        "「照片裡到底發生了什麼事？」": "\"What happened in that photo?\"",
        "「一場你以為只是普通日常，最後卻在 12 月 9 日徹底毀掉一切的意外。說太多會讓時間線提前崩潰。」": "\"An accident that looked like an ordinary day until it shattered everything on December 9. Saying more collapses the timeline early.\"",
        "「那是 12 月 9 日若不提前隔離干預就會發生的事故紀錄。我無法一次傳送全部檔案，只能分日引導你避開關鍵節點。」": "\"A record of what happens on December 9 without isolation. I can't send everything at once—only guide you past key nodes day by day.\"",
        "「那是原始軌跡 T0 的終點。你不喜歡這個結局對吧？沒關係，從明天開始，我們一步一步把它換掉。」": "\"That's the end of baseline timeline T0. You don't like that ending, do you? Starting tomorrow, we swap it piece by piece.\"",
        "「那是 12 月 9 日如果不避開就會降臨的厄運……我看過太多人因為不信而後悔，你一定不想走到那一步。」": "\"What hits on December 9 if you don't step aside... I've watched too many regret ignoring it. You don't want to end up there.\"",
        "「那是三年週期重疊後，1209 靜默事故再次啟動的結果。如果你按原本軌跡走，沒有人會記得那天發生過什麼。」": "\"What happens when the 1209 blackout cycle overlaps again. Stay on the original track and no one will even remember that day.\"",
        "「我知道你現在半信半疑。給你一個證明——{{predictionText}}明天自己確認。凌晨三點再見。」": "\"I know you half-doubt me. Here's proof—{{predictionText}} Check it yourself tomorrow. 03:00 AM.\"",
        "無服務 — 訊號已於 03:04 切斷": "No Service — Signal dropped at 03:04",
        "地鐵停電預言": "Subway Power Outage",
        "『明天下午 14:20，{{city}}市中心地鐵線會因為訊號故障全線暫停 18 分鐘。』": "'Tomorrow at 14:20, the central subway line in {{city}} will halt for 18 minutes due to a signal fault.'",
        "好友遺失物品預言": "Friend's Lost Item",
        "『明天早上，周予安會在公司樓下咖啡店弄丟他的門禁卡，還差點被主管罵。』": "'Tomorrow morning, Zhou Yuan will lose his access card at the lobby café and nearly get chewed out by his manager.'",
        "反常暴雨與車禍預言": "Freak Rain & Crash",
        "『天氣預報說明天大晴天，但明天傍晚 18:05 會突然下起暴雨，你家附近路口會有貨車急煞翻車。』": "'The forecast says clear skies tomorrow, yet a downpour hits at 18:05 and a delivery truck flips at the junction near your place.'",
        "職場專案調動預言": "Office Reassignment",
        "『明天上午十點，許嘉言會突然被調去接手一個叫「北區舊檔案重整」的臨時專案。』": "'Tomorrow at 10:00 AM, Xu Jiayan will abruptly be reassigned to a temporary project called North Sector Legacy Archive.'",
        "待明天（Day 2）查證新聞與好友動態。": "Verify against tomorrow's news and friends (Day 2).",
        "點擊『訊息』查看未知聯絡人傳來的凌晨三點消息。": "Open Messages to read the 03:00 AM message from an unknown contact.",
        "03:00 訊號已斷開，可檢查相簿與備忘錄後進入白天": "03:00 link dropped. Review Photos and Notes before dawn.",
        "昨晚的未知聯絡人留下了一則明日預言與一張未來照片。檢查完畢後可迎接 Day 1 白天。": "The unknown caller left a prediction and a strange photo. Proceed to Day 1 when ready.",
        "已完成今日日常互動，可推進至 Day 2": "Daily check-ins complete. Ready for Day 2.",
        "你用輪迴直覺逼出了對方的脫稿反應。檢查完相簿與備忘錄後即可迎接 Day 1 白天。": "Your loop instinct forced an off-script reaction. Check Photos and Notes before dawn.",
        "擺在木桌上的身分證與房門鑰匙特寫。證件上印著你的姓名與照片，右上角卻壓著極小的浮水印：COPY_02 — 替換完成。": "Close-up of an ID card and house keys on a wooden table. Your name and photo appear on the card—stamped faintly in the top right: COPY_02 — REPLACEMENT COMPLETE.",
        "放大檢視證件旁的鑰匙齒痕，與你口袋裡的家門鑰匙完全一致，金屬表面卻像剛配好的複製品。": "Zooming in on the key teeth: identical to the one in your pocket, yet freshly cut with zero wear.",
        "週末下午在巷口咖啡店隨手拍的熱拿鐵。那時候還以為這只是一個普通秋天。": "A quick latte shot at the corner café last weekend. Back when autumn still felt ordinary.",
        "舊家陽台回憶": "Old Balcony",
        "泛黃的童年合照。你和妹妹阿念站在舊家陽台花盆旁笑得很開心，陽光把兩個人的影子拉得很長。（相簿翻頁處，2022 與 2024 年之間留著一道整齊的美工刀割痕，但前後紙頁都乾爽無發霉。）": "Faded childhood snapshot of you and Nian smiling beside balcony planters in golden afternoon light. Between 2022 and 2024 sits a razor-clean cut where pages were removed—yet the neighboring pages are spotless and dry.",
        "照片裡的舊家陽台陽光刺眼，相簿 2022 與 2024 年之間留有一道整齊的美工刀割痕，像是有人刻意撕走了中間那一年的頁面。": "Harsh sunlight washes the balcony. The razor-clean slice between 2022 and 2024 looks deliberate—someone removed an entire year.",
        "剛翻到這張我們小時候在舊家陽台的合照，超懷念的！": "Just dug up this old shot of us on the balcony when we were kids. Brings back so much!",
        "窗外天亮了。相簿最近項目裡憑空多出一張不屬於昨晚的照片，先翻看『相簿』詳情，再回朋友們的訊息。": "Morning light breaks. An unexplained photo sits at the top of Photos—inspect its details, then answer your friends.",
        "鬧鐘響過八點半。冷氣早停了，窗外街車聲和平常一樣。可你解鎖手機時卻發現——昨晚根本沒碰過相機，相簿最頂端卻安靜躺著一張來歷不明的照片。\n\n趁天亮，先打開『相簿』看看它的檔案詳情，也許能查出到底是哪台裝置塞進來的。": "The alarm passes 08:30. Street traffic hums as usual outside. Yet unlocking your phone reveals an image sitting quietly at the top of Photos—taken when you never touched the camera.\n\nWhile it's daylight, open Photos and check its file details. Maybe you can trace which device wrote it.",
        "科技與通訊觀察": "Tech & Telecom Watch",
        "{{city}}十二月初氣溫轉涼，氣象台預報未來三日以晴到多雲為主": "Cooler temperatures sweep {{city}} in early December; clear to cloudy skies ahead",
        "受乾燥氣流影響，{{city}}市區早晚溫差略大，市民外出建議攜帶薄外套。": "Dry air brings wider morning-to-evening temperature swings across {{city}}. Light jackets advised.",
        "多家本地電信商回應深夜短暫訊號波動：屬例行基站維護": "Local carriers call brief 03:00 AM signal drop 'routine maintenance'",
        "昨晚凌晨三點前後有零星用戶反映手機短暫無服務。有網友翻出 2023 年 12 月 9 日亦曾出現類似三分鐘訊號靜默，電信商未予置評。": "Scattered users reported no service near 03:00 AM. Netizens resurfaced a similar three-minute blackout on Dec 9, 2023; carriers declined comment.",
        "整理上月資料交給許嘉言": "Compile last month's files for Xu Jiayan",
        "公司／遠端": "Office / Remote",
        "月薪入帳 — 企業營運部": "Monthly Salary — Operations",
        "便利店午餐與咖啡": "Convenience store lunch & coffee",
        "專案尾款 — 視覺設計委託": "Project Balance — Visual Design",
        "咖啡館工作位消費": "Café workspace tab",
        "月薪入帳 — 綜合項目策劃部": "Monthly Salary — Project Planning",
        "場地勘查交通與簡餐": "Site visit transit & meal",
        "研究助學津貼": "Research stipend",
        "校園餐廳與影印費": "Campus canteen & printing",
        "Day 1 ・ 22:30 ・ {{city}}某公寓書房": "Day 1 · 22:30 · An apartment study in {{city}}",
        "螢幕幽暗的光映在許嘉言平靜的臉上。他盯著一份內部伺服器日誌，眉頭罕見地皺了起來——昨晚凌晨 03:00 整，公司的區域網路與基地台紀錄裡，出現了一個不存在任何電信商編號的封包，收件終端指向 {{playerName}} 的手機。封包標頭的編碼格式，與三年前 2023 年 12 月 9 日那份被封存的報告一模一樣。": "Dim monitor light washes Xu Jiayan's face. Studying an internal server log, his brows knit—rare for him. At exactly 03:00 AM, a packet bearing no carrier ID bypassed the network and targeted {{playerName}}'s phone. Its header matches the sealed December 9, 2023 report down to the byte.",
        "「早安，昨晚又熬夜了嗎？我凌晨帶家裡領養的那隻橘貓去急診，回來時看到你三點多還顯示在線上。」": "\"Morning—late night again? I took my orange rescue cat to the vet after midnight and saw you still online past 3.\"",
        "「還好醫生說牠只是吃太急腸胃炎，現在已經乖乖在窩裡睡著了。」": "\"Vet said it's just mild stomach upset from eating too fast. He's curled up asleep now.\"",
        "「辛苦你了，貓咪沒事就好！我也是一時失眠。」": "\"Glad he's okay! Just random insomnia on my end.\"",
        "「謝謝關心呀，你今天也記得找時間補眠喔。」": "\"Thanks! Make sure you sneak in a nap today too.\"",
        "「沒事就好，你半夜一個人跑急診也早點休息吧。」": "\"Good to hear. Get some rest after that ER run.\"",
        "「嗯，剛泡了杯熱洋甘菊茶，有空再聊。」": "\"Yeah, just brewed chamomile tea. Catch up later.\"",
        "「早安！昨天傍晚下班我一個人去海傍散步看渡輪，順手幫你帶了杯不加糖的深焙黑咖啡放桌上。你以前不是最愛北街口那家烘焙坊的豆子嗎？……啊，我忘記那家三年前冬天就收掉了。」": "\"Morning! Picked up a dark roast black coffee, no sugar, after walking by the ferry pier. You used to love the beans from that North Street roaster... Oh, right, they closed three winters ago.\"",
        "「話說你昨晚很晚才睡嗎？半夜三點多好像看到你上線了一下。」": "\"Were you up late? I thought I saw you online past 03:00.\"",
        "「海傍晚上風很大吧，下次想去散步可以叫我一起。」": "\"Windy by the pier at night—grab me next time you go.\"",
        "「好呀！那我下次提前發訊息給你。」": "\"Deal! I'll text you ahead next time.\"",
        "「昨晚醒了一下看時間而已，沒什麼事。」": "\"Just woke up to check the clock. Nothing much.\"",
        "「……嗯，最近氣溫降了，半夜起來別著涼喔。」": "\"...Right. It's getting colder—don't catch a chill.\"",
        "「早安，剛進公司就被通知我們組又要調動主管，大家一早就人心惶惶的……先幫你泡了不加糖的熱黑咖啡，你以前總嫌北街口那家關掉之後再也喝不到這個味道——咦，我好像記岔了，當我沒說。」": "\"Morning. Chaos at the office—another manager reshuffle. Made you an unsweetened black coffee. You always said nothing matched that North Street shop after it shut—wait, maybe I misremembered. Never mind.\"",
        "「對了，你昨晚三點多還醒著嗎？該不會也在煩工作的事吧？」": "\"Wait, were you still awake at 3? Stressing over work too?\"",
        "「人事變動最磨人了，下班想吐槽隨時打給我。」": "\"Reorgs are exhausting. Call me after work if you need to vent.\"",
        "「有你這句話就安心多了，等我撐過今天！」": "\"Hearing that helps a ton. Just gotta survive today!\"",
        "「先觀望一下吧，別太快給自己壓力。」": "\"Wait and see—no need to panic yet.\"",
        "「嗯，希望不要影響到我手上的專案就好。」": "\"Yeah, hope it doesn't derail my current project.\"",
        "「救命，我樓上昨晚半夜兩點多一直傳來『答、答、答』掉彈珠的聲音，吵到我差點衝上去按門鈴！」": "\"Save me—upstairs sounded like marbles dropping all night past 2 AM. Almost marched up to ring their bell!\"",
        "「中午要不要一起叫外賣？我記得你不吃香菜，這次保證不會點錯。」": "\"Splitting lunch delivery? No cilantro, right? I promise I won't mess it up this time.\"",
        "「聽說那是老建築水管熱脹冷縮啦。外賣幫我點份少冰黑咖啡。」": "\"Probably just old pipes expanding. Add a lightly iced black coffee for me.\"",
        "「原來如此，嚇我一跳！行，黑咖啡不加糖，老樣子交給我。」": "\"Oh, creepy pipes. Got it—black coffee, no sugar, coming right up.\"",
        "「我昨晚也沒睡好，外賣你決定就好。」": "\"Didn't sleep great either. You pick lunch.\"",
        "「收到，午休記得補個眠啊。」": "\"Copy that. Grab a power nap at lunch.\"",
        "「炫耀一下，我昨晚在二手網站撿漏收到一台九成新的底片相機！打算週末去拍街景。」": "\"Flex alert: snagged a near-mint film camera online last night! Planning a street-photo walk this weekend.\"",
        "「中午一起吃飯嗎？我記得你喝咖啡不加糖、吃麵不加香菜，今天我請飲料！」": "\"Lunch later? Black coffee no sugar, noodles no cilantro—drinks on me!\"",
        "「可以啊，洗出底片記得給我看看，順便幫我點杯無糖美式。」": "\"Sure, show me the developed roll. Grab me an iced Americano.\"",
        "「一言為定，拍壞了別笑我啊！」": "\"Deal! Don't roast me if they turn out blurry!\"",
        "「你又亂花錢了，中午隨便吃點吧。」": "\"Impulse buying again. Keep lunch simple.\"",
        "「這叫投資興趣懂不懂！中午見。」": "\"It's investing in art! See you at noon.\"",
        "「崩潰，昨晚熬夜看球賽結果補時階段被絕殺，我跟同事打賭的那頓宵夜飛了！對了最近一變天我車尾箱老泛出一股淡淡的燒焦塑膠味，洗車行都找不出源頭……」": "\"Heartbreak—got robbed by a stoppage-time goal last night and lost a midnight-snack bet. Weirdly, whenever the weather turns, my trunk smells faintly of burnt plastic. Car wash couldn't find anything...\"",
        "「話說你臉色看起來比我還慘，中午要不要一起叫外賣順便聊聊？」": "\"You look rougher than me though. Wanna share lunch delivery?\"",
        "「哈哈活該，外賣記得幫我備註不加香菜，我昨晚收到怪簡訊沒睡好。」": "\"Serves you right. No cilantro—got weird texts last night and barely slept.\"",
        "「現在詐騙簡訊花樣超多，直接無視啦！中午見。」": "\"Scammers are wild nowadays. Ignore it! See you at noon.\"",
        "「沒事，單純失眠而已，外賣你點吧。」": "\"I'm fine, just insomnia. You order.\"",
        "「行，老樣子不加香菜、黑咖啡不加糖，搞定！」": "\"On it—no cilantro, black coffee no sugar!\"",
        "「早。下午三點前把上個月的資料整理好傳給我。另外，最近{{city}}這邊內網老是出現異常登入紀錄，你自己的帳號密碼記得改複雜一點。」": "\"Morning. Send last month's report by 15:00. Also, the {{city}} intranet keeps logging weird sign-ins—tighten your password.\"",
        "「收到，三點前整理完發你。帳號我也會檢查一下。」": "\"Got it. I'll send it before 3 and check my account.\"",
        "「嗯。如果手機出現不明登入提醒，截圖留存。」": "\"Good. Screenshot any strange login alerts.\"",
        "「好的，我下午處理。」": "\"Understood. Handling it this afternoon.\"",
        "「收到。」": "\"Noted.\"",
        "「早。上個月的報表下午三點前發我。順便問一句，你最近有得罪什麼人嗎？我昨晚在公司樓下咖啡廳遇到一個陌生人，一直盯著我看，還突然問起你的名字。」": "\"Morning. Report by 15:00. Quick question—did you upset anyone? A stranger downstairs stared at me last night and asked for you by name.\"",
        "「陌生人問起我？他長什麼樣子？報表我會準時交。」": "\"Asked for me? What did he look like? Report will be on time.\"",
        "「戴著帽簷很低的鴨舌帽，沒等我反問就走了。你自己多留意周圍。」": "\"Low baseball cap. Vanished before I could ask back. Watch your surroundings.\"",
        "「應該是我以前的客戶吧，報表三點前給您。」": "\"Probably an old client. I'll get the report to you.\"",
        "「希望如此。自己注意安全。」": "\"Hope so. Stay alert.\"",
        "「早。下午三點前把上月資料發我。另外，這件事先別外傳——我最近在考慮年底離職換個環境，這兩週會陸續把幾個重要窗口交接給你。」": "\"Morning. Report by 15:00. Keep this quiet—I'm weighing leaving at year-end and will transition key contacts to you soon.\"",
        "「這麼突然？不管怎麼樣我都會配合交接，三點前先把資料發你。」": "\"So sudden? I'll help with the handoff either way. Report coming by 3.\"",
        "「嗯，你做事還算細心，交給你我比較放心。」": "\"You're thorough. I trust you with it.\"",
        "「明白了，我會保密並準時交資料。」": "\"Understood. Confidential and on time.\"",
        "「好。」": "\"Good.\"",
        "「哥！我剛回舊家幫媽整理陽台，在書架底層翻到一本以前的舊相簿，陽光把那張照片邊邊曬得超黃哈哈哈！」": "\"Bro! Helped Mom clean the old balcony and found an ancient photo album under the shelf—sunbleached totally yellow!\"",
        "「你這週末有空回來吃飯嗎？我想順便拿給你看。」": "\"Coming home for dinner this weekend? I'll show it to you.\"",
        "「別亂塞回去弄丟了！週末我盡量排時間回去，順便帶你愛吃的泡芙。」": "\"Don't lose it! I'll try to come back this weekend—bringing cream puffs.\"",
        "「耶！就知道哥最好了，我幫你把相簿收好放回原位！」": "\"Yes! Best brother ever—putting it somewhere safe!\"",
        "「居然還留著……這週有點忙，下週再回去吧。」": "\"Can't believe it's still there... Packed this week, maybe next weekend.\"",
        "「好吧，你自己在外頭記得按時吃飯喔。」": "\"Okay, just remember to eat properly.\"",
        "「哥，我剛在學校切水果差點劃到手，嚇了我一大跳……還好沒事。」": "\"Bro, almost sliced my finger cutting fruit at school. Scared me stiff—I'm fine though.\"",
        "「你最近工作那麼忙，在外面一定要注意安全、別再老是熬夜喔！」": "\"You've been crazy busy lately—stay safe and stop pulling all-nighters!\"",
        "「切水果專心點，別毛手毛腳的。我這邊沒事，放心。」": "\"Pay attention with knives! I'm fine over here, don't worry.\"",
        "「知道啦老哥～你最近別老是熬夜喔！」": "\"Got it! Seriously, go to bed earlier!\"",
        "「沒事就好，你在學校自己小心。」": "\"Good. Take care on campus.\"",
        "「好喔，週末見！」": "\"Will do! See you this weekend!\"",
        "「哥！媽燉了蘿蔔排骨湯讓我問你今晚回不回來喝？她說你最近好像都沒好好回家吃飯。」": "\"Bro! Mom made radish rib soup and wants to know if you're coming over tonight.\"",
        "「今晚加班先不回去了，幫我跟媽說週末一定回去喝。」": "\"Overtime tonight—tell Mom I'll definitely make it this weekend.\"",
        "「好滴，我幫你轉達！別太晚睡喔哥。」": "\"Roger! Don't stay up too late!\"",
        "「收到，最近事比較多，晚點再聯絡。」": "\"Got it, hectic week. Text you later.\"",
        "「嗯嗯，哥你聲音聽起來好累，早點休息。」": "\"Okay, you sound exhausted. Rest early.\"",
        "「{{playerName}}，我是聖安醫院的顧沉。診所覆診單提醒你上次開的助眠藥快吃完了，這兩週凌晨醒來的次數有減少嗎？」": "\"{{playerName}}, Dr. Gu from St. Ann Hospital. Clinic notes show your sleep aid is almost out—fewer wake-ups past midnight lately?\"",
        "「顧醫生早，最近反而老在凌晨三點醒來，還收到很怪的訊息。」": "\"Morning, Doctor. Actually I keep waking at 3 AM—and getting bizarre messages.\"",
        "「長期睡眠剝奪有時會出現連續 18 分鐘無深層腦波——抱歉，口誤，我是說深層睡眠週期中斷。先別過度緊張，紀錄好時間，下次回診我們再看。」": "\"Chronic sleep loss can cause eighteen continuous minutes without deep brainwaves—sorry, slip of the tongue, I mean disrupted deep sleep. Log the times; we'll review at your next visit.\"",
        "「還算穩定，謝謝顧醫生提醒。」": "\"Fairly steady. Thanks for checking in.\"",
        "「那就好。盡量避免睡前長時間盯著手機藍光。」": "\"Glad to hear it. Try limiting screen light before bed.\"",
        "「早安，{{playerName}}。年底門診失眠患者激增，提醒你若最近工作壓力大，出現輕微耳鳴或時間錯覺先別自己嚇自己，隨時可以回聖安醫院複診。」": "\"Morning, {{playerName}}. Year-end insomnia cases are surging. If stress brings mild ringing in your ears or time distortion, don't panic—come back anytime.\"",
        "「謝謝顧醫生，最近確實有點耳鳴，有空我去掛號。」": "\"Thanks—I actually have had some ringing. I'll book soon.\"",
        "「好，規律作息最重要。」": "\"Good. Regular rest matters most.\"",
        "「{{playerName}}，剛下大夜班順手回訪一下近況。對了，你這陣子如果晚上收到奇怪的推銷或惡作劇訊息，記得直接開勿擾模式，睡眠比什麼都重要。」": "\"{{playerName}}, checking in right off the night shift. If weird prank texts come in late, hit Do Not Disturb. Sleep comes first.\"",
        "「顧醫生辛苦了，我會注意休息。」": "\"Thanks for the shift, Doctor. I'll get some rest.\"",
        "「嗯，有狀況再訊息我。」": "\"Good. Text me if anything comes up.\"",
        "「哈囉 {{playerName}}，我是獨立記者宋清霧，之前採訪行業專題時交換過聯絡方式。順口打聽一下，你跟許嘉言同組吧？他最近有沒有在翻三年前北區的舊檔案？」": "\"Hey {{playerName}}, Song Qingwu—we traded numbers on that feature piece. Quick scoop: you work with Xu Jiayan, right? Has he been digging through three-year-old North Sector files?\"",
        "「宋記者好，沒聽前輩提過北區舊檔案，你在查什麼專題嗎？」": "\"Hey—haven't heard him mention those. What are you investigating?\"",
        "「一點 2023 年 12 月 9 日被壓下來的舊事罷了。如果你手機或公司最近遇到什麼『官方不肯承認的怪事』，隨時賣我個消息。」": "\"Old business buried on Dec 9, 2023. If your phone or office hits anything officials won't admit, tip me off.\"",
        "「抱歉，公司內部資料我不方便透露。」": "\"Sorry, I can't discuss internal company matters.\"",
        "「口風這麼緊，果然跟許嘉言一個樣。行吧，有需要輿論幫忙的時候再找我。」": "\"Tight-lipped, just like Xu Jiayan. Fine—call when you need the press.\"",
        "「嗨 {{playerName}}，我是宋清霧。昨晚凌晨三點{{city}}多處基站短暫失聯，電信商說是例行維護——我一個字都不信。你昨晚沒收到什麼怪東西吧？」": "\"Hi {{playerName}}, Song Qingwu. Several {{city}} cell towers dropped at 03:00 AM last night. Carriers say maintenance—I buy none of it. Receive anything strange?\"",
        "「你為什麼特別盯著昨晚凌晨三點？」": "\"Why focus on 3 AM specifically?\"",
        "「因為三年前 2023/12/09 凌晨三點也發生過一模一樣的訊號靜默。保持聯絡，直覺告訴我這週會有大新聞。」": "\"Because the exact same blackout hit at 03:00 AM on Dec 9, 2023. Stay in touch—this week smells like a big story.\"",
        "「我睡死了沒注意。」": "\"Out cold, didn't notice.\"",
        "「真羨慕你睡得著。有風吹草動記得找我。」": "\"Lucky you. Ping me if anything stirs.\"",
        "「{{playerName}}，剛才在新聞資料室翻到 2023 年 12 月的一份空白剪報，上面連記者署名都被抹掉了。有時候覺得這行最恐怖的不是查不到料，而是凌晨兩點半把頭版都排好了，最後卻自己按了刪除鍵。……算了，說點別的，你身邊最近有沒有覺得時間怪怪的？」": "\"{{playerName}}, found a blank Dec 2023 clipping—even the byline wiped. Scariest part of journalism isn't missing a lead; it's laying out the front page at 02:30 AM and hitting delete yourself... Never mind. Does time feel off to you lately?\"",
        "「聽起來很像都市傳說，但你查到什麼可以跟我分享嗎？」": "\"Sounds like an urban legend. Mind sharing what you dig up?\"",
        "「情報要等價交換喔。等哪天你手上有猛料，我們坐下來慢慢談。」": "\"Information trades equal-for-equal. Bring something solid and we'll talk.\"",
        "「對了，這週六晚上你有空嗎？我想帶你去{{districtSouth}}那家新開的爵士餐酒館，聽說位子難訂到要排一個月呢。」": "\"By the way, free Saturday night? Wanted to take you to that new jazz bistro in {{districtSouth}}—booked solid for a month.\"",
        "城南爵士餐酒館晚餐（林知夏）": "Dinner at South District Jazz Bistro (Lin)",
        "林知夏": "Lin Zhixia",
        "2 小時前": "2h ago",
        "終於搶到城南爵士餐酒館的預約名額！希望這週六晚上不要下雨。": "Finally scored a table at the jazz bistro! Fingers crossed it stays dry Saturday.",
        "周予安：哇，聽說那家超難訂！": "Zhou Yuan: No way, that place is impossible to book!",
        "小晴：求分享探店照片～": "Sunny: Save me photos!",
        "「另外先說一聲，舊檔案室核對出少了一份 2023 年 12 月的卷宗。這週六傍晚你陪我去舊商廈八樓再清點一次。」": "\"Heads up—a December 2023 file went missing from the archive. Join me on the 8th floor of the old tower Saturday evening to recount.\"",
        "舊商廈八樓檔案室盤點（許嘉言）": "8F Old Archive Audit (Xu Jiayan)",
        "{{city}}舊商業大廈 8F": "Old Commercial Tower 8F, {{city}}",
        "都會老建築紀錄": "Urban Architecture Log",
        "3 小時前": "3h ago",
        "聽說市中心那棟建於八零年代的舊商廈下個月要翻新電力系統，最近電梯老是卡頓，晚上去加班的人記得走樓梯。": "That '80s tower downtown is rewiring next month—elevators keep stuttering. Take the stairs after dark.",
        "上班族阿明：上禮拜才閃過一次燈超嚇人": "Ming: Lights flickered last week, creepy as hell.",
        "小雯：八樓檔案室冷氣聲音超大": "Wen: The 8F archive AC is deafening.",
        "「週六下午有份急件合約要人搭渡輪過海到對岸碼頭簽收，我先暫定派你去，幫我空出下午那段時間。」": "\"Urgent contract Saturday afternoon requires a ferry crossing to the pier office. Pencil yourself in—I'm assigning you.\"",
        "過海碼頭交接緊急合約（許嘉言指派）": "Cross-Harbor Contract Signing (Xu)",
        "{{city}}西岸渡輪碼頭": "West Ferry Pier, {{city}}",
        "整理搬家紙箱翻出一堆以前的舊物，突然覺得心裡空空的……這週末有人有空陪我喝杯熱茶嗎。": "Unpacking old boxes left me feeling strangely hollow... Anyone free for hot tea this weekend?",
        "小晴：搬家真的最容易感傷，抱抱！": "Sunny: Moving always hits hard. Sending hugs!",
        "周予安：需要搬重物再叫我": "Zhou Yuan: Call if you need heavy lifting.",
        "「對了，大學同系的阿豪這週六晚上辦婚前派對，指名要拉你去喝兩杯，你可不准放我飛機啊。」": "\"Oh, Ah Hao from uni is throwing his bachelor party Saturday night—demands you show up. No bailing!\"",
        "舊同學婚前派對（周予安同行）": "Uni Friend's Pre-Wedding Party (Zhou)",
        "{{city}}中環樓上酒吧": "Rooftop Bar, Central {{city}}",
        "周予安": "Zhou Yuan",
        "阿豪居然都要結婚了，週六婚前派對準備把大學那幫老同學全部叫出來重聚！": "Ah Hao's really getting married. Pulling the whole uni crew together Saturday night!",
        "阿豪：週六不醉不歸！": "Ah Hao: Nobody leaves sober!",
        "小琪：好久沒見大家了": "Qi: Been ages since we all met!",
        "「哥，你家那棟大樓最近是不是換了新保安？我剛聽朋友說前幾天有人半夜在樓梯間看到沒登記的外人。」": "\"Bro, did your building swap security guards? A friend heard someone spotted an unregistered stranger in the stairwell past midnight.\"",
        "管理處提醒：晚間大堂門禁例行檢修": "Building Notice: Lobby Access Check",
        "住處大堂": "Residential Lobby",
        "北區住戶互助群": "North Sector Residents",
        "40 分鐘前": "40m ago",
        "最近晚上收快遞要留意一下，有住戶反映門口出現沒貼快遞單的牛皮紙袋，保安查監控居然剛好斷訊兩分鐘……": "Watch your deliveries after dark. Residents found unlabeled kraft parcels at their doors—and CCTV mysteriously dropped for two minutes...",
        "鄰居：太毛了吧，是惡作劇嗎？": "Neighbor: Creepy. Some kind of prank?",
        "「對了兄弟，你最近網銀有沒有收到什麼莫名其妙的簡訊驗證碼？我昨天莫名收到一封境外登入提醒，嚇得我趕緊改密碼。」": "\"Hey, get any sketchy banking OTP texts lately? Got an overseas login ping yesterday—changed my password immediately.\"",
        "銀行信用卡帳單結算日": "Credit Card Statement Date",
        "線上銀行": "Online Banking",
        "財經速報": "Finance Alert",
        "1 小時前": "1h ago",
        "【資安提醒】近期出現多起來源標註『N-1209』之異常測試入帳，警方呼籲市民切勿私下轉出不明款項，以免觸發洗錢凍結。": "[Security Alert] Multiple mystery test deposits tagged 'N-1209' reported. Do not transfer unknown funds—accounts risk anti-fraud freeze.",
        "網友：天上掉下來的三萬塊誰敢動啊？": "Netizen: Who on earth touches a mystery 30K?",
        "「{{playerName}}，這幾天如果覺得記憶偶爾斷片、或者突然記不起剛剛去過哪裡，別硬撐，記得跟我說一聲。」": "\"{{playerName}}, if you feel your memory skipping—or suddenly blank on where you just were—don't tough it out. Tell me.\"",
        "（空白時段 — 14:00 至 16:00 無行程紀錄）": "(Blank block — 14:00 to 16:00 unlogged)",
        "未知": "Unknown",
        "聖安醫院醫護匿名版": "St. Ann Staff Board",
        "最近夜班走廊 B1 儲物區燈光老是閃，今天下午還看到有人拿著過期訪客證匆匆跑出去……": "B1 storage lights keep flickering on night shift. Someone bolted past holding an expired visitor badge this afternoon...",
        "護理師：該不會又是 1209 那區吧？": "Nurse: Don't tell me it's sector 1209 again?",
        "「{{playerName}}，今天手機一直跳出奇怪的匿名群組邀請連結，我直接刪掉了，你也別亂點喔。」": "\"{{playerName}}, weird anonymous group invites kept popping up today. Deleted them—don't click yours either.\"",
        "社群匿名爆料熱搜預警": "Anonymous Leak Alert",
        "動態牆 / 匿名群組": "Feed / Anon Group",
        "吃瓜匿名牆": "City Gossip Wall",
        "25 分鐘前": "25m ago",
        "聽說這週有人準備把三年前 1209 靜默案的內部名單直接丟上群組，點名好幾個當年的知情者……": "Rumor says someone is dumping the sealed 1209 insider list this week—naming people directly...",
        "網友：真的假的？卡一個吃瓜！": "Netizen: Real or fake? Camping here for updates!"
      }
    }
  }
};
