# 遊戲合集 — Game Hub

可持續擴充的靜態多遊戲合集平台，透過 GitHub Pages 直接發佈於：

- **線上網址**：https://ashaiiiii.github.io/3-00am/
- **架構原則**：每款遊戲獨立放置於 `games/<gameId>/` 子資料夾，以根目錄 `games.js` 驅動大廳卡片與篩選，採用直接跳頁連結（不使用 `iframe`），確保各遊戲互不干擾。

---

## 目前收錄遊戲

| 順序 | 遊戲代號 (`id`) | 名稱 | 簡介 | 路徑 | 存檔前綴 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | `phone0300` | 凌晨三點的手機 | 深夜 03:00 異時間線手機模擬懸疑遊戲，含跨 App 線索與 14 種結局。 | `./games/phone0300/` | `phone0300_` |
| 02 | `boxing-duel` | 拳擊手大對決 | 港味爆笑回合制心理博弈拳擊（BY SAM），含 3 位 AI、搞笑頭飾、面對面分屏與雙分頁龍虎榜。 | `./games/boxing-duel/` | `boxing-duel_` |
| 03 | `bomberman` | 街頭爆破：炸彈人 | 2.5D 街機爆破對決，含 3 級真人感 AI、3 張地圖、踢炸彈與護盾道具及 Sudden Death 縮圈。 | `./games/bomberman/` | `bomberman_` |
| 04 | `consciousness-odyssey` | 意識之途：無盡命運 | 120 張奇幻多層嵌套事件卡 × 凡人／永生雙紀元 × 12 種跨世印記、30 稱號、20 結局與雲端輪迴排行。 | `./games/consciousness-odyssey/` | `consciousness-odyssey_` |

---

## 資料夾結構

```text
.
├── index.html          # 遊戲合集大廳（讀取 games.js 自動生成卡片與篩選）
├── hub.css             # 大廳樣式表（暗色系響應式網格）
├── games.js            # 遊戲清單設定檔（唯一資料來源）
├── README.md           # 本開發規範文件
├── .gitignore
└── games/
    ├── phone0300/      # 遊戲一：《凌晨三點的手機》
    │   ├── index.html
    │   ├── style.css
    │   ├── storyData.js
    │   ├── app.js
    │   └── images/
    ├── boxing-duel/    # 遊戲二：《拳擊手大對決》
    │   ├── index.html
    │   ├── style.css
    │   ├── data.js
    │   ├── audio.js
    │   ├── fighters.js
    │   └── game.js
    ├── bomberman/      # 遊戲三：《街頭爆破：炸彈人》
    │   ├── index.html
    │   ├── style.css
    │   ├── audio.js
    │   ├── maps.js
    │   ├── renderer.js
    │   ├── ai.js
    │   ├── online.js
    │   └── game.js
    └── consciousness-odyssey/ # 遊戲四：《意識之途：無盡命運》
        ├── index.html
        ├── style.css
        ├── data-meta.js
        ├── cloud.js
        ├── audio.js
        ├── particles.js
        ├── engine.js
        ├── app.js
        └── cards/      # pool-a.js ~ pool-h.js (共 120 張事件卡)
```

---

## 日後新增遊戲的標準步驟

新增第 3、第 4 款（或更多）遊戲時，請依下列步驟進行：

### 1. 建立獨立遊戲資料夾
- 決定一個唯一的英文代號（建議小寫英數與連字號，例如 `sky-runner`）。
- 在 `games/` 下建立 `games/<gameId>/`，並將該遊戲所有檔案放入其中。
- 遊戲入口檔案一律命名為 **`index.html`**。

### 2. 確保所有資源皆使用相對路徑
- HTML、CSS、JS 內引用圖片、音訊、字體、腳本時，**禁止使用 `/` 開頭的根絕對路徑**（例如 `/images/a.png` 在 GitHub Pages 子路徑下會失效）。
- 請改用相對路徑（例如 `./images/a.png` 或 `images/a.png`）。
- 檢查 `fetch()`、動態建立的 `img.src` 或 `new Audio(...)` 路徑也同樣為相對路徑。

### 3. 避免 `localStorage` / `sessionStorage` 撞名（隔離規範）
由於所有遊戲共用同一個 GitHub Pages 網域（`https://ashaiiiii.github.io`），所有存檔 Key 必須遵守以下前綴規範：

