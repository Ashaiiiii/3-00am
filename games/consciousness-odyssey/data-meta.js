/* ==========================================================================
   《意識之途：無盡命運》 — 核心常數、6 大起點、標籤、12 印記、30 稱號、20 結局
   ========================================================================== */

export const GAME_ID = "consciousness-odyssey";
export const GAME_VERSION = "1.0";
export const ASSET_VERSION = "20261229g";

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
  summary: "無名無姓、零負債嘅純粹白紙意識，一切命運全由今世親手抉擇。",
  flavor: "「乜都唔記得唔係壞事，至少呢條路點行，由頭到尾都係你自己揀。」",
  ageRange: [20, 20],
  maxAgeRange: [80, 80],
  stats: { consciousness: 56, power: 46, karma: 0, threat: 18 },
  tags: [],
  proText: "均衡白紙、低殺機零負債；第 5–7 段保持零宿命可觸發專屬《無名者的石碑》",
  conText: "開局無任何特殊標籤與加成，每一步皆需謹慎權衡"
};

export const ORIGINS = [
  {
    id: "exiled_throne",
    name: "流亡王座宿命",
    english: "Exiled Throne Destiny",
    icon: "crown",
    summary: "昔日滅國王族嘅最後一縷意識，胸口仍燃住舊王朝嘅餘燼。",
    flavor: "「王冠碎晒唔緊要，只要你仲記得自己姓咩，呢張椅遲早都要歸位。」",
    unlockHint: "曾於王城亂局中喚醒古老王權之脈，並走過王座終章",
    proText: "開局自帶 #王權血脈、權能偏高（64），王城舊部與貴族認得出你",
    conText: "高殺機開局（44），政敵與刺客由第一步起便在暗中盯緊你",
    ageRange: [21, 23],
    maxAgeRange: [76, 80],
    stats: { consciousness: 56, power: 64, karma: 8, threat: 44 },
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
    unlockHint: "曾撕開宿命束縛，無盟無援獨自走到旅途後段",
    proText: "開局自帶 #自由意志、殺機偏低（10），身心平衡自由",
    conText: "獨來獨往，無法依賴貴族封賞或教會勢力庇護",
    ageRange: [20, 23],
    maxAgeRange: [78, 82],
    stats: { consciousness: 60, power: 50, karma: 6, threat: 10 },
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
    unlockHint: "曾在星石或沉沒典籍中叩開秘術之門並撐過風暴",
    proText: "開局自帶 #秘術感知，洞察符文與秘藥奧秘",
    conText: "初始意識偏低（38），更易提前引動古神低語與禁忌典籍",
    ageRange: [19, 22],
    maxAgeRange: [74, 78],
    stats: { consciousness: 38, power: 50, karma: -6, threat: 22 },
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
    unlockHint: "曾在賭局或翻牌試煉中憑膽色贏下大吉並走得夠遠",
    proText: "開局自帶 #命運賭徒、權能略高（56），賭桌對弈得心應手",
    conText: "開局負業力（-38），白塔審判庭與光明陣營一見面即抱敵意",
    ageRange: [21, 24],
    maxAgeRange: [74, 78],
    stats: { consciousness: 52, power: 56, karma: -38, threat: 32 },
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
    unlockHint: "曾在墜落星輝或天外餘燼之間接納異界微光並歷經風霜",
    proText: "開局自帶 #星辰火種、正業力（+28）與較高意識（68）",
    conText: "凡軀難載異界星火，初始壽元上限明顯縮短（58–62 歲）",
    ageRange: [20, 20],
    maxAgeRange: [58, 62],
    stats: { consciousness: 68, power: 42, karma: 28, threat: 14 },
    tags: ["#星辰火種"],
    accent: "#38bdf8"
  },
  {
    id: "dream_weaver",
    name: "夢境織者宿命",
    english: "Dream Weaver",
    icon: "moon",
    summary: "習慣喺半睡半醒之間穿梭記憶夾縫，意識敏銳卻亦更易窺見禁忌真相。",
    flavor: "「現實咁嘈，偶爾將佢當成一場醒唔番嘅夢，反而容易活落去。」",
    unlockHint: "曾在營火琴聲或銀絲工坊間窺見命運之線並撐過長夜",
    proText: "開局自帶 #夢境織網、高意識（74），較易看穿幻象與謊言",
    conText: "凡間戰力偏弱（權能僅 26），且意識過盛同樣容易觸及不可名狀之真相",
    ageRange: [19, 22],
    maxAgeRange: [76, 80],
    stats: { consciousness: 74, power: 26, karma: 10, threat: 12 },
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
  "#弒我破局",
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
  "#永生者": { desc: "脫離凡間壽元限制，踏入永生紀元（每段路程跨越漫長歲月）。", tone: "immortal" },
  "#假國王替死鬼": { desc: "留喺王座上嘅冒牌貨，將替你抵擋一次致命刺殺。", tone: "neutral" },
  "#教會黑幕": { desc: "手握大主教勾結惡魔嘅鐵證，可反制白塔審判庭。", tone: "gold" },
  "#海盜盟約": { desc: "翡翠港自治領盟友，提升海域奇遇與脫身能力。", tone: "neutral" },
  "#聖劍覺醒": { desc: "通過劍靈心智試煉，破曉聖劍發揮真正鋒芒。", tone: "gold" },
  "#自然賜福": { desc: "世界樹與精靈之林嘅庇護，滋養意識與壽元。", tone: "astral" },
  "#時間沙漏": { desc: "奪得或交換到嘅倒流秘寶，足以改寫年齡與時間線。", tone: "astral" },
  "#星火先知": { desc: "被星火教團奉為先知，威望非凡。", tone: "gold" },
  "#凡人本心": { desc: "於無名石碑刻下真名所覺醒嘅純粹凡心，強力抵抗古神低語與深淵精神侵蝕。", tone: "gold" },
  "#雙重宿命": { desc: "強行融合體內兩股衝突宿命所得嘅異變共鳴，全面強化關鍵檢定與權柄。", tone: "astral" },
  "#弒我破局": { desc: "親手擊碎前世殘影所留下的破局印記，心志與執念不再輕易被輪迴牽動。", tone: "astral" },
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
  { id: "T01", name: "初醒意識", category: "里程碑", icon: "🌱", desc: "喺嚴酷輪迴中真正企穩腳跟嘅意識。", hint: "單世撐過第 10 段，或累計走完三世輪迴" },
  { id: "T02", name: "百年孤客", category: "里程碑", icon: "🕰️", desc: "活過一個半世紀，看盡凡人幾代興衰。", hint: "單世活過百五載風霜" },
  { id: "T03", name: "輪迴十世", category: "里程碑", icon: "infinity", desc: "十世記憶於靈魂深處匯聚成河。", hint: "累計走完十世輪迴" },
  { id: "T04", name: "因果編織者", category: "里程碑", icon: "🕸️", desc: "命運絲線喺你指尖瘋狂收束爆發。", hint: "單局內引動至少 5 次因果連鎖並存活" },
  { id: "T05", name: "死神常客", category: "里程碑", icon: "💀", desc: "連冥河擺渡人都記得你中意飲咩茶。", hint: "歷盡老去、被殺、收債與心神崩潰四種歸宿" },
  { id: "T06", name: "意識真神", category: "里程碑", icon: "👁️", desc: "見證過至少二十條命運終章嘅至高存在。", hint: "見證至少二十條命運終章" },
  // 王權與江湖 (7)
  { id: "T07", name: "黃金賢王", category: "王權江湖", icon: "👑", desc: "令王城萬民歌頌百載嘅明君。", hint: "於第三幕以仁德與正念穩住王座盛世" },
  { id: "T08", name: "血腥暴君", category: "王權江湖", icon: "🩸", desc: "以鐵腕同鮮血築起恐懼王座。", hint: "於王座公審中以鐵腕終局立威" },
  { id: "T09", name: "暗巷盟友", category: "王權江湖", icon: "🗡️", desc: "連最冷血嘅刺客都肯為你留盞燈。", hint: "獲暗影公會信任並在殺機不超 40 下走完第二幕，或於圍剿中憑暗影伏筆脫身" },
  { id: "T10", name: "白塔公敵", category: "王權江湖", icon: "⛪", desc: "被審判庭圍剿仍殺出重圍嘅頭號異端。", hint: "背負 #白塔公敵 在審判庭圍剿中正面突圍並活過三段" },
  { id: "T11", name: "聖劍主宰", category: "王權江湖", icon: "⚔️", desc: "通過破曉劍靈心智試煉，令聖劍認主覺醒。", hint: "完成破曉劍靈心智試煉，令聖劍真正認主覺醒" },
  { id: "T12", name: "鐵血孤狼", category: "王權江湖", icon: "🐺", desc: "兩項狀態同時瀕危仍於刀鋒上連撐四段而不倒。", hint: "在兩項數值同時瀕危的絕境下連撐 4 段" },
  { id: "T13", name: "瘟疫終結者", category: "王權江湖", icon: "🧪", desc: "深入灰霧死城，親手斬斷噬時蟲災並安然生還。", hint: "深入灰霧死城斬殺噬時蟲並安然活過該幕" },
  // 惡魔與深淵 (5)
  { id: "T14", name: "惡魔債主", category: "惡魔深淵", icon: "📜", desc: "背負深淵血契後成功洗清債務並存活。", hint: "背負深淵血契後成功洗清債務並存活" },
  { id: "T15", name: "命運老千", category: "惡魔深淵", icon: "🎲", desc: "喺深淵骰局瞞天過海贏過惡魔並撐至後段。", hint: "於深淵賭坊瞞天過海贏過惡魔並撐至第 10 段" },
  { id: "T16", name: "斬魔登神者", category: "惡魔深淵", icon: "⚡", desc: "歷經輪迴試煉，一劍斬開猩紅王冠登神。", hint: "歷經輪迴後於第三幕斬斷深淵本源登神" },
  { id: "T17", name: "深淵新王", category: "惡魔深淵", icon: "😈", desc: "坐上硫磺王座，令萬魔俯首稱臣。", hint: "於深淵最終之戰硬拚奪下王座" },
  { id: "T18", name: "幽靈船噩夢", category: "惡魔深淵", icon: "🏴‍☠️", desc: "連幽靈船長都嚇到唔敢開第二槍。", hint: "於迷霧幽靈船反制船長或超度全船並撐過第 8 段" },
  // 奇幻與意識 (12)
  { id: "T19", name: "永生初踏者", category: "奇幻意識", icon: "infinity", desc: "跨過生死門檻並於不朽歲月企穩腳跟。", hint: "踏入永生紀元並於不朽歲月中存活至少 3 段" },
  { id: "T20", name: "弒神目標", category: "奇幻意識", icon: "🎯", desc: "永生之軀曾被白銀長矛釘落凡塵。", hint: "永生之身遭白銀長矛獵團終結" },
  { id: "T21", name: "時間竊賊", category: "奇幻意識", icon: "⏳", desc: "向歲月偷返超過二十年青春。", hint: "單世逆轉光陰超過二十年" },
  { id: "T22", name: "莫比烏斯旅人", category: "奇幻意識", icon: "🔄", desc: "喺時間裂隙與過去未來重合。", hint: "與裂隙中的自己完成首尾相接" },
  { id: "T23", name: "龍語契主", category: "奇幻意識", icon: "🐉", desc: "銀龍護心鱗伴你熬過風暴或死劫。", hint: "護住銀龍護心鱗走完第二幕，或憑銀龍庇護硬擋死劫後存活" },
  { id: "T24", name: "世界樹之友", category: "奇幻意識", icon: "🌳", desc: "身負自然賜福仍保持克制走完第二幕。", hint: "獲得 #自然賜福 並全程未令殺機超過 40 完成第二幕" },
  { id: "T25", name: "虛空聆聽者", category: "奇幻意識", icon: "🌀", desc: "聽見古神低語仍守住清醒行至後段。", hint: "直面古神低語事件鏈仍守住清醒行至第 12 段" },
  { id: "T26", name: "靈魂收藏家", category: "奇幻意識", icon: "🕯️", desc: "夢境拍賣會最神祕嘅常客。", hint: "多次參與午夜夢境拍賣會並成交" },
  { id: "T27", name: "薪火傳承者", category: "奇幻意識", icon: "🔥", desc: "將自身永生之光分散成萬點星火。", hint: "把不朽微光分予後世萬千凡人" },
  { id: "T28", name: "星海飛昇者", category: "奇幻意識", icon: "🌌", desc: "意識超越肉體，踏入高維星海。", hint: "歷經輪迴後踏入星界議會或達成意識飛昇終局" },
  { id: "T29", name: "鏡城破壁者", category: "奇幻意識", icon: "🪞", desc: "打碎鏡城幻象並熬過後段試煉。", hint: "於鏡之城擊破另一個自己並活過第 10 段" },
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
  },
  {
    id: "E21",
    title: "焚毀織機・破籠而出",
    category: "true_end",
    categoryLabel: "隱藏真結局",
    deathType: "epic",
    trueEndVariant: "burn_loom",
    isGrandTrueEnd: true,
    icon: "flame",
    epilogue: "你將所有殘留嘅記憶與不甘一併擲入織機核心。銀線寸寸崩斷，白塔與深淵嘅虛影喺烈焰裡無聲瓦解。你再冇讀檔、亦冇轉生，只係踏出碎裂嘅霧門，第一次呼吸到冇劇本嘅風——真實得會痛，卻真正屬於你。",
    hint: "當星盤碎片全數回響，若你敢在第三幕盡頭擲火焚斷銀線，霧門之外或有真正屬於你的風。"
  },
  {
    id: "E22",
    title: "執掌星軌・成為新神",
    category: "true_end",
    categoryLabel: "隱藏真結局",
    deathType: "epic",
    trueEndVariant: "claim_loom",
    isGrandTrueEnd: true,
    icon: "galaxy",
    epilogue: "你接過逐漸冷卻嘅織梭，將自己嘅意識熔鑄成橫亙萬世嘅星軌。從此白塔聖女、惡魔、將軍同審判庭長皆按你嘅新律呼吸，無數迷霧中醒來嘅凡人會聽見你嘅低語——只係再無人記得，你曾經都只係一粒行喺石路上嘅微塵。",
    hint: "當星盤碎片全數回響，若你在第三幕盡頭伸手接過冰冷織梭，萬世命途將隨你的低語流轉。"
  }
];

