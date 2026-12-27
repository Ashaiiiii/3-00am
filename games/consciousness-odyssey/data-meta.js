/* ==========================================================================
   《意識之途：無盡命運》 — 核心常數、6 大起點、標籤、12 印記、30 稱號、20 結局
   ========================================================================== */

export const GAME_ID = "consciousness-odyssey";
export const GAME_VERSION = "1.0";
export const ASSET_VERSION = "20261227e";

export const DESTINY_TAG_IDS = [
  "#王權血脈",
  "#自由意志",
  "#秘術感知",
  "#命運賭徒",
  "#星辰火種",
  "#夢境織網"
];

export const MORTAL_BLANK_ORIGIN = {
  id: "mortal_blank",
  name: "無名凡人",
  english: "Blank Consciousness",
  summary: "無名無姓、零殺機零負債嘅純粹白紙意識，一切命運全由今世親手抉擇。",
  flavor: "「乜都唔記得唔係壞事，至少呢條路點行，由頭到尾都係你自己揀。」",
  ageRange: [20, 20],
  maxAgeRange: [82, 82],
  stats: { consciousness: 75, power: 42, karma: 0, threat: 10 },
  tags: [],
  proText: "零負債、低殺機、完全自由；第 5–7 段保持零宿命可觸發專屬《無名者的石碑》",
  conText: "開局無任何特殊標籤與加成"
};

