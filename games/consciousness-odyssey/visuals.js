/* ==========================================================================
   《意識之途：無盡命運》 — 10 大動態環境場景、18 大奇幻實體與 120 卡視覺對應表
   支援：
     - 室內宮廷／戶外懸崖／雲端茶亭／燭火晚宴精準區分（sceneVariant 光影與取景差異）
     - 依前世印記／節點即時切換登場生物（如紅髮女惡魔繼任者、被囚天使等）
     - 全 18 / 18 油畫立繪已完成並無縫羽化融圖（含全套突襲、前世重逢與永生紀元登場角色）
   ========================================================================== */

const V = "20261229e";

export const SCENES = {
  misty_star_crossroads: {
    id: "misty_star_crossroads",
    name: "迷霧荒原・星輝岔路",
    image: `./images/scenes/misty_star_crossroads.webp?v=${V}`,
    weather: "stardust",
    travelLine: "穿過低垂夜霧，遠處荒原星塵微微浮動……"
  },
  stone_citadel_throne: {
    id: "stone_citadel_throne",
    name: "古王國石城・染血王座廳",
    image: `./images/scenes/stone_citadel_throne.webp?v=${V}`,
    weather: "embers",
    travelLine: "踏上斑駁石階，高牆火炬照出搖曳長影……"
  },
  crimson_abyss_crossroads: {
    id: "crimson_abyss_crossroads",
    name: "紅月猩紅十字路口・深淵邊境",
    image: `./images/scenes/crimson_abyss_crossroads.webp?v=${V}`,
    weather: "bloodmoon",
    travelLine: "月色忽然染紅，腳下黑曜石滲出微熱硫磺霧……"
  },
  misty_tavern_alley: {
    id: "misty_tavern_alley",
    name: "迷霧酒館・雨夜黑市暗巷",
    image: `./images/scenes/misty_tavern_alley.webp?v=${V}`,
    weather: "rain",
    travelLine: "冷雨打落石板巷，油燈喺水窪倒映出微黃光圈……"
  },
  desert_tomb_ruins: {
    id: "desert_tomb_ruins",
    name: "黃沙古墓・巨像遺跡",
    image: `./images/scenes/desert_tomb_ruins.webp?v=${V}`,
    weather: "sandstorm",
    travelLine: "夜風捲起細沙，半埋於沙海嘅古像漸漸現身……"
  },
  world_tree_forest: {
    id: "world_tree_forest",
    name: "千年世界樹・翡翠聖林",
    image: `./images/scenes/world_tree_forest.webp?v=${V}`,
    weather: "golden_leaves",
    travelLine: "穿入濕潤苔林，金色光柱由巨樹冠層灑落……"
  },
  dragon_canyon_volcano: {
    id: "dragon_canyon_volcano",
    name: "龍骨峽谷・鳳凰火山",
    image: `./images/scenes/dragon_canyon_volcano.webp?v=${V}`,
    weather: "volcano",
    travelLine: "炙熱山風撲面而來，遠方岩漿映紅巨龍白骨……"
  },
  white_tower_cathedral: {
    id: "white_tower_cathedral",
    name: "白塔審判庭・聖光教堂",
    image: `./images/scenes/white_tower_cathedral.webp?v=${V}`,
    weather: "holy_beams",
    travelLine: "推開沉重石門，冷冽白光沿穹頂垂直照落地面……"
  },
  misty_sea_altar: {
    id: "misty_sea_altar",
    name: "迷霧海域・深海古神祭壇",
    image: `./images/scenes/misty_sea_altar.webp?v=${V}`,
    weather: "abyss_sea",
    travelLine: "海霧驟然湧起，暗湧拍打濕滑黑色礁石……"
  },
  astral_time_gate: {
    id: "astral_time_gate",
    name: "時間裂隙・星界命運之門",
    image: `./images/scenes/astral_time_gate.webp?v=${V}`,
    weather: "time_rift",
    travelLine: "重力似有若無，破碎星光喺眼前緩緩扭曲……"
  }
};