export const ENDINGS_BY_ID = Object.fromEntries(ENDINGS.map((e) => [e.id, e]));

export const REINCARNATION_TRUTH_CLUES = [
  "「這條石路從來冇終點——每次你以為逃出輪迴，只係走入下一面更深嘅鏡。」",
  "「白塔、深淵同星界議會都在等一個『唔肯照劇本行』嘅異數，而你前世差半步就撕開咗幕布。」",
  "「你身上每一道跨世印記，都唔係恩賜，而係你留俾下一世嘅求救暗號。」",
  "「當一個意識同時記得自己點死、又敢親手燒毀命運牌嗰一刻，觀察者先至會真正望向你。」"
];

// ---------- 雙刃劍命運遺物（核心印記升級為規則改寫系統） ----------
export const FATE_RELICS = [
  {
    tag: "#星辰火種",
    name: "星辰火種",
    shortName: "星辰火種",
    icon: "spark",
    tone: "astral",
    category: "destiny",
    epithet: "遺落於凡軀內的異界微光，脆弱卻熾烈。",
    boon: "每世限一次：抵擋心智歸零或滿溢崩解，將意識拉回安全邊緣後熄滅。",
    bane: "未熄滅時星光易惹暗處矚目（殺機增幅略升）；擋劫碎裂時將反噬鋒芒與光陰。"
  },
  {
    tag: "#預知之眼",
    name: "預知之眼",
    shortName: "預知之眼",
    icon: "eye",
    tone: "astral",
    category: "destiny",
    epithet: "裂開時間微縫的第三重瞳，看得越清，代價越沉。",
    boon: "每幕首次點擊「窺視天機」免消耗意識；翻牌試煉時可偷窺一張底牌。",
    bane: "面對禁忌與異象事件時，精神衝擊與意識扣減顯著加重。"
  },
  {
    tag: "#王權血脈",
    name: "王權血脈",
    shortName: "王權血脈",
    icon: "crown",
    tone: "gold",
    category: "destiny",
    epithet: "流淌於血脈裡的舊朝餘燼，能號令眾人，亦招來利刃。",
    boon: "所有業力變動幅度放大 1.3 倍；在王城與權貴交涉時更具話語權。",
    bane: "鋒芒更難掩藏，權能稍高便會提前引動暗處忌憚與額外殺機。"
  },
  {
    tag: "#惡魔契約",
    name: "猩紅血契",
    shortName: "血契",
    icon: "drop",
    tone: "danger",
    category: "pact",
    epithet: "以紅墨寫於靈魂背面的借據，力量唾手可得，血債如影隨形。",
    boon: "所有正面權能增益放大 1.3 倍，助你更快撬動凡人難敵之勢。",
    bane: "今世殺機極難自然下降，一切平息敵意的手段效果大幅受抑。"
  },
  {
    tag: "#自由意志",
    name: "自由意志",
    shortName: "自由意志",
    icon: "feather",
    tone: "astral",
    category: "destiny",
    epithet: "撕毀既定詩章的叛逆信念，無人能替你執筆，亦無人替你擋刀。",
    boon: "今世「逆命燃燒」上限額外 +1 次；降低被強行鎖入單一勢力圍剿路線的機率。",
    bane: "孤身行走難得權貴與教會庇護，陣營善意與緩和敵意的效果減弱。"
  },
  {
    tag: "#秘術感知",
    name: "秘術感知",
    shortName: "秘術感知",
    icon: "book",
    tone: "arcane",
    category: "destiny",
    epithet: "偷看禁頁一角後留下的感官裂縫，能聽懂符文低語，卻時刻被其反噬。",
    boon: "於秘術與異界事件中解鎖深層異界視界並提升檢定勝算。",
    bane: "每踏出一段路程，理智或光陰皆會承受輕微的禁忌侵蝕。"
  },
  {
    tag: "#白塔公敵",
    name: "白塔公敵",
    shortName: "白塔公敵",
    icon: "tower",
    tone: "danger",
    category: "curse",
    epithet: "刻於審判庭黑名單首頁的異端烙印，絕境中反而激出亡命鋒芒。",
    boon: "面對高壓圍剿與武力檢定時戰意昂揚，勝算與權能斬獲略增。",
    bane: "世俗正業力難以積累，且更易在半路遭遇審判勢力攔截。"
  },
  {
    tag: "#法老印記",
    name: "法老印記",
    shortName: "法老印記",
    icon: "hourglass",
    tone: "danger",
    category: "curse",
    epithet: "吞下古墓紅心後烙於胸口的沙金咒紋，黃金與腐朽同行。",
    boon: "險境與交鋒中的權能攫取顯著提升，助你以暴制暴破局。",
    bane: "古咒持續抽乾凡軀光陰，每段路程皆會加速老化並牽動殺機。"
  }
];

