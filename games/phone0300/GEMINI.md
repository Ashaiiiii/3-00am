# 《凌晨三點的手機（03:00 AM）》專案維護指南（GEMINI.md）

本文件專供 AI 與開發者快速掌握 `games/phone0300/` 的架構分工、核心玩法與絕對不可踩的修改禁區。動手修改任何檔案前請先閱讀一遍。

---

## 一、檔案分工（`games/phone0300/`）

| 檔案／目錄 | 職責 |
| :--- | :--- |
| `index.html` | 單頁模擬手機 OS 結構（開局設定、鎖屏、桌面、內建 App、相片燈箱、雲端存檔彈窗、1209 檔案庫、結局與試玩推廣頁、PWA meta）。僅引入 `<script src="storyData.js">` 與 `<script src="app.js">`（零外部 CDN）。 |
| `style.css` | 暗黑／侵蝕／破曉三種主題視覺、手機外框明確鎖寬（防止長訊息預覽撐爆至平板寬）、iOS／iPadOS 防縮放與防橡皮筋滾動（輸入框 `font-size: 16px`、safe-area 適配、結局與行動彈窗可完整捲動）、Film Grain／Vignette／Glitch 濾鏡與動態姓名疊字樣式。 |
| `storyData.js` | **唯一正式劇本與資料庫（大寫 `D`，掛載於 `window.STORY_DATA`）**：含 `5+1` 位神秘聯絡人（含終極線 `origin_00`）、`6` 位常駐 NPC、`8` 套 `storyArc`、`14` 個結局、多周目 NG+ 與裏視角（`revelationMode`）文本、`2` 份加密備忘錄、`3` 則語音訊息資料，以及多語系 `i18n`（`zh-TW` / `zh-HK` / `en` UI ＋ Day 1 完整譯本）。 |
| `app.js` | 遊戲核心引擎與狀態機：雙軌 `SoundEngine`（真實 MP3 優先 → Web Audio 降級）、`PhotoAssets` / `AvatarAssets`、`sceneQueue` 聊天室原子場景佇列與單調時間戳、`scheduleRunTimer` / `clearAllRunTimers` 計時器總管、`sanitizeAndSyncState()` 讀檔防卡死與結局還原、`T0/T1/T2` 蝴蝶效應與 `anomalyLevel` 三段機制、相簿熱點搜證／EXIF／限次轉傳／`death_cert.jpg` 三重鎖、本機雙軌 `localStorage`、零 SDK Firebase RTDB REST 雲端存檔，以及 `DEMO_MODE` 開關。 |
| `manifest.json` / `icon-0300.svg` | PWA「加到主畫面」全螢幕設定與應用圖示。 |
| `images/` | `15` 張寫實 `.jpg` 相片資產（可選擴充統一畫風頭像：`images/avatar_<npcId>.jpg`，未放入前自動回退膠片縮寫頭像）。 |
| `audio/` | `10` 個輕量單聲道 `.mp3`（3 環境循環：`ambient_0300_drone`、`ambient_hospital`、`ambient_rain`；4 恐怖音效：`sfx_door_knock`、`sfx_heartbeat_real`、`sfx_inspect_dread`、`sfx_static_glitch`；3 電話濾波語音：`voice_call_0300`、`voice_gu_hospital`、`voice_nian_01`，全數 `< 200 KB`）與 `audio/README.md`。 |

---

## 二、核心玩法與系統架構

- **核心世界觀**：7 日心理懸疑手機模擬，唯一圓心為 `2023/12/09 02:00–03:18` 的「Project 0300」與主角心跳停跳 **18 分鐘**的「活體安全閥」真相（6 位日常朋友各自對應 63 分鐘共犯骨牌，主角為第 7 位共犯，`ORIGIN_00`＝沈序）。
- **每局動態抽籤組合**：
  - `5+1` 神秘聯絡人（`future_self`、`alt_lover`、`imposter`、`desperate_shifter`、`guilty_insider`、`origin_00`）。
  - `8` 選 `1` `storyArc`（透過 `phone0300_meta.recentArcs` 避開近 3 局重複），結局事件標籤與現場相片皆綁定本局 `storyArc`。
  - `1` 名真異常點 NPC（`anomalyNPC`）＋ `2` 名假煙霧彈 NPC（`decoyNPCs`），靠跨 App 現實證據與 Day 4 二次復發辨偽，而非單靠對話追問秒判。