export const ENTITIES = {
  crimson_demon: {
    id: "crimson_demon",
    name: "十字路口惡魔",
    subtitle: "ABYSS BROKER",
    image: `./images/entities/crimson_demon.webp?v=${V}`,
    hasArt: true,
    aura: "crimson"
  },
  redhead_demon_heir: {
    id: "redhead_demon_heir",
    name: "紅髮女繼任者",
    subtitle: "HEIR OF CRIMSON",
    image: `./images/entities/redhead_demon_heir.webp?v=${V}`,
    hasArt: true,
    aura: "crimson"
  },
  demon_collector: {
    id: "demon_collector",
    name: "惡魔討債使者",
    subtitle: "DEBT HARVESTER",
    image: `./images/entities/demon_collector.webp?v=${V}`,
    hasArt: true,
    aura: "crimson"
  },
  headless_knight: {
    id: "headless_knight",
    name: "無頭騎士",
    subtitle: "HOLLOW RIDER",
    image: `./images/entities/headless_knight.webp?v=${V}`,
    hasArt: true,
    aura: "cyan"
  },
  silver_dragon: {
    id: "silver_dragon",
    name: "古銀龍",
    subtitle: "ANCIENT SILVERWYRM",
    image: `./images/entities/silver_dragon.webp?v=${V}`,
    hasArt: true,
    aura: "silver"
  },
  baby_dragon: {
    id: "baby_dragon",
    name: "受傷銀白幼龍",
    subtitle: "WOUNDED WYRMLING",
    image: `./images/entities/baby_dragon.webp?v=${V}`,
    hasArt: true,
    aura: "gold"
  },
  sword_saint: {
    id: "sword_saint",
    name: "無敗劍聖",
    subtitle: "DAWNBLADE DUELIST",
    image: `./images/entities/sword_saint.webp?v=${V}`,
    hasArt: true,
    aura: "gold"
  },
  blind_bard: {
    id: "blind_bard",
    name: "盲眼琴女",
    subtitle: "WEAVER OF OMENS",
    image: `./images/entities/blind_bard.webp?v=${V}`,
    hasArt: true,
    aura: "gold"
  },
  shadow_assassin: {
    id: "shadow_assassin",
    name: "暗影女刺客",
    subtitle: "NIGHT BLADE",
    image: `./images/entities/shadow_assassin.webp?v=${V}`,
    hasArt: true,
    aura: "silver"
  },
  inquisitor_paladin: {
    id: "inquisitor_paladin",
    name: "白塔審判騎士",
    subtitle: "INQUISITION WARDEN",
    image: `./images/entities/inquisitor_paladin.webp?v=${V}`,
    hasArt: true,
    aura: "silver"
  },
  chained_angel: {
    id: "chained_angel",
    name: "被囚天使",
    subtitle: "BOUND SERAPH",
    image: `./images/entities/chained_angel.webp?v=${V}`,
    hasArt: true,
    aura: "cyan"
  },
  elder_god_shadow: {
    id: "elder_god_shadow",
    name: "深海古神巨影",
    subtitle: "ELDER PRESENCE",
    image: `./images/entities/elder_god_shadow.webp?v=${V}`,
    hasArt: true,
    aura: "cyan"
  },
  ghost_captain: {
    id: "ghost_captain",
    name: "幽靈船船長",
    subtitle: "SPECTRAL CAPTAIN",
    image: `./images/entities/ghost_captain.webp?v=${V}`,
    hasArt: true,
    aura: "emerald"
  },
  mirror_self: {
    id: "mirror_self",
    name: "鏡中另一個你",
    subtitle: "MIRROR ECHO",
    image: `./images/entities/mirror_self.webp?v=${V}`,
    hasArt: true,
    aura: "astral"
  },
  godslayer_hunters: {
    id: "godslayer_hunters",
    name: "弒神者獵團",
    subtitle: "SPEARS OF MORTALITY",
    image: `./images/entities/godslayer_hunters.webp?v=${V}`,
    hasArt: true,
    aura: "silver"
  },
  reaper_avatar: {
    id: "reaper_avatar",
    name: "死神化身",
    subtitle: "KEEPER OF FERRY",
    image: `./images/entities/reaper_avatar.webp?v=${V}`,
    hasArt: true,
    aura: "silver"
  },
  imperial_court: {
    id: "imperial_court",
    name: "王座與朝臣",
    subtitle: "IMPERIAL COURT",
    image: `./images/entities/imperial_court.webp?v=${V}`,
    hasArt: true,
    aura: "gold"
  },
  immortal_traveler: {
    id: "immortal_traveler",
    name: "雲端永生旅人",
    subtitle: "AGELESS WANDERER",
    image: `./images/entities/immortal_traveler.webp?v=${V}`,
    hasArt: true,
    aura: "cyan"
  }
};