export const FATE_RELICS_BY_TAG = Object.fromEntries(FATE_RELICS.map((r) => [r.tag, r]));

// ---------- 隱藏雙遺物共鳴（平時不預先劇透配方） ----------
export const RELIC_SYNERGIES = [
  {
    id: "dawn_lone_star",
    name: "破曉孤星",
    tags: ["#星辰火種", "#自由意志"],
    tone: "gold",
    icon: "star",
    epithet: "拒絕一切枷鎖的微光，縱使獨行於長夜亦不熄滅。",
    effectDesc: "雙遺物共鳴：踏入第三幕將解鎖專屬破局抉擇；於第三幕遭致命殺機圍剿時，可抵禦一次並回穩心神（每世限一次）。",
    act3Choice: {
      id: "syn_act3_dawn_lone_star",
      synergyId: "dawn_lone_star",
      label: "引燃破曉孤星：以孤身星火硬撕眼前困局（捨棄鋒芒換取絕境生機）",
      outcome: {
        text: "胸口星辰火種與自由意志同時共鳴，一道孤絕嘅金白星弧劃破長夜，將逼近嘅困局硬生生撕開缺口——代價係你嘅鋒芒與氣力亦幾乎燃盡。",
        effects: {
          threat: -26,
          consciousness: 14,
          power: -18,
          karma: 10,
          consumeSynergyChoice: "dawn_lone_star"
        },
        sound: "immortal"
      }
    }
  },
  {
    id: "blood_crown",
    name: "染血冠冕",
    tags: ["#惡魔契約", "#王權血脈"],
    tone: "crimson",
    icon: "crown",
    epithet: "以深淵血墨重鑄的殘破王冠，越是萬夫所指，越見鐵腕威勢。",
    effectDesc: "雙遺物共鳴：踏入第三幕將解鎖專屬鐵腕抉擇；於第三幕權能滿溢引動神忌反噬時，可強行壓制一次（每世限一次）。",
    act3Choice: {
      id: "syn_act3_blood_crown",
      synergyId: "blood_crown",
      label: "戴上染血冠冕：以血契與王脈強行鎮壓全場（大漲鋒芒卻激怒蒼生）",
      outcome: {
        text: "你以舊朝王血催動掌心紅字血契，猩紅與暗金交織成無形冠冕壓向四方——無人敢再直視你，但空氣裡嘅恨意與代價亦隨之沉重。",
        effects: {
          power: 22,
          threat: -14,
          karma: -22,
          consciousness: -10,
          consumeSynergyChoice: "blood_crown"
        },
        sound: "demon"
      }
    }
  },
  {
    id: "abyss_prophet",
    name: "深淵先知",
    tags: ["#預知之眼", "#秘術感知"],
    tone: "astral",
    icon: "eye",
    epithet: "雙目同時望進時間與禁書的裂縫，在崩潰邊緣看穿萬物破綻。",
    effectDesc: "雙遺物共鳴：踏入第三幕將解鎖專屬洞悉抉擇；於第三幕面臨意識極端異變時，可強行錨定神智一次（每世限一次）。",
    act3Choice: {
      id: "syn_act3_abyss_prophet",
      synergyId: "abyss_prophet",
      label: "展開深淵先知視界：預讀此局破綻並借力脫身（折損光陰換取破局）",
      outcome: {
        text: "預知之眼與秘術感知喺你眉心交匯，無數符文軌跡喺半空定格。你精準踏出唯一生路，卻感到數載光陰喺一瞬之間化作塵埃。",
        effects: {
          threat: -18,
          power: 14,
          ageDelta: 6,
          consciousness: -8,
          consumeSynergyChoice: "abyss_prophet"
        },
        sound: "choice"
      }
    }
  },
  {
    id: "heretic_pharaoh",
    name: "禁忌法老",
    tags: ["#白塔公敵", "#法老印記"],
    tone: "crimson",
    icon: "skull",
    epithet: "為聖光所棄、受黃沙所咒的雙重異端，以古墓餘燼反噬一切審判。",
    effectDesc: "雙遺物共鳴：踏入第三幕將解鎖專屬反殺抉擇；於第三幕身陷圍剿或力竭絕境時，可喚起古咒沙暴硬抗一次（每世限一次）。",
    act3Choice: {
      id: "syn_act3_heretic_pharaoh",
      synergyId: "heretic_pharaoh",
      label: "喚起禁忌法老沙暴：以異端惡名與古墓紅心反吞追兵（重創壽元與業力）",
      outcome: {
        text: "胸口嘅法老紅心與異端烙印同時熾燒，暗金沙暴自腳下翻湧而出，將追兵與旗幟一併捲碎——只係你嘅凡軀亦隨風沙急速枯朽。",
        effects: {
          power: 20,
          threat: -22,
          ageDelta: 7,
          karma: -16,
          consumeSynergyChoice: "heretic_pharaoh"
        },
        sound: "demon"
      }
    }
  },
  {
    id: "exiled_heretic",
    name: "逆教孤王",
    tags: ["#王權血脈", "#白塔公敵"],
    tone: "gold",
    icon: "blade",
    epithet: "背離聖座的流亡王血，寧以劍鋒重劃秩序，也不俯首稱臣。",
    effectDesc: "雙遺物共鳴：踏入第三幕將解鎖專屬破序抉擇；於第三幕業力滑向極端時，可憑孤王傲骨穩住一次（每世限一次）。",
    act3Choice: {
      id: "syn_act3_exiled_heretic",
      synergyId: "exiled_heretic",
      label: "宣告逆教孤王法令：以流亡王脈號令邊境反制聖座（拉升殺機換取大勢）",
      outcome: {
        text: "你撕碎異端通緝令，亮出舊王朝王血印記。邊境騎士與流民紛紛響應，局勢瞬間翻盤，但天下追殺亦隨之升級。",
        effects: {
          power: 18,
          karma: 18,
          threat: 16,
          consciousness: -6,
          consumeSynergyChoice: "exiled_heretic"
        },
        sound: "choice"
      }
    }
  }
];