export const ORIGINS = [
  {
    id: "exiled_throne",
    name: "流亡王座宿命",
    english: "Exiled Throne Destiny",
    icon: "crown",
    summary: "昔日滅國王族嘅最後一縷意識，胸口仍燃住舊王朝嘅餘燼。",
    flavor: "「王冠碎晒唔緊要，只要你仲記得自己姓咩，呢張椅遲早都要歸位。」",
    unlockHint: "曾於王城亂局中喚醒古老王權之脈，或踏上王座終局",
    proText: "開局自帶 #王權血脈、權能偏高（58），王城舊部與貴族認得出你",
    conText: "高殺機開局（42），政敵與刺客由第一步起便在暗中盯緊你",
    ageRange: [21, 23],
    maxAgeRange: [78, 82],
    stats: { consciousness: 72, power: 58, karma: 5, threat: 42 },
    tags: ["#王權血脈"],
    accent: "#f59e0b"
  },
  {
    id: "wasteland_wanderer",
    name: "荒原孤狼宿命",
    english: "Wasteland Lone Wolf",
    icon: "compass",
    summary: "冇包袱亦唔靠權貴，憑一雙腳同直覺行遍裂谷與荒城。",
    flavor: "「荒原啲風刮面好痛，但至少唔會喺背後捅你一刀。」",
    unlockHint: "曾親手撕開宿命束縛，或無盟無援獨自走到旅途後期",
    proText: "開局自帶 #自由意志、殺機極低（6），身心堅韌自由",
    conText: "獨來獨往，無法依賴貴族封賞或教會勢力庇護",
    ageRange: [20, 23],
    maxAgeRange: [82, 86],
    stats: { consciousness: 78, power: 48, karma: 8, threat: 6 },
    tags: ["#自由意志"],
    flags: { loneWolf: true },
    accent: "#10b981"
  },
  {
    id: "forbidden_apprentice",
    name: "禁書學者宿命",
    english: "Forbidden Scholar",
    icon: "scroll",
    summary: "偷睇過禁書頁角嘅舊塔學者，對符文、煉金與古語天生敏銳。",
    flavor: "「師父話唔准揭第 77 頁，咁我淨係揭咗半頁，應該唔算犯規掛？」",
    unlockHint: "曾在星石或沉沒典籍中意外叩開秘術之門",
    proText: "開局自帶 #秘術感知，洞察符文與秘藥奧秘",
    conText: "初始意識偏低（58），更易提前引動古神低語與禁忌典籍",
    ageRange: [19, 22],
    maxAgeRange: [76, 80],
    stats: { consciousness: 58, power: 46, karma: 0, threat: 18 },
    tags: ["#秘術感知"],
    accent: "#a78bfa"
  },
  {
    id: "abyss_gambler",
    name: "深淵賭徒宿命",
    english: "Abyss Gambler",
    icon: "dice",
    summary: "曾經用半條命同惡魔對賭贏番嚟，擅長出千、談判同踩鋼線。",
    flavor: "「輸咗最多返去地獄飲茶，贏咗？成個世界嘅命運都係我籌碼。」",
    unlockHint: "曾在深淵賭桌或黑帆牌局中敢於孤注一擲並贏下籌碼",
    proText: "開局自帶 #命運賭徒、權能略高（52），賭桌對弈得心應手",
    conText: "開局負業力（-28），白塔審判庭與光明陣營一見面即抱敵意",
    ageRange: [21, 24],
    maxAgeRange: [76, 80],
    stats: { consciousness: 70, power: 52, karma: -28, threat: 28 },
    tags: ["#命運賭徒"],
    accent: "#f43f5e"
  },
  {
    id: "astral_phantom",
    name: "星界遺火宿命",
    english: "Astral Ember",
    icon: "spark",
    summary: "由墜落星火凝結而成嘅異界殘影，天生帶住一點唔屬於凡間嘅星光。",
    flavor: "「我唔知自己由邊粒星跌落嚟，但呢副身體嘅心跳聲，意外地好聽。」",
    unlockHint: "曾在墜落星輝或天外餘燼之間接納異界微光",
    proText: "開局自帶 #星辰火種、高業力（+24）與高意識（84）",
    conText: "凡軀難載異界星火，初始壽元上限明顯縮短（62–66 歲）",
    ageRange: [20, 20],
    maxAgeRange: [62, 66],
    stats: { consciousness: 84, power: 40, karma: 24, threat: 10 },
    tags: ["#星辰火種"],
    accent: "#38bdf8"
  },
  {
    id: "dream_weaver",
    name: "夢境織者宿命",
    english: "Dream Weaver",
    icon: "moon",
    summary: "習慣喺半睡半醒之間穿梭記憶夾縫，意識堅韌得連古神都難侵入。",
    flavor: "「現實咁嘈，偶爾將佢當成一場醒唔番嘅夢，反而容易活落去。」",
    unlockHint: "曾在營火琴聲或銀絲工坊間窺見命運與夢境之線",
    proText: "開局自帶 #夢境織網、超高意識（92），極難陷入精神崩解",
    conText: "長年游走夢境，凡間肉身戰力偏弱（權能僅 26）",
    ageRange: [19, 22],
    maxAgeRange: [78, 82],
    stats: { consciousness: 92, power: 26, karma: 8, threat: 10 },
    tags: ["#夢境織網"],
    accent: "#818cf8"
  }
];

export const ORIGINS_BY_ID = Object.fromEntries(ORIGINS.map((o) => [o.id, o]));
export const DESTINIES = ORIGINS;
export const DESTINIES_BY_ID = ORIGINS_BY_ID;

export const TAGS = [
  "#星辰火種",
  "#秘術感知",
  "#預知之眼",
  "#破曉聖劍",
  "#王權血脈",
  "#影之盟友",
  "#龍鱗庇護",
  "#時間裂隙",
  "#高維視角",
  "#機械義體",
  "#冥界通行證",
  "#深淵內線",
  "#自由意志",
  "#夢境織網",
  "#命運賭徒",
  "#永生者",
  "#假國王替死鬼",
  "#教會黑幕",
  "#海盜盟約",
  "#聖劍覺醒",
  "#自然賜福",
  "#時間沙漏",
  "#星火先知",
  "#凡人本心",
  "#雙重宿命",
  // 負面與枷鎖標籤
  "#惡魔契約",
  "#被通緝",
  "#白塔公敵",
  "#古神低語",
  "#深淵詛咒",
  "#法老印記"
];

export const NEGATIVE_TAGS = [
  "#惡魔契約",
  "#被通緝",
  "#白塔公敵",
  "#古神低語",
  "#深淵詛咒",
  "#法老印記"
];