// 120 張卡全覆蓋：地點場景 + 色溫取景變體 + 登場實體 + 天氣覆寫
export const CARD_VISUALS = {
  // Pool A（C001–C015）
  C001: { scene: "misty_star_crossroads", location: "迷霧荒原・隕石岔路" },
  C002: { scene: "misty_tavern_alley", location: "迷霧酒館角落" },
  C003: { scene: "misty_star_crossroads", location: "山道營火旁", entity: "blind_bard" },
  C004: { scene: "desert_tomb_ruins", location: "黃沙古墓深室" },
  C005: { scene: "misty_tavern_alley", location: "灰霧封鎖古城", variant: "plague_mist" },
  C006: { scene: "astral_time_gate", location: "浮空競技場", variant: "sky_arena", weatherOverride: "stardust", entity: "sword_saint" },
  C007: { scene: "misty_tavern_alley", location: "黑市盡頭暗廊" },
  C008: { scene: "world_tree_forest", location: "翡翠聖林・世界樹下" },
  C009: { scene: "misty_tavern_alley", location: "暴雨破廟", entity: "headless_knight" },
  C010: { scene: "misty_sea_altar", location: "沉沒圖書館海岸" },
  C011: { scene: "world_tree_forest", location: "荒原食人花綠洲" },
  C012: { scene: "dragon_canyon_volcano", location: "斷崖山谷", entity: "baby_dragon" },
  C013: { scene: "misty_tavern_alley", location: "夜霧琉璃市集" },
  C014: { scene: "desert_tomb_ruins", location: "深淵斷橋" },
  C015: { scene: "misty_tavern_alley", location: "暮色石階市集", variant: "dusk_market", weatherOverride: "embers" },

  // Pool B（C016–C030）
  C016: { scene: "stone_citadel_throne", location: "古王國王座廳", entity: "imperial_court" },
  C017: { scene: "stone_citadel_throne", location: "燭火晚宴大廳", variant: "candlelit", entity: "imperial_court" },
  C018: { scene: "stone_citadel_throne", location: "王國議政殿", variant: "council", entity: "imperial_court" },
  C019: { scene: "misty_tavern_alley", location: "酒窖暗室" },
  C020: { scene: "misty_star_crossroads", location: "深夜禁軍營帳", variant: "night_camp", weatherOverride: "embers", entity: "imperial_court" },
  C021: { scene: "misty_tavern_alley", location: "共和議會廣場", variant: "plaza_dusk", weatherOverride: "embers", entity: "inquisitor_paladin" },
  C022: { scene: "stone_citadel_throne", location: "王室地底煉金室", variant: "alchemy_vault", entity: "imperial_court" },
  C023: { scene: "stone_citadel_throne", location: "紅紗新婚殿堂", variant: "crimson_veil", entity: "shadow_assassin" },
  C024: { scene: "misty_tavern_alley", location: "雨夜橫巷", entity: "shadow_assassin" },
  C025: { scene: "misty_tavern_alley", location: "黃金商會總堂" },
  C026: { scene: "desert_tomb_ruins", location: "鬥獸場鐵柵", variant: "colosseum", weatherOverride: "embers", entity: "sword_saint" },
  C027: { scene: "misty_star_crossroads", location: "城牆黑鐵門外", variant: "siege_gate", weatherOverride: "embers", entity: "headless_knight" },
  C028: { scene: "misty_tavern_alley", location: "子夜鐘樓頂", variant: "clocktower", weatherOverride: "stardust", entity: "shadow_assassin" },
  C029: { scene: "misty_tavern_alley", location: "偏僻老酒館", entity: "mirror_self" },
  C030: { scene: "misty_sea_altar", location: "翡翠港黑帆碼頭", entity: "ghost_captain" },

  // Pool C（C031–C045）
  C031: { scene: "crimson_abyss_crossroads", location: "猩紅十字路口", entity: "crimson_demon" },
  C032: { scene: "crimson_abyss_crossroads", location: "深淵黑曜賭坊", entity: "crimson_demon" },
  C033: { scene: "crimson_abyss_crossroads", location: "赤紅長廊當舖", entity: "crimson_demon" },
  C034: { scene: "crimson_abyss_crossroads", location: "紅月祭陣石環", entity: "demon_collector" },
  C035: { scene: "crimson_abyss_crossroads", location: "破舊邊境穀倉", entity: "crimson_demon" },
  C036: { scene: "crimson_abyss_crossroads", location: "燃燒黑書密壇", entity: "demon_collector" },
  C037: { scene: "misty_tavern_alley", location: "紫霧客棧房間", entity: "redhead_demon_heir" },
  C038: { scene: "dragon_canyon_volcano", location: "地獄岩橋裂縫" },
  C039: { scene: "astral_time_gate", location: "七宗罪黑金鏡廊", entity: "mirror_self" },
  C040: { scene: "white_tower_cathedral", location: "鎖鏈聖堂", entity: "chained_angel" },
  C041: { scene: "misty_sea_altar", location: "黑霧冥河岸邊", entity: "reaper_avatar" },
  C042: { scene: "dragon_canyon_volcano", location: "硫磺古魔沼澤" },
  C043: { scene: "crimson_abyss_crossroads", location: "深淵圓桌議會", entity: "crimson_demon" },
  C044: { scene: "crimson_abyss_crossroads", location: "焦土猩紅果園" },
  C045: { scene: "crimson_abyss_crossroads", location: "誠實之日石亭", entity: "crimson_demon" },

  // Pool D（C046–C060）
  C046: { scene: "astral_time_gate", location: "古代星辰煉金塔" },
  C047: { scene: "astral_time_gate", location: "地底千年實驗室" },
  C048: { scene: "dragon_canyon_volcano", location: "龍骨峽谷巢穴", entity: "silver_dragon" },
  C049: { scene: "white_tower_cathedral", location: "浮空魔法學院" },
  C050: { scene: "white_tower_cathedral", location: "禁書庫底層" },
  C051: { scene: "dragon_canyon_volcano", location: "矮人地心熔爐" },
  C052: { scene: "misty_sea_altar", location: "迷霧幽靈船甲板", entity: "ghost_captain" },
  C053: { scene: "world_tree_forest", location: "永晝月泉森林" },
  C054: { scene: "desert_tomb_ruins", location: "巨像試煉石門" },
  C055: { scene: "dragon_canyon_volcano", location: "鳳凰火山涅槃崖" },
  C056: { scene: "misty_sea_altar", location: "地底發光蘑菇城", variant: "mushroom_cavern", weatherOverride: "stardust" },
  C057: { scene: "desert_tomb_ruins", location: "墜落金屬羽翼山谷", entity: "chained_angel" },
  C058: { scene: "misty_star_crossroads", location: "天外隕石深坑" },
  C059: { scene: "misty_sea_altar", location: "萬年玄冰湖底" },
  C060: { scene: "astral_time_gate", location: "雲端風之航道" },

  // Pool E（C061–C075）
  C061: {
    scene: "white_tower_cathedral",
    location: "白塔審判庭",
    entity: "inquisitor_paladin",
    nodeEntities: { n_dungeon: "chained_angel" }
  },
  C062: { scene: "white_tower_cathedral", location: "聖光大教堂告解室" },
  C063: { scene: "white_tower_cathedral", location: "廢棄修道院", entity: "inquisitor_paladin" },
  C064: { scene: "misty_tavern_alley", location: "暗影公會地窖", entity: "shadow_assassin" },
  C065: { scene: "white_tower_cathedral", location: "聖杯石泉殿" },
  C066: { scene: "misty_tavern_alley", location: "烈日火刑廣場", variant: "sun_plaza", weatherOverride: "embers" },
  C067: { scene: "white_tower_cathedral", location: "聖座金色長廊", entity: "inquisitor_paladin" },
  C068: { scene: "misty_star_crossroads", location: "遠征軍集結地", variant: "crusade_camp", weatherOverride: "embers" },
  C069: { scene: "white_tower_cathedral", location: "心靈天平審判席", entity: "inquisitor_paladin" },
  C070: { scene: "desert_tomb_ruins", location: "陰冷地下墓穴", entity: "reaper_avatar" },
  C071: { scene: "white_tower_cathedral", location: "聖山風雪石道", entity: "chained_angel" },
  C072: { scene: "misty_tavern_alley", location: "黑鴉枯樹林", variant: "raven_woods", weatherOverride: "stardust", entity: "godslayer_hunters" },
  C073: { scene: "misty_tavern_alley", location: "雨夜屋簷下", entity: "sword_saint" },
  C074: { scene: "misty_star_crossroads", location: "黑白分水嶺" },
  C075: { scene: "world_tree_forest", location: "荒原祈願古泉", entity: "blind_bard" },

  // Pool F（C076–C090）
  C076: { scene: "misty_sea_altar", location: "退潮黑礁祭壇", entity: "elder_god_shadow" },
  C077: { scene: "astral_time_gate", location: "午夜夢境拍賣廳" },
  C078: { scene: "astral_time_gate", location: "鏡之城中央", entity: "mirror_self" },
  C079: { scene: "astral_time_gate", location: "虛空列車車廂", entity: "mirror_self" },
  C080: { scene: "astral_time_gate", location: "時間沙漏密亭" },
  C081: { scene: "desert_tomb_ruins", location: "白色記憶迴廊" },
  C082: { scene: "astral_time_gate", location: "鏡面湖時間裂隙", entity: "mirror_self" },
  C083: { scene: "misty_sea_altar", location: "透明星海雲端" },
  C084: { scene: "astral_time_gate", location: "織夢者銀絲工坊" },
  C085: { scene: "misty_sea_altar", location: "沉睡古神山鎮", entity: "elder_god_shadow" },
  C086: { scene: "astral_time_gate", location: "平行交叉之門", entity: "mirror_self" },
  C087: { scene: "misty_sea_altar", location: "意識之海燈塔" },
  C088: { scene: "astral_time_gate", location: "星象帳篷" },
  C089: { scene: "misty_sea_altar", location: "遺忘之河岸邊" },
  C090: { scene: "astral_time_gate", location: "逆時鐘樓內部" },

  // Pool G（C091–C105）
  C091: { scene: "crimson_abyss_crossroads", location: "午夜血契房間", entity: "demon_collector" },
  C092: { scene: "misty_tavern_alley", location: "落閘長街", entity: "shadow_assassin" },
  C093: { scene: "misty_tavern_alley", location: "王城鐘樓廣場", variant: "plaza_dusk", weatherOverride: "embers", entity: "imperial_court" },
  C094: { scene: "white_tower_cathedral", location: "白塔聖光山坡", entity: "inquisitor_paladin" },
  C095: { scene: "crimson_abyss_crossroads", location: "灼熱血契夢魘", entity: "demon_collector" },
  C096: { scene: "desert_tomb_ruins", location: "黑沙旋風墓室" },
  C097: { scene: "world_tree_forest", location: "憤怒翡翠聖林" },
  C098: { scene: "dragon_canyon_volcano", location: "烏雲山谷", entity: "silver_dragon" },
  C099: { scene: "misty_tavern_alley", location: "絕境長巷", entity: "sword_saint" },
  C100: { scene: "world_tree_forest", location: "銀月窗台" },
  C101: { scene: "astral_time_gate", location: "神經數據深處" },
  C102: { scene: "misty_star_crossroads", location: "夜半營地劍壇", entity: "sword_saint" },
  C103: { scene: "misty_sea_altar", location: "狂信者旅店外", entity: "elder_god_shadow" },
  C104: { scene: "misty_star_crossroads", location: "暮年孤燈窗前" },
  C105: { scene: "misty_star_crossroads", location: "黃昏茶局", entity: "reaper_avatar" },

  // Pool H（C106–C120）
  C106: { scene: "dragon_canyon_volcano", location: "孤寂懸崖", variant: "windswept_cliff", weatherOverride: "stardust", entity: "godslayer_hunters" },
  C107: { scene: "misty_star_crossroads", location: "百年廢墟墓園" },
  C108: { scene: "stone_citadel_throne", location: "新朝皇宮偏殿", variant: "imperial_chamber", entity: "imperial_court" },
  C109: { scene: "astral_time_gate", location: "記憶水晶穹頂", entity: "immortal_traveler" },
  C110: { scene: "astral_time_gate", location: "雲端不朽茶亭", variant: "cloud_pavilion", weatherOverride: "golden_leaves", entity: "immortal_traveler" },
  C111: { scene: "crimson_abyss_crossroads", location: "深淵王座大殿", entity: "crimson_demon" },
  C112: { scene: "crimson_abyss_crossroads", location: "深淵逃亡殘夢", entity: "demon_collector" },
  C113: { scene: "white_tower_cathedral", location: "香火神廟石階", entity: "godslayer_hunters" },
  C114: { scene: "astral_time_gate", location: "最後微星邊緣", variant: "heat_death", weatherOverride: "stardust", entity: "immortal_traveler" },
  C115: { scene: "astral_time_gate", location: "世界盡頭・命運之門" },
  C116: { scene: "misty_star_crossroads", location: "星火朝聖山道" },
  C117: { scene: "astral_time_gate", location: "靜止時間街道" },
  C118: { scene: "astral_time_gate", location: "星界水晶議會" },
  C119: { scene: "astral_time_gate", location: "十世輪迴古井", entity: "mirror_self" },
  C120: { scene: "astral_time_gate", location: "造物主素白書桌" },

  // 隱藏彩蛋卡（C121–C122）、半路突襲卡（C123–C125）、前世宿敵卡（C126）與輪迴真相卡（C127–C135）
  C121: { scene: "astral_time_gate", location: "意識深處・雙重命運裂隙", variant: "double_destiny", entity: "mirror_self" },
  C122: { scene: "misty_star_crossroads", location: "荒原盡頭・無名石碑", variant: "monolith_glow", weatherOverride: "golden_leaves" },
  C123: { scene: "misty_tavern_alley", location: "雨夜暗巷・半路伏擊", variant: "clocktower", weatherOverride: "bloodmoon", entity: "shadow_assassin" },
  C124: { scene: "white_tower_cathedral", location: "白塔關卡・攔路封鎖", variant: "plaza_dusk", weatherOverride: "holy_beams", entity: "inquisitor_paladin" },
  C125: { scene: "crimson_abyss_crossroads", location: "紅月荒徑・深淵截殺", weatherOverride: "bloodmoon", entity: "demon_collector" },
  C126: { scene: "astral_time_gate", location: "鏡面裂隙・前世審判場", variant: "double_destiny", weatherOverride: "time_rift", entity: "mirror_self" },
  C127: { scene: "white_tower_cathedral", location: "偏殿裂鐘樓", variant: "moon_bell", weatherOverride: "stardust", entity: "chained_angel" },
  C128: { scene: "white_tower_cathedral", location: "聖山風雪・忘憶鐘樓", variant: "snow_tower", weatherOverride: "stardust", entity: "chained_angel" },
  C129: { scene: "crimson_abyss_crossroads", location: "紅月舊帳・黑曜路口", weatherOverride: "bloodmoon", entity: "crimson_demon" },
  C130: { scene: "crimson_abyss_crossroads", location: "十字路口盡頭・契枷石階", variant: "abyss_verdict", weatherOverride: "bloodmoon", entity: "crimson_demon" },
  C131: { scene: "misty_star_crossroads", location: "邊境殘營・重複烽火", variant: "night_camp", weatherOverride: "embers", entity: "sword_saint" },
  C132: { scene: "stone_citadel_throne", location: "孤城斷戟・裂甲殘碑", variant: "siege_gate", weatherOverride: "embers", entity: "sword_saint" },
  C133: { scene: "white_tower_cathedral", location: "審判密席・傾斜天平", variant: "council", weatherOverride: "holy_beams", entity: "inquisitor_paladin" },
  C134: { scene: "white_tower_cathedral", location: "白塔地底・密封密閣", variant: "vault_archive", weatherOverride: "stardust", entity: "inquisitor_paladin" },
  C135: { scene: "astral_time_gate", location: "意識之源・織機盡頭", variant: "loom_finale", weatherOverride: "time_rift", entity: "mirror_self" }
};