export const RELIC_SYNERGIES_BY_ID = Object.fromEntries(RELIC_SYNERGIES.map((s) => [s.id, s]));

// ---------- 四大核心靈魂角色（跨世記憶支柱） ----------
export const SOUL_CHARACTERS = [
  {
    id: "saintess",
    name: "白塔聖女",
    subtitle: "WHITE TOWER SAINTESS",
    icon: "feather",
    entityId: "chained_angel",
    aura: "cyan",
    fragmentId: "frag_saintess",
    tierCards: { 2: "C127", 3: "C128" },
    sealedWhisper: "「白塔聖鐘每一聲，都喺度遮蓋某個人遺忘咗嘅哭聲。」"
  },
  {
    id: "demon",
    name: "十字路口惡魔",
    subtitle: "ABYSS BROKER",
    icon: "drop",
    entityId: "crimson_demon",
    aura: "crimson",
    fragmentId: "frag_demon",
    tierCards: { 2: "C129", 3: "C130" },
    sealedWhisper: "「紅月十字路口從來冇門牌——連賣貨嘅人都唔准離開。」"
  },
  {
    id: "general",
    name: "鐵面將軍",
    subtitle: "IRON-MASK GENERAL",
    icon: "shield",
    entityId: "sword_saint",
    aura: "gold",
    fragmentId: "frag_general",
    tierCards: { 2: "C131", 3: "C132" },
    sealedWhisper: "「鐵面下面遮住嘅，係一場永遠打唔完嘅舊戰場。」"
  },
  {
    id: "inquisitor",
    name: "白塔審判庭長",
    subtitle: "GRAND INQUISITOR",
    icon: "tower",
    entityId: "inquisitor_paladin",
    aura: "silver",
    fragmentId: "frag_inquisitor",
    tierCards: { 2: "C133", 3: "C134" },
    sealedWhisper: "「天平唔係用來秤量善惡，係用來確保無人記得上一次清算。」"
  }
];