export const TAG_META = {
  "#星辰火種": { desc: "天外星核餘溫，可淨化深淵、超度亡魂或引導登神。", tone: "astral" },
  "#秘術感知": { desc: "敏銳辨識符文與陷阱，解鎖高階解析選項。", tone: "arcane" },
  "#預知之眼": { desc: "窺見未來數息嘅殺機與真偽，拆穿偽裝與刺客。", tone: "astral" },
  "#破曉聖劍": { desc: "古傳屠魔聖劍，大幅提升戰鬥勝率並解鎖驅魔／斬魔線。", tone: "gold" },
  "#王權血脈": { desc: "流亡王朝血脈印記，打開繼承與公審線。", tone: "gold" },
  "#影之盟友": { desc: "暗巷刺客公會欠你人情，關鍵時刻可劫獄、放煙霧彈或調停。", tone: "arcane" },
  "#龍鱗庇護": { desc: "銀龍恩賜護身符，可硬生生抵擋一次致命刺殺／殺機爆錶。", tone: "gold" },
  "#時間裂隙": { desc: "握住時間褶皺嘅線索，可流放惡魔或步入閉環。", tone: "astral" },
  "#高維視角": { desc: "從更高維度俯瞰命運棋盤，解鎖星界議會與意識飛昇。", tone: "astral" },
  "#機械義體": { desc: "古文明改造肢體，強化權能，但意識低迷時可能引發覆寫危機。", tone: "neutral" },
  "#冥界通行證": { desc: "無頭騎士所贈信物，可免費渡過冥河並查閱前世。", tone: "arcane" },
  "#深淵內線": { desc: "惡魔之子暗中通氣，喺討債與議會局提供關鍵掩護。", tone: "gold" },
  "#自由意志": { desc: "撕毀預言詩章後獲得嘅信念，抵抗古神與命運束縛。", tone: "astral" },
  "#夢境織網": { desc: "穿梭夢境與拍賣會嘅天賦，保護意識穩定。", tone: "arcane" },
  "#命運賭徒": { desc: "喺深淵賭坊敢出千嘅手段與膽色。", tone: "gold" },
  "#永生者": { desc: "脫離凡間壽元限制，踏入永生紀元（每步跨越 10–30 年）。", tone: "immortal" },
  "#假國王替死鬼": { desc: "留喺王座上嘅冒牌貨，將替你抵擋一次致命刺殺。", tone: "neutral" },
  "#教會黑幕": { desc: "手握大主教勾結惡魔嘅鐵證，可反制白塔審判庭。", tone: "gold" },
  "#海盜盟約": { desc: "翡翠港自治領盟友，提升海域奇遇與脫身能力。", tone: "neutral" },
  "#聖劍覺醒": { desc: "通過劍靈心智試煉，破曉聖劍發揮真正鋒芒。", tone: "gold" },
  "#自然賜福": { desc: "世界樹與精靈之林嘅庇護，滋養意識與壽元。", tone: "astral" },
  "#時間沙漏": { desc: "奪得或交換到嘅倒流秘寶，足以改寫年齡與時間線。", tone: "astral" },
  "#星火先知": { desc: "被星火教團奉為先知，威望非凡。", tone: "gold" },
  "#凡人本心": { desc: "於無名石碑刻下真名所覺醒嘅純粹凡心，強力抵抗古神低語與深淵精神侵蝕。", tone: "gold" },
  "#雙重宿命": { desc: "強行融合體內兩股衝突宿命所得嘅異變共鳴，全面強化關鍵檢定與權柄。", tone: "astral" },
  "#惡魔契約": { desc: "紅字血契纏身，午夜討債人隨時敲門，亦會引發契約反噬。", tone: "danger" },
  "#被通緝": { desc: "王國與公會懸賞令在身，暗巷殺機四伏。", tone: "danger" },
  "#白塔公敵": { desc: "審判庭將你列為頭號異端，隨時派遣聖騎士圍剿。", tone: "danger" },
  "#古神低語": { desc: "不可名狀嘅低語喺腦海迴盪，令意識持續動搖。", tone: "danger" },
  "#深淵詛咒": { desc: "來自深淵嘅惡意烙印，折損壽命與氣運。", tone: "danger" },
  "#法老印記": { desc: "吞下古墓紅寶石心臟嘅代價，招來法老跨海索命。", tone: "danger" }
};