- **命名格式**：`<gameId>_<keyName>`
  - `phone0300` 使用：`phone0300_meta`、`phone0300_run` 等（既有舊存檔 `phone0300_meta_v1`、`phone0300_save_v1`、`phone0300_active_0300_v1` 完整保留）。
  - `boxing-duel` 使用：`boxing-duel_leaderboard`（雙分頁龍虎榜：`pvp` 與 `ai` 獨立累加）、`boxing-duel_audioMuted`、`boxing-duel_lastSetup`。
  - `bomberman` 使用：`bomberman_audioMuted`、`bomberman_stats`（各難度勝敗/雙人戰績/連勝/拆磚數）、`bomberman_prefs`（地圖、難度、觸控按鈕顯示模式）、`bomberman_nickname`（連線暱稱）及 `sessionStorage` `bomberman_clientId`。
  - `consciousness-odyssey` 使用：`consciousness-odyssey_saveCode`、`consciousness-odyssey_run`、`consciousness-odyssey_meta`、`consciousness-odyssey_audioMuted`、`consciousness-odyssey_lbCache`。
  - 大廳本身保留前綴：`hub_`。
- **禁止**使用通用名稱（如 `save`、`score`、`settings`、`highScore`）。
- 避免呼叫 `localStorage.clear()` 或 `sessionStorage.clear()`，否則會誤刪其他遊戲的進度；重置存檔時請只移除屬於自己前綴的 Key。

### 4. 加入統一「返回大廳」按鈕
因為遊戲位於 `games/<gameId>/`（兩層子資料夾），返回大廳的連結一律指向 **`../../`**。可直接複製以下樣式與標籤：

```css
.hub-back-btn {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 120;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  background: rgba(12, 14, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #cbd5e1;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 12px;
  letter-spacing: 0.04em;
  text-decoration: none;
  opacity: 0.58;
  transition: opacity 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.hub-back-btn:hover,
.hub-back-btn:focus-visible {
  opacity: 1;
  background: rgba(20, 23, 32, 0.92);
  border-color: rgba(255, 255, 255, 0.28);
  color: #f8fafc;
}
```

```html
<a href="../../" id="hub-back-btn" class="hub-back-btn" aria-label="返回遊戲大廳" title="返回遊戲大廳">
  <span aria-hidden="true">←</span>
  <span>返回大廳</span>
</a>
```

> 若遊戲在手機版頂部已有狀態列或固定 HUD，建議在窄螢幕 `@media` 中隱藏浮動鈕並改於選單內提供同款 `href="../../"` 連結（可參考 `games/phone0300/` 做法）。

### 5. 更新根目錄 `games.js`
在 `window.GAMES` 陣列新增一筆物件（`path` 建議保留結尾 `/`）：

```js
{
  id: "your-game-id",
  order: 3,
  title: "你的遊戲名稱",
  subtitle: "ENGLISH SUBTITLE",
  description: "一至兩句遊戲簡介。",
  tags: ["動作", "單人"],
  players: "單人體驗",
  path: "./games/your-game-id/",
  storagePrefix: "your-game-id_",
  cover: "./games/your-game-id/cover.jpg", // 留空則自動顯示文字海報
  artTheme: "default",
  accent: "#d97706",
  badge: "NEW",
  createdAt: "2027-01"
}
```

大廳會自動根據 `order` 排序、生成卡片並更新頂部篩選標籤與數量。

---

## 本機預覽與發佈檢查清單

1. 在專案根目錄啟動簡易靜態伺服器：
   ```bash
   python3 -m http.server 8765
   ```
2. 開啟瀏覽器測試：
   - [ ] 大廳卡片顯示正確、篩選標籤運作正常（手機與桌面版皆無破版）。
   - [ ] 點擊新遊戲卡片可正常跳轉至 `./games/<gameId>/`。
   - [ ] 圖片、音效、字體全部正常載入，無 HTTP 404 與 Console 錯誤。
   - [ ] 點擊「返回大廳」可順利回到根目錄大廳。
   - [ ] `localStorage` Key 皆已加上 `<gameId>_` 前綴。
3. 確認無誤後提交並推播至 `main` 分支，GitHub Pages 會自動重建發佈。