- **雙軸張力系統**：
  - **`T0 / T1 / T2` 時間線蝴蝶效應**（與 `timelineStability` 連動；當處於 `T1` 且 `anomalyLevel >= 75` 或 `timelineStability <= 45` 時滑入 `T2`）：`T0` 原初線可達無損修復結局；`T1` 觸發新聞替死與舊紀錄曼德拉倒寫；`T2` 強制變異證件照 `idcard_mutated.jpg` 並觸發低信任 NPC「歷史淡化」排異。
  - **`anomalyLevel`「侵蝕與靈視」三段制**：高異常開啟靈視碎片與選項騎劫風險，需靠主動降溫手段控管。
- **戰術解謎與微互動**：
  - **相簿熱點搜證**：異常相片需親手點擊異常區域才算發現（連錯 3 次提示暗紅光圈）。
  - **防送分雙義 EXIF**：每張異常相片提供客觀元數據，至少同時指向 2 種以上聯絡人可能。
  - **限次轉傳（每張最多 1 次）**：對口專家可取得物理物證（Day 6 攤牌信任門檻 `75 → 65` 且免低信任反噬）；亂傳扣信任／升異常；查證 EXIF 或完成有效轉傳可解鎖 Day 2–4 的**破局第三選項**（安全拆陷阱並保住夜間配額）。
  - **加密備忘錄**：2 份 4 位數密碼鎖紀錄（`0318` 急診值班殘碼、`1209` 陽台秘密備份）。
  - **終端機音檔解碼**：Day 4 `03:00` App 內含 `REC_1209_CORRUPT.WAV` 波形倒帶／調速滑桿解碼。
  - **`death_cert.jpg` 三重鎖禁斷底牌**：維持高門檻取得途徑，絕非送分神器。
- **關鍵流程與存檔**：
  - `03:00` App 於 **Day 4 白天**正式解鎖；行動配額彈窗支援「返回上一步」與「暫時收起，先查看手機」。
  - **Day 6** 為兩階段盲測＋三段式攤牌（單局嚴格限制僅能向 **1 位** NPC 攤牌，`day6RevealedNpcId`）。
  - **Day 7** 時間凍結於 `03:00`，結合現實籌碼檢定走向 `14` 個結局。
  - **多周目 NG+**：依 `attemptCount` 與已解鎖結局劃分 `loopTier`（1–4）及裏視角 `revelationMode`。
  - **雙軌存檔＋雲端編號**：本機分離存放 `phone0300_run`（單局）與 `phone0300_meta`（跨周目）；Firebase RTDB 零 SDK REST API 寫入 `/phone0300_saves/{code}.json`（編號格式 `0300-XXXXXX`，預設不刪除雲端節點）。

---

## 三、絕對不可改錯的禁區（Hard Rules）

### 1. 檔案與倉庫紅線
- **唯一劇本檔鎖定大寫 `storyData.js`**：嚴禁新建 `storyDate.js`，嚴禁建立或修改小寫 `storydata.js`；修改時一律採局部精準 Diff，嚴禁截斷或寫入 `// TODO`。
- **嚴禁觸碰 `BANANA/` 與其他遊戲**：`BANANA/` 必須留在根目錄 `.gitignore` 且絕不提交；不得修改 `games/` 內其他遊戲資料夾。
- **零外部依賴**：禁止引入外部 CDN、外部音效 URL 或 Firebase SDK。
- **預設常數保護**：`app.js` 頂部 `const DEMO_MODE = false;` 預設維持 `false`（僅打包 itch.io 試玩版時才改為 `true`）；`FIREBASE_DB_URL` 指向既有 RTDB 並獨立使用 `/phone0300_saves/` 路徑。
- **Git 紅線**：嚴禁執行 `git push --force`；遠端領先時先 `git fetch` 與 `git rebase origin/main`。

### 2. 存檔分離與防卡死紅線
- **絕不可清除 `phone0300_meta`**：重啟輪迴、讀檔、匯入或時間軸回溯都只清單局 `phone0300_run`（及舊鍵 `phone0300_save_v1`）。
- **「切換玩家」絕不刪雲端**：僅清空本機 `localStorage` 並解綁 `cloudSaveCode`，嚴禁對 Firebase 發送刪除請求。
- **統一讀檔管線**：啟動讀檔、雲端讀取與手動匯入**必須**先與預設結構安全合併，再依序呼叫 `sanitizeAndSyncState()`、`syncGameClock()`，回寫本機後才刷新 UI。
- **Day 7 與結局還原鐵律**：
  - `day >= 7 && !isEnded` 時必須強制 `phase = "0300"` 與 `app0300Unlocked = true`（救活任何損壞舊檔，杜絕顯示 `08:00` 無 App 死鎖）。
  - `isEnded === true && currentEndingId` 必須直接還原對應結局結算畫面與解密報告，不可退回 Day 7 桌面。