export const IMPRINTS = [
  {
    id: "killed_demon",
    name: "斬魔舊債",
    icon: "🗡️",
    summary: "前世曾經斬殺過十字路口嘅惡魔。",
    effectHint: "後世再遇十字路口惡魔時，改由紅髮女繼任者登場，解鎖繼承深淵席位或再斬一次。"
  },
  {
    id: "cheated_demon",
    name: "賭桌黑名單",
    icon: "🎲",
    summary: "前世喺深淵骨骰對賭中出千贏過惡魔。",
    effectHint: "後世再入深淵賭坊，惡魔會換上防出千黑晶盒並冷笑嘲諷你。"
  },
  {
    id: "golden_king",
    name: "黃金石像",
    icon: "🏛️",
    summary: "前世以黃金賢王之名開啟盛世。",
    effectHint: "後世行經王城會見到自己嘅石像，念出王室密咒即可開啟地下秘室。"
  },
  {
    id: "tyrant_overthrown",
    name: "暴政殘灰",
    icon: "🔥",
    summary: "前世做暴君遭眾叛親離、推翻血染王座。",
    effectHint: "後世王國變成共和議會；若帶著舊王室血脈入城，將即刻面對公開審判。"
  },
  {
    id: "was_immortal",
    name: "重組記憶",
    icon: "infinity",
    summary: "前世曾經踏入過永生紀元。",
    effectHint: "後世煉製賢者之石時浮現前世記憶，解鎖精準配方令成功率飆升。"
  },
  {
    id: "killed_by_godslayer",
    name: "銀矛傷痕",
    icon: "⚔️",
    summary: "前世永生之軀曾被弒神者獵團貫穿。",
    effectHint: "後世再遇弒神者時，即場睇穿白銀長矛破綻，解鎖絕地反殺。"
  },
  {
    id: "saved_dragon",
    name: "幼龍羈絆",
    icon: "🐉",
    summary: "前世割血救過山谷中瀕死嘅幼龍。",
    effectHint: "後世踏入龍骨峽谷，長大嘅銀龍會認出你並主動獻上護心鱗甲。"
  },
  {
    id: "spark_legacy",
    name: "星火先知",
    icon: "🕯️",
    summary: "前世將不朽之光分予世人，薪火相傳。",
    effectHint: "後世大陸誕生「星火教團」，絕境時無條件相救，並開啟朝聖事件。"
  },
  {
    id: "devoured_mirror",
    name: "鏡中臣服",
    icon: "🪞",
    summary: "前世喺鏡之城吞噬過另一個自己。",
    effectHint: "後世再臨鏡城，倒影會直接臣服成為你嘅意識哨兵。"
  },
  {
    id: "betrayed_shadow",
    name: "叛徒印記",
    icon: "🗡️",
    summary: "前世曾經出賣暗影公會換取賞金。",
    effectHint: "後世暗巷遇見刺客無法再用錢收買，對方一見面即認出你背叛氣息。"
  },
  {
    id: "time_looped",
    name: "閉環回響",
    icon: "⏳",
    summary: "前世喺時間裂隙融合平行自我。",
    effectHint: "後世再入時間裂隙會遇見未來自己，獲告知上一世結局並繼承一份前世印記。"
  },
  {
    id: "demon_debt_claimed",
    name: "深淵追魂",
    icon: "🩸",
    summary: "前世被惡魔討債人拖入深淵永囚。",
    effectHint: "後世開局不久必觸發「深淵逃亡殘夢」，可斬心魔或帶出禁術。"
  }
];

export const IMPRINTS_BY_ID = Object.fromEntries(IMPRINTS.map((m) => [m.id, m]));