const SAINTESS_CARDS = new Set(["C040", "C071", "C127", "C128"]);
const GENERAL_CARDS = new Set(["C020", "C131", "C132"]);
const INQUISITOR_CARDS = new Set(["C061", "C067", "C069", "C094", "C124", "C133", "C134"]);
const DEMON_TRUTH_CARDS = new Set(["C129", "C130"]);

export function resolveCardVisual(card, run, meta) {
  const cid = card && card.id ? card.id : "C001";
  const base = CARD_VISUALS[cid] || { scene: "misty_star_crossroads", location: "未知荒原" };
  const scene = SCENES[base.scene] || SCENES.misty_star_crossroads;
  const imprints = (meta && Array.isArray(meta.imprints)) ? meta.imprints : [];
  const nodeId = (run && run.currentNodeId) || "start";

  let entityId = base.entity || "";
  if (base.nodeEntities && base.nodeEntities[nodeId]) {
    entityId = base.nodeEntities[nodeId];
  }
  let auraOverride = "";
  let location = base.location || scene.name;

  // 動態印記／異變立繪切換
  if ((cid === "C031" || DEMON_TRUTH_CARDS.has(cid)) && imprints.includes("killed_demon")) {
    entityId = "redhead_demon_heir";
    if (cid === "C031") location = "猩紅提燈路口";
    auraOverride = "crimson";
  } else if (cid === "C048" && imprints.includes("saved_dragon")) {
    entityId = "silver_dragon";
    auraOverride = "gold";
  } else if (cid === "C078" && imprints.includes("devoured_mirror")) {
    entityId = "mirror_self";
    auraOverride = "astral";
  } else if (cid === "C106" && imprints.includes("killed_by_godslayer")) {
    entityId = "godslayer_hunters";
    auraOverride = "silver";
  }

  const entity = entityId && ENTITIES[entityId] ? { ...ENTITIES[entityId] } : null;
  if (entity && auraOverride) entity.aura = auraOverride;

  if (entity) {
    if (SAINTESS_CARDS.has(cid) && entityId === "chained_angel") {
      entity.name = "白塔聖女";
      entity.subtitle = "WHITE TOWER SAINTESS";
      entity.aura = "cyan";
    } else if (GENERAL_CARDS.has(cid)) {
      entity.name = "鐵面將軍";
      entity.subtitle = "IRON-MASK GENERAL";
      entity.aura = "gold";
    } else if (INQUISITOR_CARDS.has(cid) && entityId === "inquisitor_paladin") {
      entity.name = "白塔審判庭長";
      entity.subtitle = "GRAND INQUISITOR";
      entity.aura = "silver";
    } else if (cid === "C135") {
      entity.name = "意識織機・命運原點";
      entity.subtitle = "SOURCE OF THE LOOM";
      entity.aura = "gold";
    } else if (cid === "C126" && run && run.flags && run.flags.activeRivalEcho) {
      const echo = run.flags.activeRivalEcho;
      entity.name = echo.archetype || "前世殘影";
      entity.subtitle = "PAST-LIFE RIVAL";
      entity.aura = "crimson";
    }
  }

  return {
    scene,
    location,
    entity,
    variant: base.variant || "",
    weather: base.weatherOverride || scene.weather
  };
}