export const SOUL_CHARACTERS_BY_ID = Object.fromEntries(SOUL_CHARACTERS.map((c) => [c.id, c]));

// ---------- 輪迴真相碎片（共 4 塊，收集於前世檔案館「真相星盤」） ----------
export const TRUTH_FRAGMENTS = [
  {
    id: "frag_saintess",
    charId: "saintess",
    quadrant: "N",
    code: "I",
    title: "忘憶之鐘・聖堂封存",
    shortTitle: "忘憶之鐘",
    icon: "feather",
    tone: "cyan",
    sealedTitle: "北極星位 · 封印中",
    sealedHint: "聖歌停歇之處，仍有人守著被抹去的禱詞。",
    coreClue: "白塔以記憶為薪柴維持高牆安穩；每逢有意識醒覺，聖堂鐘聲便會洗去凡世殘響。",
    testimony: "「白塔聖女喺風雪中解下眼紗：『你以為每世喺迷霧醒來只係失憶？唔係——白塔每百年敲響忘憶鐘，抽走所有醒覺者嘅舊名字去餵養結界。佢哋唔怕惡魔，最怕有人帶住完整記憶返到呢條石路。』」"
  },
  {
    id: "frag_demon",
    charId: "demon",
    quadrant: "E",
    code: "II",
    title: "十字契枷・守門囚徒",
    shortTitle: "十字契枷",
    icon: "drop",
    tone: "crimson",
    sealedTitle: "東曜星位 · 封印中",
    sealedHint: "紅月之下，算盤與紅墨背後藏著一紙不敢翻開的舊約。",
    coreClue: "惡魔並非深淵之主，而是同樣被鎖在路口、必須靠收割選擇來償還債期的舊代旅人。",
    testimony: "「十字路口惡魔第一次收起嬉笑，掀開袖口一道發灰嘅銀紋：『我唔係想賣你命，我係同你一樣，前世行錯一步、唔夠狠心焚毀張契，結果被織機釘死喺呢個路口做莊家。想我放你走？先搵法子燒爛我背後條星線。』」"
  },
  {
    id: "frag_general",
    charId: "general",
    quadrant: "S",
    code: "III",
    title: "裂甲殘碑・重複戰線",
    shortTitle: "裂甲殘碑",
    icon: "shield",
    tone: "gold",
    sealedTitle: "南樞星位 · 封印中",
    sealedHint: "烽火熄了又燃，鐵面之下銘刻著無數同名墓碑。",
    coreClue: "王城兵變與黑死圍城每代重演，鐵面將軍在無數次戰死與復位間記起了前世同袍的劍痕。",
    testimony: "「鐵面將軍敲落額角裂開嘅鐵面，露出無數道重合嘅劍疤：『呢場兵變我已經輸過十七次，贏過九次，每次王座易主第二日，邊境都準時起霧。戰爭唔係為了王冠，係有人用無數次死局篩選唯一斬得斷星線嘅意識。』」"
  },
  {
    id: "frag_inquisitor",
    charId: "inquisitor",
    quadrant: "W",
    code: "IV",
    title: "織機原卷・裁決之源",
    shortTitle: "織機原卷",
    icon: "tower",
    tone: "silver",
    sealedTitle: "西墜星位 · 封印中",
    sealedHint: "審判席最底層的羊皮卷，從未沾上過凡人的墨跡。",
    coreClue: "「意識織機」把萬千輪迴織成穩定秩序；審判庭長長年處決異端，實為阻止織機失控崩解。",
    testimony: "「白塔審判庭長將密封銀卷按喺天平上：『我處決過無數如你般嘅異端，唔係信神，係睇過織機熄火嘅一剎——成片星空都會失去重量。但你已經帶住咁多舊記憶行到今日……第三幕盡頭，該由你揀燒咗佢，定坐上個位。』」"
  }
];

export const TRUTH_FRAGMENTS_BY_ID = Object.fromEntries(TRUTH_FRAGMENTS.map((f) => [f.id, f]));