export const TITLES = [
  // 基礎與里程碑 (6)
  { id: "T01", name: "初醒意識", category: "里程碑", icon: "🌱", desc: "完成第 1 世輪迴，真正醒覺於無盡命運。", hint: "完成一世輪迴的終章" },
  { id: "T02", name: "百年孤客", category: "里程碑", icon: "🕰️", desc: "活過一個半世紀，看盡凡人幾代興衰。", hint: "單世活過百五載風霜" },
  { id: "T03", name: "輪迴十世", category: "里程碑", icon: "infinity", desc: "十世記憶於靈魂深處匯聚成河。", hint: "累計走完十世輪迴" },
  { id: "T04", name: "因果編織者", category: "里程碑", icon: "🕸️", desc: "命運絲線喺你指尖瘋狂收束爆發。", hint: "單局內多次引動前文埋下的因果連鎖" },
  { id: "T05", name: "死神常客", category: "里程碑", icon: "💀", desc: "連冥河擺渡人都記得你中意飲咩茶。", hint: "歷盡老去、被殺、收債與心神崩潰四種歸宿" },
  { id: "T06", name: "意識真神", category: "里程碑", icon: "👁️", desc: "見證過所有二十條命運終章嘅至高存在。", hint: "收齊全部二十條命運終局" },
  // 王權與江湖 (7)
  { id: "T07", name: "黃金賢王", category: "王權江湖", icon: "👑", desc: "令王城萬民歌頌百載嘅明君。", hint: "以仁德與正念穩住王座盛世" },
  { id: "T08", name: "血腥暴君", category: "王權江湖", icon: "🩸", desc: "以鐵腕同鮮血築起恐懼王座。", hint: "於王座爭奪中以鐵血立威" },
  { id: "T09", name: "暗巷盟友", category: "王權江湖", icon: "🗡️", desc: "連最冷血嘅刺客都肯為你留盞燈。", hint: "贏得暗影公會刺客的信任" },
  { id: "T10", name: "白塔公敵", category: "王權江湖", icon: "⛪", desc: "被審判庭寫入最高異端通緝榜首。", hint: "觸怒白塔審判庭成為頭號異端" },
  { id: "T11", name: "聖劍主宰", category: "王權江湖", icon: "⚔️", desc: "令破曉劍靈低頭認主嘅強者。", hint: "奪得破曉長劍或通過劍靈試煉" },
  { id: "T12", name: "鐵血孤狼", category: "王權江湖", icon: "🐺", desc: "權能逼近極巔，單人足以震懾千軍。", hint: "單世力量與權柄登峰造極" },
  { id: "T13", name: "瘟疫終結者", category: "王權江湖", icon: "🧪", desc: "深入灰霧死城，親手斬斷噬時蟲災。", hint: "拯救被灰霧瘟疫封鎖的古城" },
  // 惡魔與深淵 (5)
  { id: "T14", name: "惡魔債主", category: "惡魔深淵", icon: "📜", desc: "簽得落血契，就洗得甩惡魔債。", hint: "簽下深淵血契後成功脫身或反殺討債使者" },
  { id: "T15", name: "命運老千", category: "惡魔深淵", icon: "🎲", desc: "敢喺惡魔眼皮底下換骰贏永生。", hint: "於深淵骰局中憑膽識瞞天過海" },
  { id: "T16", name: "斬魔登神者", category: "惡魔深淵", icon: "⚡", desc: "一劍斬開猩紅王冠，以凡意識登神。", hint: "斬斷深淵本源並重寫命運" },
  { id: "T17", name: "深淵新王", category: "惡魔深淵", icon: "😈", desc: "坐上硫磺王座，令萬魔俯首稱臣。", hint: "於深淵最終之戰奪下王座" },
  { id: "T18", name: "幽靈船噩夢", category: "惡魔深淵", icon: "🏴‍☠️", desc: "連幽靈船長都嚇到唔敢開第二槍。", hint: "喺迷霧幽靈船上反制船長或超度全船" },
  // 奇幻與意識 (12)
  { id: "T19", name: "永生初踏者", category: "奇幻意識", icon: "infinity", desc: "首次跨過生死門檻，步入永生紀元。", hint: "首次跨越凡人壽元界限" },
  { id: "T20", name: "弒神目標", category: "奇幻意識", icon: "🎯", desc: "永生之軀曾被白銀長矛釘落凡塵。", hint: "永生之身遭白銀長矛獵團終結" },
  { id: "T21", name: "時間竊賊", category: "奇幻意識", icon: "⏳", desc: "向歲月偷返超過二十年青春。", hint: "單世逆轉光陰超過二十年" },
  { id: "T22", name: "莫比烏斯旅人", category: "奇幻意識", icon: "🔄", desc: "喺時間裂隙與過去未來重合。", hint: "與裂隙中的自己完成首尾相接" },
  { id: "T23", name: "龍語契主", category: "奇幻意識", icon: "🐉", desc: "銀龍願為你獻上鱗甲與忠誠。", hint: "獲得古銀龍贈予的護心鱗甲" },
  { id: "T24", name: "世界樹之友", category: "奇幻意識", icon: "🌳", desc: "傾聽千年樹心脈搏而唔傷一枝一葉。", hint: "聆聽千年世界樹並獲得自然認同" },
  { id: "T25", name: "虛空聆聽者", category: "奇幻意識", icon: "🌀", desc: "聽見古神低語卻仍然記住自己名字。", hint: "直面深海古神囈語仍守住自我" },
  { id: "T26", name: "靈魂收藏家", category: "奇幻意識", icon: "🕯️", desc: "夢境拍賣會最神祕嘅常客。", hint: "多次參與午夜夢境拍賣會並成交" },
  { id: "T27", name: "薪火傳承者", category: "奇幻意識", icon: "🔥", desc: "將自身永生之光分散成萬點星火。", hint: "把不朽微光分予後世萬千凡人" },
  { id: "T28", name: "星海飛昇者", category: "奇幻意識", icon: "🌌", desc: "意識超越肉體，踏入高維星海。", hint: "脫離凡胎飛昇星網或踏入星界議會" },
  { id: "T29", name: "鏡城破壁者", category: "奇幻意識", icon: "🪞", desc: "打碎鏡城幻象，令另一個自己臣服。", hint: "喺鏡之城直面並擊破另一個自己" },
  { id: "T30", name: "煉金狂人", category: "奇幻意識", icon: "⚗️", desc: "咩顏色嘅試管都敢一口氣隊晒佢。", hint: "多次飲下未知秘藥仍安然無恙" }
];

