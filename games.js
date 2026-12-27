/**
 * Game Hub 遊戲清單設定檔
 * ---------------------------------------------------------------------------
 * 每個項目對應 ./games/<id>/ 子資料夾下的獨立遊戲。
 * 之後新增遊戲只需：
 *   1. 將遊戲放入 ./games/<id>/index.html（所有素材必須使用相對路徑）
 *   2. 於下方 window.GAMES 陣列新增一筆設定
 *   3. 確保該遊戲的 localStorage / sessionStorage Key 皆以 `<id>_` 開頭（例如 `my-game_save`）
 *
 * 欄位說明：
 *   - id            {string}   唯一英文代號（小寫英數與連字號），亦對應資料夾名稱
 *   - order         {number}   大廳排序順序（數字越小越靠前）
 *   - title         {string}   遊戲中文／主標題
 *   - subtitle      {string}   副標題或英文名（選填）
 *   - description   {string}   一至兩句遊戲簡介
 *   - tags          {string[]} 類型標籤（大廳篩選列會自動彙整）
 *   - players       {string}   支援人數／模式說明
 *   - path          {string}   遊戲入口相對路徑（建議保留結尾 `/`）
 *   - storagePrefix {string}   該遊戲保留的瀏覽器存檔前綴（防撞名規範）
 *   - cover         {string}   封面圖相對路徑；留空則由大廳自動繪製海報
 *   - artTheme      {string}   無封面圖時的內建海報主題（例如 "boxing"、"default"）
 *   - accent        {string}   海報裝飾強調色（十六進位色碼）
 *   - badge         {string}   封面右上角簡短標記（例如 "03:00"、"VS"）
 *   - createdAt     {string}   收錄月份（YYYY-MM）
 */

window.GAMES = [
  {
    id: "phone0300",
    order: 1,
    title: "凌晨三點的手機",
    subtitle: "03:00 AM — THE OTHER TIMELINE",
    description:
      "深夜 03:00，手機突然收到來自異時間線的訊息與異常相片。在七天倒數與跨 App 線索間辨別真偽，揭開「1209 靜默事故」的 14 種結局。",
    tags: ["懸疑推理", "手機模擬", "多結局"],
    players: "單人體驗",
    path: "./games/phone0300/",
    storagePrefix: "phone0300_",
    cover: "./games/phone0300/images/pier_rain.jpg",
    artTheme: "midnight",
    accent: "#dc2626",
    badge: "03:00",
    createdAt: "2026-01"
  },
  {
    id: "boxing-duel",
    order: 2,
    title: "拳擊手大對決",
    subtitle: "BOXING DUEL · BY SAM",
    description:
      "港味爆笑回合制心理博弈拳擊！內建動態表情 SVG 拳手、搞笑頭飾、3 位 AI 性格、面對面 180° 分屏對戰與雙分頁龍虎榜。",
    tags: ["格鬥博弈", "回合制", "本地雙人"],
    players: "1P vs AI / 2P",
    path: "./games/boxing-duel/",
    storagePrefix: "boxing-duel_",
    cover: "",
    artTheme: "boxing",
    accent: "#d97706",
    badge: "VS",
    createdAt: "2026-12"
  },
  {
    id: "bomberman",
    order: 3,
    title: "街頭爆破：炸彈人",
    subtitle: "STREET BLAST · BOMBERMAN",
    description:
      "2.5D 街機質感爆破對決！支援 3 級真人感 AI、本地雙人及 Firebase 線上連線（1v1 單挑與 2–4 人大亂鬥開房）、3 張特色地圖與最後 45 秒鐵塊縮圈。",
    tags: ["動作街機", "本地雙人", "線上連線", "爆破對決"],
    players: "1P / 2P / 線上 2-4P",
    path: "./games/bomberman/",
    storagePrefix: "bomberman_",
    cover: "",
    artTheme: "bomberman",
    accent: "#f97316",
    badge: "2.5D",
    createdAt: "2026-12"
  },
  {
    id: "consciousness-odyssey",
    order: 4,
    title: "意識之途：無盡命運",
    subtitle: "CONSCIOUSNESS ODYSSEY · 120 FATE CARDS",
    description:
      "120 張奇幻多層嵌套事件卡 × 凡人／永生雙紀元 × 12 種跨世輪迴印記。扮演純粹意識踏入無盡命運，解鎖 30 個永久稱號、20 種結局與雲端輪迴排行榜。",
    tags: ["文字冒險", "奇幻多結局", "輪迴養成", "雲端存檔"],
    players: "單人輪迴 · 雲端排行",
    path: "./games/consciousness-odyssey/",
    storagePrefix: "consciousness-odyssey_",
    cover: "",
    artTheme: "consciousness",
    accent: "#7c3aed",
    badge: "120卡",
    createdAt: "2026-12"
  }
];