### 3. 劇本防爆雷與沉浸感紅線
- **嚴禁直接劇透**：`anchored` 雙重視野、`shattered` 失控閃回、相片 EXIF、備忘錄與 Day 6 盲測**禁止**直白寫出聯絡人身份名稱、來源分類或完整目的。
- **煙霧彈防秒破**：`decoyNPCs` 被追問時禁止當場認錯自爆（須保持自然人類反應，靠跨 App 現實線索與不復發來辨偽）。
- **保護 Run 1 懸念**：`loopTier === 1` 絕不可提前揭露 6 位朋友的 2023/12/09 共犯身分，僅留隱晦微裂縫。
- **禁止出戲標籤**：NPC 檔案改以第一人稱通訊錄備註呈現，禁寫「情感線／關鍵隊友／說話風格：……」；Day 5 行動選項禁寫「（XX線）」等攻略字眼。
- **時間線自洽**：聊天室時間戳不得倒流（延遲釋出時自動順推 `+1` 分鐘，跨日補日期分隔線）；凌晨 `03:00` 的決定與隔日白天後果必須嚴格區分時態與細節。

### 4. 核心狀態機互斥與門檻
- **`03:00` App 解鎖日**：Day 1–3 不顯示圖示，**Day 4 白天**起解鎖並保留至通關（僅 `ending_dawn_0301` 裂解後隱藏）。
- **異常狀態互斥**：一旦 `anomalyStatus === "anchored"`，**禁止**再觸發 `shattered` 或將其狀態覆寫。
- **高信任門檻**：高信任主動私訊／守候必須同時滿足 `npc.trust >= 75` 且玩家有實質主動經營紀錄；人物檔案標籤統一對齊（`< 45` 略顯疏離、`45–74` 關係平穩、`>= 75` 深厚信任）。
- **童年秘密解鎖門檻**：未約見阿念解鎖 `childhoodSecretUnlocked === true` 前，初始相片／阿念檔案不可劇透鐵盒內容，且 `03:00` 不可出現陽台鐵盒驗證提問。
- **Day 6 單人攤牌**：記錄 `day6RevealedNpcId` 後，立即隱藏／鎖定其餘 5 位 NPC 的攤牌選項。
- **證件照變異條件**：`idcard_orig.jpg` 在 `T0 / T1` 維持原版，**唯有滑入 `T2`** 才強制變異為 `idcard_mutated.jpg`。
- **聊天室佇列與計時器**：同一聊天室新事件一律走 `sceneQueue` 原子排隊（嚴禁提前 `pushMessage` 插隊或暴力覆蓋未答選項）；所有單局 `setTimeout` 必須註冊於 `scheduleRunTimer()` 並於重啟／讀檔／匯入時呼叫 `clearAllRunTimers()`。

### 5. 媒體資產、音效與行動端體驗紅線
- **動態姓名疊字白名單**：`PhotoAssets.getDynamicNameClass()` 的玩家姓名疊字**僅限** `idcard_orig.jpg`、`idcard_mutated.jpg`（`identity_erasure`）與 `death_cert.jpg`（`death_cert`）。
- **保留所有既有圖片**：不可擅自刪除或覆寫 `images/*.jpg`；未設定外部圖片前 `AvatarAssets` 維持膠片縮寫降級。
- **音效規範**：`SoundEngine` 遇 `NotAllowedError` / `AbortError` **不可**將合法 `.mp3` 加入 `_missingAudioUrls`（須保留下次互動重試）；語音播放時自動 duck 環境音並於結束還原；禁用廉價鬼叫或爆耳 Jump Scare，所有 `.mp3` 單檔須 `< 400 KB`。
- **行動端鎖定與捲動**：表單輸入框（含玩家名稱與雲端編號）保持 `font-size: 16px` 防 iOS 自動縮放；維持 `.phone-device` 明確寬度與內部 `min-width: 0`；結局畫面與行動彈窗必須保持 `overflow-y: auto` 完整捲動不截字。
