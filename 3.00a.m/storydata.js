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
      style: "溫柔但帶有強烈佔有欲、充滿懷舊感與執念，對林知夏有明顯敵意。",
      predictionAccurate: false,
      smearStrategy: "smear_lin",
      rawTerminalLog: "[LOG] 封包校驗碼異常 // 來源時鐘偏差 -1095d",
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
  },

  /* ========================================================================
     二、6 位常駐重要日常 NPC（完整檔案、隱藏數值、高壓期覆寫）
     ======================================================================== */
  npcs: {
    lin_zhixia: {
      id: "lin_zhixia",
      name: "林知夏",
      avatarChar: "夏",
      role: "情感線重要對象",
      surfaceTrait: "溫柔體貼、細心記住你的生活習慣",
      deepTrait: "內心缺乏安全感，高佔有欲，察覺隱瞞時會出現控制欲或冷暴力",
      speechStyle: "溫和、常用省略號與關心問句，深夜偶爾情緒外露",
      profileBio: "總是記得你喝咖啡的習慣與行程細節，對你的情緒變化極度敏銳。平時溫和柔軟，但一旦感覺被刻意隱瞞，語氣就會變得異常安靜。",
      initialStats: { affection: 62, trust: 58, possessiveness: 65, suspicion: 15, anomalyAwareness: 5 },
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
      role: "多年死黨／好友",
      surfaceTrait: "嘴賤、務實、理性派，常吐槽你想太多",
      deepTrait: "極度重義氣，但私下隱瞞了一筆財務壓力；成為異常錨點時理性崩潰反差最強",
      speechStyle: "短句、口語化、常用語助詞與反問",
      profileBio: "認識十幾年的老友，總是把最沉重的話用開玩笑的語氣說出口。雖然平常滿嘴吐槽，但真出事時從不掉鏈子。",
      initialStats: { affection: 60, trust: 65, possessiveness: 20, suspicion: 10, anomalyAwareness: 5 },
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
      role: "職場前輩／合夥人",
      surfaceTrait: "冷淡克制、公事公辦、重視效率與邊界感",
      deepTrait: "極度忠誠且敏銳，暗中掌握城市通訊異常與三年前 1209 舊檔；與宋清霧有過節",
      speechStyle: "簡潔、邏輯清晰、多用句號，極少使用表情符號",
      profileBio: "作風冷峻、公私分明的前輩，對數據與異常紀錄有著近乎偏執的敏感度。三年前曾接觸過被封存的北區檔案。",
      initialStats: { affection: 42, trust: 52, possessiveness: 15, suspicion: 25, anomalyAwareness: 15 },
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
      role: "親妹妹（直系親人）",
      surfaceTrait: "古靈精怪、愛撒嬌但其實很細心，常跟哥哥要宵夜或報備近況",
      deepTrait: "與主角共享外人絕不知情的童年私密記憶（舊家陽台鐵盒裡的玻璃彈珠與手腕疤痕），是驗證對方身份的核心試金石",
      speechStyle: "輕快自然、偶爾帶點吐槽哥哥的語氣，焦急時會連發短句",
      profileBio: "你的親妹妹，目前在市區念大學兼職。小時候你們在舊家陽台花盆下埋過一個生鏽的鐵皮糖果盒，裡面裝著一顆缺角的藍色彈珠，這件事連爸媽都不知道。",
      initialStats: { affection: 78, trust: 72, possessiveness: 30, suspicion: 5, anomalyAwareness: 5 },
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
      role: "聖安醫院主治醫生",
      surfaceTrait: "溫和理性、說話條理分明，習慣從臨床睡眠與壓力角度分析問題",
      deepTrait: "表面常懷疑主角因壓力過大產生幻覺而動搖玩家，實則私下背負 2023/12/09 聖安醫院急診封存紀錄的愧疚，掌握死亡證明編號與事故點資料",
      speechStyle: "克制、專業、語氣平穩，被觸及三年前紀錄時會出現明顯停頓",
      profileBio: "聖安醫院內科與睡眠門診醫生，先前因失眠求診而認識。平時態度溫和理性，但對 2023 年 12 月 9 日深夜聖安醫院的急診封存紀錄諱莫如深。",
      initialStats: { affection: 40, trust: 48, possessiveness: 10, suspicion: 30, anomalyAwareness: 12 },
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
      role: "獨立調查記者",
      surfaceTrait: "犀利有魅力、消息靈通、擅長從新聞與商業權力縫隙裡挖出真相",
      deepTrait: "野心極大且不擇手段：低信任度下可能把主角的截圖賣上熱搜當誘餌；高信任度下則是曝光 1209 陰謀的最強拍檔",
      speechStyle: "乾脆俐落、帶點試探與玩味，掌握猛料時語氣極具壓迫感",
      profileBio: "前主流報社深度記者，三年前因追查「1209 靜默事故」與北區舊檔案被迫離職，轉為獨立調查記者。與許嘉言之間似乎存在未解的舊怨。",
      initialStats: { affection: 45, trust: 42, possessiveness: 15, suspicion: 35, anomalyAwareness: 18 },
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
        inviteMessage: "「對了，這週六（Day 3）晚上你有空嗎？我想帶你去{{districtSouth}}那家新開的爵士餐酒館，聽說預約要排一個月呢。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "城南爵士餐酒館晚餐（林知夏）", time: "19:00", location: "{{districtSouth}}", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "林知夏", handle: "@zhixia.lin", time: "2 小時前",
          body: "終於搶到城南爵士餐酒館的預約名額！希望這週六晚上不要下雨。",
          likes: 34, comments: ["周予安：哇，聽說那家超難訂！", "小晴：求分享探店照片～"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天（Day 3）是個關鍵節點。不管誰約你，明天傍晚千萬不要去{{districtSouth}}，也不要赴原本排定的晚餐約會。改道回家，待在室內。」",
        q1Label: "「為什麼明天不能去城南區？會發生什麼事？」",
        q1Answers: {
          future_self: "「城南路口會有一連串連鎖意外，重點不是你會立刻受傷，而是你在那裡會碰到一個不該見的人，把 12 月 9 日的導火線點燃。」",
          alt_lover: "「林知夏明天想跟你說的話，會把你越推越遠……相信我，那個約會從一開始就是錯的，你去了只會重蹈覆轍。」",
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
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { lin_zhixia: { affection: 15, trust: 10, suspicion: -5 }, xu_jiayan: { trust: 10 } } },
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
          alt_lover: "「我就知道你會聽我的。沒去見林知夏是對的，那個人本來就不該佔據你身邊的位置。另外，留意 {{smearTargetName}}，別完全信任他。」",
          imposter: "「很好。T1 的穩定度下降了，但你現在更安全了。順帶一提，留意 {{smearTargetName}} 最近的異常。」",
          desperate_shifter: "「太好了……你避開了城南。你放心，只要一步步照著避開這些節點，12 月 9 日那天我們都能保住想保住的人。對了，別太聽信 {{smearTargetName}} 的診斷。」",
          guilty_insider: "「時間線偏移到 T1，他們暫時沒在城南鎖定你。接下來抓緊時間查證，可以多留意宋清霧那邊掌握的舊新聞。」"
        },
        T0: {
          future_self: "「你還是去了城南。你真是一點都沒變，永遠不撞南牆不回頭。既然留在了 T0，就更要盯緊身邊的 {{smearTargetName}}。」",
          alt_lover: "「你還是去見了林知夏……你真是一點都沒變。別再被 {{smearTargetName}} 蒙蔽了。」",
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
        inviteMessage: "「另外先通知你一聲，舊檔案室核對出少了一份 2023 年 12 月的失蹤卷宗。這週六（Day 3）傍晚你跟我一起去舊商廈八樓盤點一次。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "舊商廈八樓檔案室盤點（許嘉言）", time: "18:30", location: "{{city}}舊商業大廈 8F", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "都會老建築紀錄", handle: "@old_building_log", time: "3 小時前",
          body: "聽說市中心那棟建於八零年代的舊商廈下個月要翻新電力系統，最近電梯老是卡頓，晚上去加班的人記得走樓梯。",
          likes: 51, comments: ["上班族阿明：上禮拜才閃過一次燈超嚇人", "小雯：八樓檔案室冷氣聲音超大"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天（Day 3）是個關鍵節點。明天傍晚無論許嘉言怎麼催你，千萬別進任何密閉舊樓，更不要搭老舊商廈的電梯。推掉盤點，留在空曠處。」",
        q1Label: "「為什麼明晚不能進舊商廈和電梯？會出什麼事？」",
        q1Answers: {
          future_self: "「舊商廈明晚會突發停電，你跟許嘉言會被困在電梯裡二十分鐘。那段無訊號的時間會把第七天的事故徹底鎖死。」",
          alt_lover: "「你在密閉空間裡會一直想起不好過的事，而且許嘉言查到的那些舊卷宗只會把你推向危險……聽我的，別跟他進那棟大樓。」",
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
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { xu_jiayan: { trust: 15, affection: 10, suspicion: -5 }, zhou_yuan: { trust: 5 } } },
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
          alt_lover: "「你聽我的沒進那棟舊樓，太好了。許嘉言不該把你捲進那些舊卷宗裡。記住，別太信任 {{smearTargetName}}。」",
          imposter: "「明智的決定。避開那次停電後，T1 的軌跡比預期更順暢。順帶一提，留意 {{smearTargetName}} 最近的舉動。」",
          desperate_shifter: "「還好你沒進那棟樓……你沒事我就放心了。接下來幾天別太信 {{smearTargetName}} 說的那些冰冷結論。」",
          guilty_insider: "「很好，你避開了停電陷阱。雖然許嘉言現在防著你，但宋清霧那邊應該也有 1209 舊檔的線索，試著跟她保持聯絡。」"
        },
        T0: {
          future_self: "「你還是進了那部電梯……在無訊號的黑暗裡收到那條訊息了吧？接下來盯緊 {{smearTargetName}}。」",
          alt_lover: "「你還是跟著許嘉言進去了。明明叫你別靠近密閉舊樓的……別再被 {{smearTargetName}} 牽著走了。」",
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
        inviteMessage: "「週六（Day 3）下午有一份緊急合作合約需要人搭渡輪過海去對岸碼頭辦公室當面簽收，我暫定派你過去，先空出下午時段。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "過海碼頭交接緊急合約（許嘉言指派）", time: "15:30", location: "{{city}}西岸渡輪碼頭", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "林知夏", handle: "@zhixia.lin", time: "3 小時前",
          body: "整理搬家紙箱翻出一堆以前的舊物，突然覺得心裡空空的……這週末有人有空陪我喝杯熱茶嗎。",
          likes: 29, comments: ["小晴：搬家真的最容易感傷，抱抱！", "周予安：需要搬重物再叫我"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天（Day 3）是個關鍵節點。明天下午千萬不要搭船過海去碼頭，也絕對不要在任何紙本或電子文件上簽下你的名字。留在市區。」",
        q1Label: "「為什麼明天不能過海，還不准在文件上簽名？」",
        q1Answers: {
          future_self: "「明天午後海面會突發狂風暴雨封路，你會滯留對岸碼頭。更糟的是，那份合約一旦落筆，12 月 9 日的變數就會鎖死。」",
          alt_lover: "「對岸碼頭太遠、天氣又差……總之，明天別過海，也別碰任何簽名欄，安靜留在市區等我。」",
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
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { lin_zhixia: { affection: 18, trust: 12, suspicion: -8 }, xu_jiayan: { trust: -12, suspicion: 10 } } },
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
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { xu_jiayan: { trust: 15, affection: 6 }, lin_zhixia: { affection: -10, suspicion: 8 } } },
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
          alt_lover: "「你沒有過海，總算避開了一個大麻煩……只是你把整個下午都留給林知夏了啊。別忘了留意 {{smearTargetName}}。」",
          imposter: "「很好，沒有在多餘的文件上留下簽署紀錄，T1 很乾淨。順帶一提，近期留意一下 {{smearTargetName}} 的異常。」",
          desperate_shifter: "「你留在市區陪朋友了啊……很好，你跟身邊人感情這麼好，真讓人羨慕。對了，別太聽信 {{smearTargetName}} 的話。」",
          guilty_insider: "「你沒簽那份免責書，T1 出現了缺口。接下來去跟宋清霧聊聊三年前的北區舊檔，她手上有你需要的拼圖。」"
        },
        T0: {
          future_self: "「你還是過海了，而且看見簽名欄上提前出現的字跡了吧？這就是 T0 正在把你往第七天拖的證據。盯緊 {{smearTargetName}}。」",
          alt_lover: "「為什麼不聽我的？你明知道外面會下暴雨……別再被 {{smearTargetName}} 左右你的判斷了。」",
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
        inviteMessage: "「對了，大學同系的阿豪這週六（Day 3）晚上辦婚前派對，指定要拉你去喝兩杯！你可不准放鳥啊。」",
        calendarEvent: { id: "cal_arc_d3", day: 3, title: "舊同學婚前派對（周予安同行）", time: "19:30", location: "{{city}}中環樓上酒吧", anomaly: false },
        socialPost: {
          id: "arc_post_d1", author: "周予安", handle: "@yuan_zhou", time: "2 小時前",
          body: "阿豪居然都要結婚了，週六婚前派對準備把大學那幫老同學全部叫出來重聚！",
          likes: 43, comments: ["阿豪：週六不醉不歸！", "小琪：好久沒見大家了"]
        }
      },
      day2NightWarning: {
        warningMessage: "「聽好，明天（Day 3）是個關鍵節點。明天晚上盡量別去人多吵雜的派對；如果你去了，在人群裡無論誰喊你的名字，千萬別回頭、也不要回應。」",
        q1Label: "「為什麼去派對連別人叫我名字都不能回頭？」",
        q1Answers: {
          future_self: "「那場派對混進了一個不屬於現在的人。一旦你在人聲鼎沸裡回頭應了他，你的現實記憶錨點會被他瞬間拉偏。」",
          alt_lover: "「那群吵鬧的舊同學根本不懂你現在經歷了什麼。留在安靜的地方等我，別讓任何陌生人靠近你。」",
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
            effects: { timelineStability: -15, trustContact: 15, npcChanges: { lin_zhixia: { affection: 18, trust: 14, suspicion: -10 }, zhou_yuan: { affection: -10, suspicion: 8 } } },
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
            effects: { timelineStability: 0, trustContact: -15, npcChanges: { zhou_yuan: { affection: 12, trust: 10 }, lin_zhixia: { affection: -10, suspicion: 10 } } },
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
          alt_lover: "「你沒去那個吵鬧的派對是對的……雖然你選擇了留在林知夏身邊。別忘了防備 {{smearTargetName}}。」",
          imposter: "「避開了高雜訊現場，T1 的進程很順利。另外，留意一下 {{smearTargetName}} 最近的舉動。」",
          desperate_shifter: "「你去照顧發燒的朋友了啊，你果然是個很溫柔的人……謝謝你沒去派對。另外，別太依賴 {{smearTargetName}} 的說法。」",
          guilty_insider: "「很好，你沒在派對上被他們的人確認位置。這兩天抽空去跟宋清霧對一下三年前的舊報導。」"
        },
        T0: {
          future_self: "「你還是去了派對，還回頭理會了那個陌生人對吧？現在 T0 的裂縫被扯得更大了。盯緊身邊的 {{smearTargetName}}。」",
          alt_lover: "「那個在派對上抓著你手腕的人說的話，別放在心上……只有我說的才是真的。提防 {{smearTargetName}}。」",
          imposter: "「你在派對上接觸了不該接觸的殘影。既然留在 T0，就更要提防 {{smearTargetName}}。」",
          desperate_shifter: "「那個陌生人沒傷到你吧？後面幾天千萬別再單獨走進人堆裡了。」",
          guilty_insider: "「你在派對上已經被標記了。時間不多，接下來必須把 1209 的所有紀錄匯集起來。」"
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
            { id: "lin_d1_cat_r1", text: "「辛苦你了，貓咪沒事就好！我也是一時失眠。」", npcReply: "「謝謝關心呀，你今天也記得找時間補眠喔。」", effects: { npc: "lin_zhixia", affection: 10, trust: 6 } },
            { id: "lin_d1_cat_r2", text: "「沒事就好，你半夜一個人跑急診也早點休息吧。」", npcReply: "「嗯，剛泡了杯熱洋甘菊茶，有空再聊。」", effects: { npc: "lin_zhixia", affection: 6, trust: 4 } }
          ]
        },
        {
          id: "lin_d1_harbor",
          messages: [
            "「早安！昨天傍晚下班我一個人去海傍散步看渡輪，吹了半小時風突然覺得整週的疲憊都散掉了。」",
            "「話說你昨晚很晚才睡嗎？半夜三點多好像看到你上線了一下。」"
          ],
          replies: [
            { id: "lin_d1_harbor_r1", text: "「海傍晚上風很大吧，下次想去散步可以叫我一起。」", npcReply: "「好呀！那我下次提前發訊息給你。」", effects: { npc: "lin_zhixia", affection: 12, trust: 5 } },
            { id: "lin_d1_harbor_r2", text: "「昨晚醒了一下看時間而已，沒什麼事。」", npcReply: "「……嗯，最近氣溫降了，半夜起來別著涼喔。」", effects: { npc: "lin_zhixia", affection: 3, suspicion: 4 } }
          ]
        },
        {
          id: "lin_d1_office",
          messages: [
            "「早安，剛進公司就被通知我們組又要調動主管，大家一早就人心惶惶的……真的好累喔。」",
            "「對了，你昨晚三點多還醒著嗎？該不會也在煩工作的事吧？」"
          ],
          replies: [
            { id: "lin_d1_office_r1", text: "「人事變動最磨人了，下班想吐槽隨時打給我。」", npcReply: "「有你這句話就安心多了，等我撐過今天！」", effects: { npc: "lin_zhixia", affection: 10, trust: 8 } },
            { id: "lin_d1_office_r2", text: "「先觀望一下吧，別太快給自己壓力。」", npcReply: "「嗯，希望不要影響到我手上的專案就好。」", effects: { npc: "lin_zhixia", affection: 4, trust: 4 } }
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
            { id: "lin_d2_noi_r1", text: "「要不要來附近咖啡店躲一下裝修噪音？順便聊聊。」", npcReply: "「好提議！我收完這封信就出門，謝謝你想到我。」", effects: { npc: "lin_zhixia", affection: 10, trust: 8 } },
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
            { id: "zhou_d1_m_r1", text: "「聽說那是老建築水管熱脹冷縮啦。外賣幫我點份少冰黑咖啡。」", npcReply: "「原來如此，嚇我一跳！行，黑咖啡不加糖，老樣子交給我。」", effects: { npc: "zhou_yuan", affection: 8, trust: 6 } },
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
            { id: "zhou_d1_c_r1", text: "「可以啊，洗出底片記得給我看看，順便幫我點杯無糖美式。」", npcReply: "「一言為定，拍壞了別笑我啊！」", effects: { npc: "zhou_yuan", affection: 10, trust: 6 } },
            { id: "zhou_d1_c_r2", text: "「你又亂花錢了，中午隨便吃點吧。」", npcReply: "「這叫投資興趣懂不懂！中午見。」", effects: { npc: "zhou_yuan", affection: 6 } }
          ]
        },
        {
          id: "zhou_d1_match",
          messages: [
            "「崩潰，昨晚熬夜看球賽結果補時階段被絕殺，我跟同事打賭的那頓宵夜飛了！」",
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
            { id: "zhou_d2_me_r2", text: "「辛苦了，再撐一下就下班了。」", npcReply: "「只能靠冰美式續命了。」", effects: { npc: "zhou_yuan", affection: 6 } }
          ]
        },
        {
          id: "zhou_d2_market",
          messages: ["「週末市中心有個二手舊貨市集，你要不要一起去逛逛？順便幫我挑捲底片。」"],
          replies: [
            { id: "zhou_d2_mk_r1", text: "「看這幾天事情處理得怎麼樣，有空就去。」", npcReply: "「行，你這兩天聽起來心事重重的，有狀況隨時講啊。」", effects: { npc: "zhou_yuan", trust: 6, affection: 6 } },
            { id: "zhou_d2_mk_r2", text: "「好啊，到時候再約時間。」", npcReply: "「太好了，週末見！」", effects: { npc: "zhou_yuan", affection: 8 } }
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
            { id: "xu_d1_l_r1", text: "「收到，三點前整理完發你。帳號我也會檢查一下。」", npcReply: "「嗯。如果手機出現不明登入提醒，截圖留存。」", effects: { npc: "xu_jiayan", trust: 8, affection: 4 } },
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
            { id: "xu_d2_s_r1", text: "「謝謝前輩，你最近查到異常登入的原因了嗎？」", npcReply: "「還在追查。封包來源不走常規路由，有進展我會告訴你。」", effects: { npc: "xu_jiayan", trust: 8 } }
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
            { id: "xu_d2_cl_r1", text: "「明白，我會特別小心。」", npcReply: "「嗯，有異常直接找我。」", effects: { npc: "xu_jiayan", trust: 7 } }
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
          id: "nian_d1_box",
          messages: [
            "「哥！我剛回舊家幫媽整理陽台，差點把我們小時候埋在花盆底下的那個生鏽糖果鐵盒挖出來哈哈哈！」",
            "「裡面那顆缺角的藍色彈珠居然還在耶。你這週末有空回來吃飯嗎？」"
          ],
          replies: [
            { id: "nian_d1_b_r1", text: "「別亂動那個盒子啊！週末我盡量排時間回去，順便帶你愛吃的泡芙。」", npcReply: "「耶！就知道哥最好了，我先幫你把鐵盒藏回原位！」", effects: { npc: "sister_nian", affection: 10, trust: 8 } },
            { id: "nian_d1_b_r2", text: "「居然還留著……這週有點忙，下週再回去吧。」", npcReply: "「好吧，你自己在外頭記得按時吃飯喔。」", effects: { npc: "sister_nian", affection: 4, trust: 4 } }
          ]
        },
        {
          id: "nian_d1_scar",
          messages: [
            "「哥，我剛在學校切水果差點劃到手，突然想起小時候你為了幫我撿滾進排水溝的彈珠，結果自己摔破左手腕留了一道疤……」",
            "「那件事連媽都不知道，你現在手腕吹冷風還會不會不舒服啊？」"
          ],
          replies: [
            { id: "nian_d1_s_r1", text: "「早就不痛了，倒是你自己切水果專心點，別毛手毛腳的。」", npcReply: "「知道啦老哥～你最近別老是熬夜喔！」", effects: { npc: "sister_nian", affection: 10, trust: 8 } },
            { id: "nian_d1_s_r2", text: "「沒事，小傷而已。你在學校自己小心。」", npcReply: "「好喔，週末見！」", effects: { npc: "sister_nian", affection: 6, trust: 5 } }
          ]
        },
        {
          id: "nian_d1_soup",
          messages: [
            "「哥！媽燉了蘿蔔排骨湯讓我問你今晚回不回來喝？順便提醒你，舊家陽台那個生鏽鐵盒我沒跟媽說喔，保密到底！」"
          ],
          replies: [
            { id: "nian_d1_su_r1", text: "「算你講義氣。今晚加班先不回去了，幫我跟媽說週末回去喝。」", npcReply: "「好滴，我幫你轉達！別太晚睡喔哥。」", effects: { npc: "sister_nian", affection: 8, trust: 8 } },
            { id: "nian_d1_su_r2", text: "「收到，最近事比較多，晚點再聯絡。」", npcReply: "「嗯嗯，哥你聲音聽起來好累，早點休息。」", effects: { npc: "sister_nian", affection: 4, trust: 4 } }
          ]
        }
      ],
      day2: [
        {
          id: "nian_d2_dream",
          messages: ["「哥，好奇怪喔，我昨晚夢到你站在一個大霧裡一直喊我別過去……你這兩天真的沒事吧？」"],
          replies: [
            { id: "nian_d2_d_r1", text: "「沒事啦，只是冬天快到了日夜溫差大，別胡思亂想。」", npcReply: "「那就好，有事一定要跟妹妹說，不准自己吞下去喔。」", effects: { npc: "sister_nian", affection: 8, trust: 6 } },
            { id: "nian_d2_d_r2", text: "「我很好，你專心準備期末報告吧。」", npcReply: "「好啦，管真嚴，我去趕報告了。」", effects: { npc: "sister_nian", affection: 4 } }
          ]
        },
        {
          id: "nian_d2_photo",
          messages: ["「哥，林知夏姊姊剛才好像也有點擔心你欸，你是不是這兩天都沒好好睡覺？」"],
          replies: [
            { id: "nian_d2_p_r1", text: "「只是最近案子比較趕，過幾天就好了。」", npcReply: "「那你記得多喝熱水，別老是只喝黑咖啡不加糖啦！」", effects: { npc: "sister_nian", affection: 6, trust: 6 } }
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
          label: "約妹妹阿念在車站旁吃熱甜湯（確認童年記憶）",
          summary: "阿念捧著熱紅豆湯跟你聊起舊家陽台與小時候的糗事，平實的親情讓你暫時喘了口氣。",
          npcMessages: [
            "「哥，你手腕上那道疤還在，舊家陽台的生鏽鐵盒和缺角藍彈珠也還在——不管外面怎麼怪，我們家的人都在這。」",
            "「如果有人假裝很了解你，你就拿陽台鐵盒去考他，外人絕對不可能知道的！」"
          ],
          effects: { npc: "sister_nian", affection: 18, trust: 18 }
        },
        {
          id: "nian_d4_campus",
          label: "去大學門口接阿念順便散步聊天",
          summary: "校園外路燈柔和，阿念把剛買的熱烤地瓜塞進你手裡。",
          npcMessages: [
            "「哥，你這幾天眉頭皺得超緊，到底遇到什麼事了？」",
            "「反正不管怎樣，我永遠站你這邊。記住我們小時候的暗號喔。」"
          ],
          effects: { npc: "sister_nian", affection: 16, trust: 20 }
        },
        {
          id: "nian_d4_cafe",
          label: "帶阿念去吃她最愛的泡芙店",
          summary: "甜品店裡暖氣很足，阿念一邊吃泡芙一邊認真盯著你看。",
          npcMessages: [
            "「好久沒跟你這樣安靜坐著吃東西了。」",
            "「哥，如果你這兩天真的覺得不對勁，就回家住幾天好不好？」"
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
            "「{{playerName}}，我是聖安醫院的顧沉。系統提醒你上次領的助眠處方快用完了，這兩週凌晨醒來的頻率有改善嗎？」"
          ],
          replies: [
            { id: "gu_d1_f_r1", text: "「顧醫生早，最近反而老在凌晨三點醒來，還收到很怪的訊息。」", npcReply: "「長期睡眠剝奪偶爾會伴隨入睡前或剛醒時的現實感模糊。先別過度緊張，紀錄好時間，下次回診我們再看。」", effects: { npc: "dr_gu", trust: 8, affection: 4 } },
            { id: "gu_d1_f_r2", text: "「還算穩定，謝謝顧醫生提醒。」", npcReply: "「那就好。盡量避免睡前長時間盯著手機藍光。」", effects: { npc: "dr_gu", trust: 4 } }
          ]
        },
        {
          id: "gu_d1_stress",
          messages: [
            "「早安，{{playerName}}。年底門診失眠患者激增，提醒你若最近工作壓力大，出現輕微耳鳴或時間錯覺先別自己嚇自己，隨時可以回聖安醫院複診。」"
          ],
          replies: [
            { id: "gu_d1_s_r1", text: "「謝謝顧醫生，最近確實有點耳鳴，有空我去掛號。」", npcReply: "「好，規律作息最重要。」", effects: { npc: "dr_gu", trust: 7, affection: 4 } }
          ]
        },
        {
          id: "gu_d1_ward",
          messages: [
            "「{{playerName}}，剛下大夜班順手回訪一下近況。對了，你這陣子如果晚上收到奇怪的推銷或惡作劇訊息，記得直接開勿擾模式，睡眠比什麼都重要。」"
          ],
          replies: [
            { id: "gu_d1_w_r1", text: "「顧醫生辛苦了，我會注意休息。」", npcReply: "「嗯，有狀況再訊息我。」", effects: { npc: "dr_gu", trust: 6, affection: 5 } }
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
            { id: "gu_d2_h_r2", text: "「也許你說得對，是我太累了。」", npcReply: "「好好睡一覺再判斷，對你比較好。」", effects: { npc: "dr_gu", trust: 4 } }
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
            "「今天兒科加護病房又收了一位情況很不樂觀的小病人，家屬在走廊崩潰的樣子讓人很難受。……抱歉，跟你說了些沉重的話，你今天還好嗎？」"
          ],
          replies: [
            { id: "gu_d2_c_r1", text: "「醫生每天面對這些真的很不容易，辛苦你了。」", npcReply: "「謝謝。有時看著那些無能為力的家屬，真的會覺得命運很殘酷。」", effects: { npc: "dr_gu", trust: 10, affection: 6 } }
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
            "「{{playerName}}，剛才在新聞資料室翻到 2023 年 12 月的一份空白剪報，上面連記者署名都被抹掉了。你身邊最近有沒有覺得時間怪怪的？」"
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
            { id: "song_d2_b_r1", text: "「現在還不確定真假，等我有確鑿證據再跟你交換情報。」", npcReply: "「夠謹慎，我欣賞你。那我們各查各的，後天再對口供。」", effects: { npc: "reporter_song", trust: 12, affection: 6 } },
            { id: "song_d2_b_r2", text: "「我把昨天新聞和手機的怪截圖先傳給你參考。」", npcReply: "「謝啦！這素材太有意思了……先別問我怎麼用，過兩天你就知道了。」", effects: { npc: "reporter_song", trust: 5, suspicion: 8, anomalyLevel: 5 } }
          ]
        },
        {
          id: "song_d2_xu",
          messages: [
            "「對了，許嘉言如果跟你說我不可信，別急著全信他。三年前 1209 報導被撤稿那天，他可是乖乖簽了保密協議的人。」"
          ],
          replies: [
            { id: "song_d2_x_r1", text: "「我只看客觀證據，不會偏聽任何一邊。」", npcReply: "「這句話像樣。有這種判斷力，我們遲早會合作。」", effects: { npc: "reporter_song", trust: 10, affection: 6 } }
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
      day1Text: "「明天下午 14:20，{{city}}市中心地鐵線會因為訊號故障全線暫停 18 分鐘。」",
      verifyChannel: "news",
      accurate: {
        newsHeadline: "【突發】14:20 {{city}}主幹地鐵訊號故障，服務受阻 18 分鐘後恢復",
        newsSummary: "今日下午 14:20，{{city}}市中心主幹地鐵線因訊號系統突發故障全線暫停，列車延誤整整 18 分鐘後始恢復正常營運。",
        newsTime: "Day 2 14:42",
        npcComment: "周予安：「剛看新聞，下午兩點二十地鐵真的停了 18 分鐘！還好我們那時候沒搭車。」",
        noteStatus: "verified",
        noteDetail: "核實結果：今日 14:20 {{city}}主幹地鐵確實發生訊號故障，停駛 18 分鐘，與預言完全一致。"
      },
      deviated: {
        newsHeadline: "【突發】14:20 {{city}}市中心變電站起火引發局部停電，地鐵運作正常",
        newsSummary: "今日下午 14:20，{{city}}市中心商業區一座變電站冒煙起火，造成周邊街區短暫停電 18 分鐘，主幹地鐵線全程正常運行。",
        newsTime: "Day 2 14:42",
        npcComment: "周予安：「剛才市中心變電站起火停電了，幸好地鐵沒停，不然晚上回家就慘了。」",
        noteStatus: "debunked",
        noteDetail: "核實結果：14:20 確實發生事故，但現實為市中心變電站起火停電，主幹地鐵運作正常，與對方描述存在出入。",
        clueId: "clue_pred_deviation"
      }
    },
    P2: {
      id: "P2",
      title: "好友遺失物品預言",
      day1Text: "「明天早上，周予安會在公司樓下咖啡店弄丟他的門禁卡，還差點被主管罵。」",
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
      day1Text: "「天氣預報說明天大晴天，但明天傍晚 18:05 會突然下起暴雨，你家附近路口會有貨車急煞翻車。」",
      verifyChannel: "news",
      accurate: {
        newsHeadline: "【快訊】18:05 {{city}}突降反常暴雨，住宅區路口貨車打滑翻覆",
        newsSummary: "氣象台原先預報今日晴朗，未料傍晚 18:05 烏雲驟聚並降下傾盆大雨。{{city}}一處住宅區主幹道路口發生中型貨車急煞側翻事故。",
        newsTime: "Day 2 18:24",
        npcComment: "周予安：「剛才 18:05 突然暴雨嚇我一跳！熱搜全是你家附近路口貨車翻車的照片，你沒淋濕吧？」",
        noteStatus: "verified",
        noteDetail: "核實結果：18:05 確實突降暴雨，附近路口發生貨車急煞翻車，與預言完全吻合。"
      },
      deviated: {
        newsHeadline: "【快訊】18:05 {{city}}鄰區驟雨，一輛白色婚車轉彎打滑撞上護欄",
        newsSummary: "今日傍晚 18:05 {{city}}局部降下突發驟雨，鄰區高架橋下發生一輛白色婚禮禮車急煞撞欄意外，主住宅區路口並無貨車事故。",
        newsTime: "Day 2 18:24",
        npcComment: "周予安：「18:05 真的突然下雨了！不過新聞說出事的是一輛白色婚車，還是在鄰區那邊。」",
        noteStatus: "debunked",
        noteDetail: "核實結果：18:05 確實突降驟雨，但事故車輛為鄰區的白色婚車，並非附近路口的貨車。",
        clueId: "clue_pred_deviation"
      }
    },
    P4: {
      id: "P4",
      title: "職場專案調動預言",
      day1Text: "「明天上午十點，許嘉言會突然被調去接手一個叫『北區舊檔案重整』的臨時專案。」",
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
      caption: "泛黃的童年合照。你和妹妹阿念站在舊家陽台花盆旁笑得很開心，那時候誰也沒想過長大後會遇到這些事。",
      unstableCaption: "泛黃的童年合照——但照片邊緣浮現微弱雜訊，站在阿念身旁的你的輪廓似乎比昨天更模糊了一些。",
      inspectClue: "花盆底下正是你和阿念小時候藏著生鏽糖果鐵盒與缺角藍色彈珠的位置。"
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
      time: "Day 5 11:40",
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
              alt_lover: "「因為要穿過兩條時間線的縫隙，代價比你想像的大得多。前面那麼多次我都太晚找到你了……但這次剛剛好，我還來得及。」",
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
              alt_lover: "「在這條線裡，也許我們還沒走到那一步，或者你已經忘了。但在我這裡，我連你喝咖啡不加糖、緊張時會轉左手無名指都知道。」",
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
              alt_lover: "「那是你選錯人、走錯路之後的結果。只要這七天你聽我的，我們可以把它改寫回原本該有的樣子。」",
              imposter: "「那是原始軌跡 T0 的終點。你不喜歡這個結局對吧？沒關係，從明天開始，我們一步一步把它換掉。」",
              desperate_shifter: "「那是 12 月 9 日如果不避開就會降臨的厄運……我看過太多人因為不信而後悔，你一定不想走到那一步。」",
              guilty_insider: "「那是三年週期重疊後，1209 靜默事故再次啟動的結果。如果你按原本軌跡走，沒有人會記得那天發生過什麼。」"
            },
            effects: { trustContact: 5 }
          }
        ],
        farewellTemplate: "「我知道你現在半信半疑。給你一個證明——{{predictionText}}明天自己確認。凌晨三點再見。」",
        disconnectNotice: "訊號已斷開，距離下次 03:00 尚餘 23 小時 56 分鐘"
      },
      daytime: {
        objective: "天亮了，一切看似恢復正常。回覆聯絡人們的日常訊息，留意昨晚留下的線索。",
        newsItems: [
          {
            id: "d1_news_1",
            source: "{{newsOutlet}}",
            time: "Day 1 11:30",
            headline: "{{city}}十二月初氣溫轉涼，氣象台預報未來三日以晴到多雲為主",
            summary: "受乾燥氣流影響，{{city}}市區早晚溫差略大，市民外出建議攜帶薄外套。"
          },
          {
            id: "d1_news_2",
            source: "科技與通訊觀察",
            time: "Day 1 15:10",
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
        objective: "查看新聞與聊天室核實昨晚預言，並與新舊聯絡人交流日常近況。",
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
              alt_lover: "「……你果然很敏銳。（對方正在輸入中持續許久後重打）沒錯，我的世界跟你的世界，從三年前的某個夏天就分叉了。但你還是你，這點沒有變。」",
              imposter: "「不可能有誤差，你再核對一次新聞吧。」",
              desperate_shifter: "「怎麼會有誤差？我明明照著紀錄告訴你的……」",
              guilty_insider: "「檔案時間軸與現實不該有偏差，除非你這裡已經開始偏移。」"
            },
            effects: { unlockClue: "clue_alt_drift", trustContact: -5 },
            clueText: "03:00 聯絡人回應預言出入時稱：其所在世界與本現實於三年前的某個夏天已分叉。"
          },
          {
            id: "d2_q3",
            label: "「今天我手機裡出現的異常（銀行／日曆／相簿）也是你動的手腳？」",
            answers: {
              future_self: "「不是我！那是兩條時間線靠得太近產生的『溢流』！你別亂點日期不對的檔案。」",
              alt_lover: "「不是我故意弄的……大概是我這邊的記憶太重，不小心滲透到你手機裡了吧。」",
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
        objective: "傍晚的重大抉擇即將到來，請留意訊息並自行判斷是否改變行程。",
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
              alt_lover: "「別被他們影響。只有我記得的才是對你最好的過去，其他人腦子裡的碎片都是干擾。」",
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
              alt_lover: "「我怎麼可能害你？如果我真的想傷害你，我何必拼了命穿過 {{attemptCount}} 次失敗也要找回你？」",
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
              alt_lover: "「因為那是我最後一次聽到你聲音的時間。」",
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
              alt_lover: "「舊的記憶本來就會慢慢褪色。不用執著那些過去的字句，只要記住我現在告訴你的就好。」",
              imposter: "「只是快取資料錯亂而已，完全正常。你只要照著 03:00 裡面的指示做，我會幫你把所有資料『重新同步』回乾淨狀態。」",
              desperate_shifter: "「照片跟文字自己變了？……我這邊沒動過任何檔案，這代表 12 月 9 日的置換已經開始加速了。」",
              guilty_insider: "「歷史雜湊被改寫，代表有人正在後台抹除 1209 的痕跡。你把備忘錄留好，明天我會把關鍵檔案傳進 03:00。」"
            },
            effects: { anomalyLevel: 10 }
          },
          {
            id: "d4_q4",
            label: "「你既然這麼了解我——那我跟妹妹阿念小時候在舊家陽台埋了什麼？」",
            answers: {
              future_self: "「生鏽的鐵皮糖果盒，裡面裝著一顆缺角的藍色彈珠。我連那天你摔破左手腕沒敢告訴媽都記得清清楚楚。現在你肯信我了嗎？」",
              alt_lover: "「你以前跟我聊過……是一個生鏽的鐵盒子對吧？裡面裝著你小時候的寶貝彈珠。你看，你說過的每件小事我都放在心上。」",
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
              alt_lover: "「我不要什麼宏大的理由。我只要一個沒有失去你的未來。哪怕要毀掉這條線裡的某些東西，我也在所不惜。」",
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
          alt_lover: "「明天把林知夏跟其他人的聯絡方式全部拉黑，把你的定位權限交給 03:00 App。不要留戀這條殘破的線，後天凌晨三點，我會打開通道接你過來。」",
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
              alt_lover: "「那是這條世界的修正機制！它不想讓我帶走你！答應我，明天一定要按我說的做！」",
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
              alt_lover: "「對這個世界的人來說，你會消失。但對我們來說，那叫回家。」",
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
            minTrust: 60,
            successReply: "「我早就感覺到這幾天不對勁了……（她握緊了你的手）不管明天會發生什麼，哪怕整個世界都忘記我們，我都會在明天跟你待在一起。」",
            failReply: "「……{{playerName}}，你這幾天都沒睡好吧？你說的這些太可怕了，我覺得你應該先去看醫生，我需要冷靜一下。」"
          },
          zhou_yuan: {
            minTrust: 60,
            successReply: "「雖然聽起來扯到爆，但你是我認識十幾年的人，我信你。明天我幫你盯著外部動靜，一有狀況我立刻拉你走。」",
            failReply: "「哥們，你這真的太像壓力過大產生幻覺了……你這兩天對我愛理不理的，我真的沒辦法立刻相信。」"
          },
          xu_jiayan: {
            minTrust: 60,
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
            minTrust: 60,
            successReply: "「哥，不管那個半夜三點找你的人是誰，你都要平平安安回來！我今晚不睡了，隨時開著手機等你電話。」",
            failReply: "「哥你別嚇我啊……你是不是最近工作壓力太大了？明天我陪你去聖安醫院看看好不好？」"
          },
          dr_gu: {
            minTrust: 60,
            successReply: "「……看來三年前 1209 的事真的回來了。我把當年封存的急診事故座標與時間表同步給你，如果明天有人叫你獨自去北岸舊防波堤，那是替換祭壇，絕不能去。」",
            failReply: "「{{playerName}}，從醫學角度來看，你現在的描述已經非常接近急性妄想反應。我建議你立刻停止查看那個異常程式。」"
          },
          reporter_song: {
            minTrust: 65,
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
     九、異常錨點「9 選 2」隨機細微異常池（零系統開估，含跨 App 抓漏）
     ======================================================================== */
  anchorAnomalyPool: [
    {
      id: "anom_diet_flip",
      title: "飲食習慣紀錄出入",
      message: "「順路經過咖啡店，幫你帶了你平常最愛喝的特濃焦糖甜拿鐵，還有樓下那家加滿香菜的湯麵，先放你桌上了喔。」",
      probeLabel: "「你剛剛是不是說錯什麼了？我平常不喝甜咖啡也不吃香菜啊。」",
      probeReply: "「……咦？真的嗎？可我印象裡你每次都點這個啊……抱歉，大概是我最近太累記混了。」",
      brushLabel: "「謝啦，待會忙完過去拿。」",
      brushReply: "「不客氣，趁熱吃吧。」",
      clueText: "{{anchorNPC}} 買了特濃焦糖甜拿鐵與加滿香菜的湯麵，並稱這是你平常最愛吃的品項。"
    },
    {
      id: "anom_cross_bank",
      title: "昨晚行蹤與銀行明細出入",
      message: "「昨晚我們一起在城南吃那家麻辣火鍋吃到十一點多，你今天起床胃還好嗎？」",
      crossApp: { type: "bank", tx: { id: "tx_cross_bento", date: "昨晚 20:15", title: "家樓下便利店便當", amount: "-42", positive: false, anomaly: false } },
      probeLabel: "「等等，我昨晚根本沒去城南吃火鍋，我自己在樓下買了便當。」",
      probeReply: "「……什麼？不會吧，我手機裡還留著昨晚的印象……算了，可能我跟別的飯局搞混了。」",
      brushLabel: "「還好，沒什麼事，先忙吧。」",
      brushReply: "「那就好，今天多喝點溫水。」",
      clueText: "{{anchorNPC}} 稱昨晚與你在城南吃火鍋至十一點；銀行明細顯示昨晚 20:15 你在家樓下便利店消費 $42 購買便當。"
    },
    {
      id: "anom_cross_feed",
      title: "加班說法與社群動態出入",
      message: "「今天這邊冷氣壞了快熱死，我還在位子上趕進度加班，晚上可能晚點回你。」",
      crossApp: { type: "feed", post: { id: "post_cross_beach", time: "15 分鐘前", body: "終於請完長假回來了，雨夜海邊的風吹完舒服多了。", likes: 27, comments: ["阿凱：羨慕！長假玩得開心嗎？", "小晴：海邊好美～"], anomaly: false } },
      probeLabel: "「你剛才不是還在動態發海邊照片說請完長假嗎？怎麼又在加班？」",
      probeReply: "「……啊？我什麼時候請長假去海邊了？我這整個禮拜都在市區啊，你是不是看錯帳號了？」",
      brushLabel: "「辛苦了，記得多喝水早點休息。」",
      brushReply: "「謝啦，忙完再找你。」",
      clueText: "{{anchorNPC}} 在訊息中表示正在加班，其社群帳號 15 分鐘前卻發布海邊貼文稱剛結束長假。"
    },
    {
      id: "anom_cross_cal",
      title: "出國說法與日曆排程出入",
      message: "「你不是說這週日已經買好機票準備搬去國外了嗎？怎麼還在這邊約吃飯？」",
      crossApp: { type: "calendar", event: { id: "cal_cross_work", day: 4, title: "部門例行週會與進度核對", time: "14:00", location: "公司會議室", anomaly: false } },
      probeLabel: "「你說什麼？我日曆上全是正常排程，我從沒買過出國機票。」",
      probeReply: "「……是我記錯了嗎？我腦子裡剛才很清楚閃過你打包行李的畫面，真奇怪。」",
      brushLabel: "「沒有啦，我最近都在這邊，回頭再約。」",
      brushReply: "「喔喔，好，那之後再敲時間。」",
      clueText: "{{anchorNPC}} 稱你已買機票準備搬去國外，但日曆上皆為本地常規工作排程。"
    },
    {
      id: "anom_slip_hokkaido",
      title: "日常對話中的北海道口誤",
      message: "「剛才那件事細節有點雜——就像前年我們去北海道看雪弄丟行程表那次一樣，反正先照原計畫處理吧。」",
      probeLabel: "「你剛才順口提的那句……我們前年什麼時候一起去過北海道？」",
      probeReply: "「……咦？我們沒去過嗎？我剛剛打字的時候順手就帶出來了，連當時雪下很大都記得清清楚楚。」",
      brushLabel: "「好，謝謝，我待會馬上處理。」",
      brushReply: "「嗯，有問題再跟我說。」",
      clueText: "{{anchorNPC}} 在閒聊中順口提及「前年一起去北海道看雪」，但兩人並無該段旅遊紀錄。"
    },
    {
      id: "anom_pet_name",
      title: "突如其來的親密稱呼",
      message: "「親愛的，我今晚會稍微晚點回去，你下班回家記得順路買瓶鮮奶放冰箱喔。」",
      probeLabel: "「……你剛剛叫我什麼？還有我們沒住在一起吧？」",
      probeReply: "「……等等，我剛剛有打這句嗎？我看聊天紀錄確實是我帳號發的，但我完全沒印象打過這幾個字。」",
      brushLabel: "「你是不是傳錯人了？我先去忙了。」",
      brushReply: "「啊、大概按錯視窗了吧，抱歉抱歉。」",
      clueText: "{{anchorNPC}} 突然以同居口吻稱呼「親愛的」並叮囑買鮮奶，追問後稱對發送該句毫無印象。"
    },
    {
      id: "anom_fake_item",
      title: "不存在的共同物件",
      message: "「對了，你上次借我那把綠色摺疊傘，還有你書桌抽屜裡那張舊音樂會票根，我這幾天整理完一起還你。」",
      probeLabel: "「我從來沒有綠色摺疊傘，也沒去過什麼音樂會啊，你確定是我的？」",
      probeReply: "「怎麼可能……傘柄上還貼著你名字的縮寫貼紙啊。等等，我剛翻了一下玄關，傘筒裡竟然是空的。」",
      brushLabel: "「好啊，不急，有空再拿給我。」",
      brushReply: "「行，那我先收起來。」",
      clueText: "{{anchorNPC}} 提及要歸還綠色摺疊傘與舊音樂會票根，追問後對方查看玄關稱傘筒為空。"
    },
    {
      id: "anom_funeral_comfort",
      title: "關於上星期喪禮的安慰",
      message: "「這幾天看你臉色一直不太好……別太難過了，上星期喪禮結束後你都沒好好睡覺吧？想找人說說話隨時打給我。」",
      probeLabel: "「你說什麼喪禮？上星期根本沒有發生這種事。」",
      probeReply: "「……抱歉，我腦子剛才突然嗡了一聲。明明前一秒還覺得大家剛穿黑衣服見過面……別理我，我大概太累了。」",
      brushLabel: "「沒事，這幾天只是工作比較累而已。」",
      brushReply: "「那就好，記得早點休息。」",
      clueText: "{{anchorNPC}} 安慰你「上星期喪禮結束後沒睡好」，追問後表示剛才瞬間以為眾人曾穿黑衣見面。"
    },
    {
      id: "anom_ghost_reply",
      title: "無前文的舊天台赴約回覆",
      message: "「好，那我現在出門去舊天台等你，風有點大你記得多穿一件。」",
      probeLabel: "「等等，我根本沒約你去舊天台，你往上翻看看對話紀錄？」",
      probeReply: "「……奇怪，上面真的沒有你發的訊息。可我剛才明明看見通知跳出來寫著『老地方見』才回覆的……」",
      brushLabel: "「你先別出門，我現在還在忙，晚點再聊。」",
      brushReply: "「喔好，那我先不出門了，你忙完叫我。」",
      clueText: "{{anchorNPC}} 突然回覆要前往「舊天台」赴約，聊天紀錄中並無任何對應邀約訊息。"
    }
  ],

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
        { label: "「你最近是不是也太累了？」", npcReply: "「對啊眼花按錯頭像，晚上一定要早點睡。」" }
      ]
    },
    {
      id: "rh_wrong_meeting",
      firstMessage: "「慘了，我剛才一路狂奔到三樓會議室，結果推開門空無一人，才發現例會是明天下午不是今天……我腦子真的要重開機了。」",
      recalledNotice: null,
      apologyMessage: "「白跑一趟還滿頭大汗，你今天行程沒記錯吧？」",
      replies: [
        { label: "「辛苦了，先去買杯咖啡冷靜一下吧。」", npcReply: "「必須的，立刻去買冰美式壓壓驚。」" },
        { label: "「我也偶爾會把週幾搞混，沒事啦。」", npcReply: "「看來大家都需要放假了哈哈。」" }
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
      requiresTruth: { anyOf: [{ contactIdentity: "alt_lover" }, { contactIdentity: "desperate_shifter" }] },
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
      title: "死亡登記證明書掃描件",
      minDay: 5, maxDay: 6, app: "gallery",
      requiresTruth: { anyOf: [{ contactIdentity: "future_self" }, { contactIdentity: "desperate_shifter" }, { day7Crisis: "midnight_crash" }] },
      notification: { title: "相簿 / 系統附件", body: "自動同步了 1 份官方文件掃描件" },
      display: { photoId: "photo_evt_death_cert", photoTitle: "SCAN_CERT_20261209.IMG", dateStamp: "2026/12/09", caption: "泛白歪斜的死亡登記證明書掃描件。姓名欄印著「{{playerName}}」，死亡日期為 2026年12月09日；死因欄被大片黑墨塗抹，底部寫著手寫紅字：「這次一定不能再讓這張紙生效。」", canvasScene: "death_cert" },
      choices: [
        { id: "evt_death_cert_inspect", label: "放大檢視底部手寫紅字", feedback: "螢幕伴隨低頻聲短暫閃爍——掃描件右下角隱約壓著聖安醫院 1209 封存章的殘影。", effects: { anomalyLevel: 25, unlockClue: "clue_death_cert_handwriting" }, clueText: "相簿同步一份 2026/12/09 的個人死亡證明掃描件，印有聖安醫院章殘影與手寫紅字「這次一定不能再讓這張紙生效。」。" }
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
      epilogue: "凌晨 03:00，你在 03:00 終端機按下確認的瞬間，一行冰冷的 `REQ: LOG_MIRROR_OUT — 100%` 劃過螢幕。\n沒有身份奪權，沒有記憶消失。不到十分鐘，宋清霧與許嘉言聯手將 2023/12/09 靜默事故的完整醫療封存紀錄、基站異常日誌與幕後簽字名單同步推送上全城頭條。天亮前，聖安醫院與相關企業的公關徹底崩潰，顧沉在清晨發來短短兩個字：「謝謝。」\n未知聯絡人發來最後一條訊息：「三年前沒能說出口的話，終於見光了。謝謝你相信一個有罪的人。」隨後帳號永久註銷。",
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
      epilogue: "當你按下「確認傳送驗證碼」的瞬間，手機螢幕閃過一行冰冷的進度條：『IDENTITY_WRITE：100% — 歡迎回來，{{playerName}}』。\n天亮了。訊息跳出林知夏溫柔的早安問候，周予安約你中午吃飯，阿念問你週末回不回家。一切看起來完美無缺——直到你試圖打字回覆。\n無論你怎麼點擊鍵盤，輸入框都毫無反應。下一秒，訊息欄自己用你的帳號回覆了所有人：「早安！我今天心情特別好。」\n你抬起頭，看見門外走進來一個長著你這張臉的人，正對著鏡子練習微笑。",
      finalPhoneState: { theme: "theme-corrupted", statusTime: "08:15", statusTimeline: "TX", batteryText: "03:00%", hideAnomalyApp: false }
    },
    {
      id: "ending_scapegoat",
      code: "TRAGIC ENDING // 05",
      title: "替死鬼結局・命運置換",
      priority: 6,
      epilogue: "你相信了那份令人心碎的哀求，於 12 月 9 日凌晨三點獨自走進濃霧瀰漫的北岸舊防波堤側門。\n03:00 整，全城手機訊號驟然靜默三分鐘。刺骨的寒意瞬間鎖住你的呼吸，你這才想起顧沉提過的那句話——這裡從來不是避風港，而是 2023/12/09 留下的原事故點。\n意識沉入黑暗前，手機螢幕亮起一則來自聖安醫院兒科的即時快訊：「奇蹟康復！一名命危重症孩童於今晨三點生命徵象突然全面穩定。」未知聯絡人最後傳來三個字：「對不起。」",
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
    }
  ]
};