export const TITLES_BY_ID = Object.fromEntries(TITLES.map((t) => [t.id, t]));

export const ENDINGS = [
  // 壽命耗盡 (2)
  {
    id: "E01",
    title: "壽終正寢・微光落幕",
    category: "lifespan",
    categoryLabel: "壽命耗盡",
    deathType: "old_age",
    icon: "🌅",
    epilogue: "你喺溫暖晨光中閉上眼，雖然冇成神，亦冇稱霸天下，但你嘅善意化作幾代人茶餘飯後嘅微光故事。意識輕輕散入星風，安詳落幕。",
    hint: "行善積德之人，終會在晨光中安然老去。"
  },
  {
    id: "E02",
    title: "歲月無情・孤老而終",
    category: "lifespan",
    categoryLabel: "壽命耗盡",
    deathType: "old_age",
    icon: "🍂",
    epilogue: "頭髮全白嗰年，舊友早已化土，仇家亦唔記得你個名。你靠住石牆望向黃昏，聽住最後一聲鐘響，悄悄告別呢副用舊咗嘅皮囊。",
    hint: "若一生淡薄孤行，黃昏終將悄然落下。"
  },
  // 俾人殺死 (5)
  {
    id: "E03",
    title: "暗刃奪命・橫死街頭",
    category: "killed",
    categoryLabel: "俾人殺死",
    deathType: "killed",
    icon: "🗡️",
    epilogue: "落雨嘅橫巷入面，刀鋒靜到連水窪都冇起波紋。等你意識到胸口凍咗半拍，懸賞單上已經俾人打咗個紅交叉。",
    hint: "樹敵太多者，難免在某場雨夜聽見身後的刀聲。"
  },
  {
    id: "E04",
    title: "血染王座・眾叛親離",
    category: "killed",
    categoryLabel: "俾人殺死",
    deathType: "killed",
    icon: "👑",
    epilogue: "高高在上咁多年，到頭來將劍插穿你鎧甲嘅，係你最信任嘅近衛。共和軍推翻王座嗰晚，你連遺言都未講完，血已經浸紅石階。",
    hint: "以恐懼築起的王座，終將迎來怒火的清算。"
  },
  {
    id: "E05",
    title: "惡魔收債・靈魂永囚",
    category: "killed",
    categoryLabel: "俾人殺死",
    deathType: "debt",
    icon: "🩸",
    epilogue: "午夜十二點鐘聲一響，紅字血契化作鎖鏈箍實你嘅意識。討債人微笑住摺好羊皮紙：「多謝惠顧，下一世再傾過啦。」",
    hint: "借自紅月十字路口的東西，午夜終會有人前來結帳。"
  },
  {
    id: "E06",
    title: "龍焰焚身・貪婪代價",
    category: "killed",
    categoryLabel: "俾人殺死",
    deathType: "killed",
    icon: "🔥",
    epilogue: "銀色龍焰照亮成個峽谷，你手裡緊握住偷嚟嘅龍蛋或者帶血金幣，下一秒已經化作灰燼。貪念燒得快過任何魔法。",
    hint: "觸碰古龍不肯放手的逆鱗，火光會吞沒一切。"
  },
  {
    id: "E07",
    title: "白塔火刑・異端末路",
    category: "killed",
    categoryLabel: "俾人殺死",
    deathType: "killed",
    icon: "⛪",
    epilogue: "聖光鐘聲同木柴爆裂聲混埋一齊。大主教喺高台宣讀你嘅「異端罪狀」，群眾歡呼住睇住火光吞噬你。佢哋永遠唔知真相喺白塔地底。",
    hint: "與白塔審判庭為敵到底，鐘聲終將響在廣場之上。"
  },
  // 意識崩潰 (2)
  {
    id: "E08",
    title: "意識崩解・虛空迴響",
    category: "collapse",
    categoryLabel: "意識崩潰",
    deathType: "collapse",
    icon: "💔",
    epilogue: "記唔起自己叫咩名，亦分唔清邊一段係今世、邊一段係發夢。意識好似摔碎咗嘅琉璃燈，化作千萬粒雜訊飄散虛空。",
    hint: "當自我徹底耗盡，連夢境都會忘記你的名字。"
  },
  {
    id: "E09",
    title: "古神眷屬・不可名狀",
    category: "collapse",
    categoryLabel: "意識崩潰",
    deathType: "collapse",
    icon: "🐙",
    epilogue: "你終於聽明嗰句跨越百萬年嘅低語，代價係你嘅人類形態同靈魂同時融化。從此海霧裡多咗一隻生滿星眼嘅聲音，日夜向世人唸誦真名。",
    hint: "聆聽深海祭壇最深處的聲音太久，便會不再是凡人。"
  },
  // 永生終結與史詩結局 (11)
  {
    id: "E10",
    title: "弒神之刃・永生終結",
    category: "immortal_end",
    categoryLabel: "永生終結",
    deathType: "killed",
    icon: "⚔️",
    epilogue: "就算你活咗數百年，白銀長矛依然精準刺穿不朽核心。弒神者獵團收起武器：「唔係因為你邪惡，只係世間唔需要永恆嘅統治者。」",
    hint: "不朽並非無敵，持銀矛的獵人始終在暗中盯梢。"
  },
  {
    id: "E11",
    title: "千年風化・記憶枯竭",
    category: "immortal_end",
    categoryLabel: "永生終結",
    deathType: "collapse",
    icon: "🏜️",
    epilogue: "永生冇令你死於利刃，而係令你記太多、失去太多。當最後一幅童年畫面都被遺忘覆蓋，你嘅意識安靜咁枯萎成一粒沉默嘅星塵。",
    hint: "歲月拉得太長時，記憶會成為最沉重的枷鎖。"
  },
  {
    id: "E12",
    title: "永生孤旅・見證星滅",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "🌠",
    epilogue: "所有王國化為沙土，所有語言失傳。你坐喺最後一粒即將熄滅嘅恆星旁邊，微笑住將最後一口酒倒進無邊黑暗。寂寞到極致，反而成咗自由。",
    hint: "當不朽者獨自行至所有星光盡頭，孤獨亦是歸宿。"
  },
  {
    id: "E13",
    title: "黃金盛世・賢王歸位",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "🏛️",
    epilogue: "鐘樓敲響太平盛世第一聲。你以正業力同仁慈穩住王國，後世喺廣場立起你嘅黃金石像，成為下一次輪迴仍會記得嘅傳奇。",
    hint: "懷抱王族血脈與萬民善意，方能迎來鐘樓的禮讚。"
  },
  {
    id: "E14",
    title: "深淵新王・萬魔俯首",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "😈",
    epilogue: "你踩住舊深淵領主嘅灰燼坐上猩紅王座，揮手廢除荒謬嘅靈魂高利貸。無數惡魔俯首山呼新王，從此契約由你定價。",
    hint: "敢踏入深淵最深處挑戰舊主者，或能改寫契約之規。"
  },
  {
    id: "E15",
    title: "斬魔登神・重寫命運",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "⚡",
    epilogue: "破曉聖劍貫穿深淵本源，金光撕破整個永夜天穹。凡間諸國仰望住你化作破曉新星——從此惡魔唔再係命運嘅主宰。",
    hint: "以黎明之刃或星輝火光，直面深淵或世界盡頭的門。"
  },
  {
    id: "E16",
    title: "意識飛昇・高維覺醒",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "💠",
    epilogue: "你徹底放棄血肉，將意識上傳至千年星網。一念之間可同時望見百萬個平行宇宙嘅清晨與黃昏，人類稱你為「無形嘅守望者」。",
    hint: "捨棄血肉錨點，或從更高維度跨過那道門。"
  },
  {
    id: "E17",
    title: "時間閉環・莫比烏斯",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "⏳",
    epilogue: "喺鏡面湖裂隙中央，過去、現在與未來嘅你同時伸出手，指尖相觸嘅一剎，時間摺成一條無始無終嘅銀環。原來一直救你嘅，始終係自己。",
    hint: "在湖面裂開的時間縫隙裡，與另一個自己相擁。"
  },
  {
    id: "E18",
    title: "薪火傳承・意識共生",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "🕯️",
    epilogue: "你親手將胸口嘅不朽之光扯成千絲萬縷，分俾世上每一個唔甘心向命運低頭嘅凡人。你唔再係「一個人」，而係星火教團口中永不熄滅嘅黎明。",
    hint: "面對故人化塵的長夜，願不願把光分給所有人？"
  },
  {
    id: "E19",
    title: "創世大爆炸・新紀元",
    category: "epic",
    categoryLabel: "史詩結局",
    deathType: "epic",
    icon: "💥",
    epilogue: "宇宙熱寂最後一秒，你將積攢無數世嘅意識全部點燃。白光吞沒枯死嘅舊星空，轟然誕生一個更溫柔、更瘋狂嘅全新宇宙。",
    hint: "當萬物歸於冰冷盡頭，留給下一代最後一把火。"
  },
  {
    id: "E20",
    title: "法則締造者・無盡之主",
    category: "true_end",
    categoryLabel: "終極真結局",
    deathType: "epic",
    icon: "🌌",
    epilogue: "造物主微笑住遞過嗰本空白書頁，而你提筆寫低第一條新法則：「凡意識醒覺者，皆可自由改寫命運。」書頁合上，你望向螢幕外面嘅自己——下一世，想點玩？",
    hint: "見證過足夠多的命運終章，素白的書頁便會為你翻開。"
  }
];

export const ENDINGS_BY_ID = Object.fromEntries(ENDINGS.map((e) => [e.id, e]));
