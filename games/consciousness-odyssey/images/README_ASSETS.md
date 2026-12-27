# 《意識之途：無盡命運》美術資產清單

本資料夾採 **暗黑寫實奇幻油畫／AAA 電影概念藝術風格**。所有圖片已壓縮為 `.webp` 格式並以相對路徑 `./images/...` 載入。

## 一、環境背景場景（`images/scenes/`，1280×720）— 10 / 10 核心場景已完成

| 檔名 | 場景 | 動態天氣／濾鏡 |
| :--- | :--- | :--- |
| `misty_star_crossroads.webp` | 迷霧荒原與星輝岔路 | `stardust`（星光微塵） |
| `stone_citadel_throne.webp` | 古王國石城與染血王座廳 | `embers`（火炬灰燼） |
| `crimson_abyss_crossroads.webp` | 紅月猩紅十字路口與深淵 | `bloodmoon`（紅霧與上升火星） |
| `misty_tavern_alley.webp` | 迷霧酒館與黑市暗巷 | `rain`（斜落雨絲與冷藍反光） |
| `desert_tomb_ruins.webp` | 黃沙古墓與巨像遺跡 | `sandstorm`（飄動風沙） |
| `world_tree_forest.webp` | 千年世界樹與翡翠聖林 | `golden_leaves`（金色飄葉與光束） |
| `dragon_canyon_volcano.webp` | 龍骨峽谷與鳳凰火山 | `volcano`（炙熱火星與煙霧） |
| `white_tower_cathedral.webp` | 白塔審判庭與聖光教堂 | `holy_beams`（冷冽光柱） |
| `misty_sea_altar.webp` | 迷霧海域與深海古神祭壇 | `abyss_sea`（深藍海霧與暗湧） |
| `astral_time_gate.webp` | 時間裂隙、鏡之城與星界命運之門 | `time_rift`（扭曲星光與空間裂紋） |

### 可選專用補充場景插槽（目前由不同背景＋專屬色溫光影 `sceneVariant` 呈現，避免連續沿用同一畫面）
補入對應 `16:9` `.webp` 檔案後，只需更新 `visuals.js` 內的 `SCENES` 與對應卡片即可啟用：
1. `windswept_cliff.webp` — 孤寂懸崖（`C106`）
2. `candlelit_banquet.webp` — 燭火晚宴大廳（`C017`）
3. `cloud_tea_pavilion.webp` — 雲端不朽茶亭（`C110`）

## 二、奇幻生物與人物立繪（`images/entities/`，640×854）— 2 / 18 已繪製（其餘 16 個已預接無縫熱替換插槽）

### 已完成油畫立繪
- `crimson_demon.webp` — 猩紅十字路口惡魔
- `godslayer_hunters.webp` — 弒神者獵團（白銀長矛獵人三人組）

### 待分批補圖插槽（已徹底移除幾何 SVG 剪影；`gemini-nano-banana-3` 影像配額於 2026-12-27 14:45 UTC 冷卻中，預計約 `2h37m` 後恢復；目前以光暈氛圍＋半透明角色銘牌呈現，零缺圖／零 404）
補入對應 `.webp` 檔案（建議黑色邊緣暗角構圖，比例 `3:4`，`640×854`）後，只需把 `visuals.js` 中該實體的 `hasArt` 改為 `true` 即可即時啟用：

1. `redhead_demon_heir.webp` — 紅髮女惡魔繼任者
2. `demon_collector.webp` — 惡魔討債使者
3. `headless_knight.webp` — 無頭騎士
4. `silver_dragon.webp` — 古銀龍
5. `baby_dragon.webp` — 受傷銀白幼龍
6. `sword_saint.webp` — 無敗劍聖
7. `blind_bard.webp` — 盲眼琴女
8. `shadow_assassin.webp` — 暗影女刺客
9. `inquisitor_paladin.webp` — 白塔審判官／墮落聖騎士
10. `chained_angel.webp` — 被囚天使
11. `elder_god_shadow.webp` — 深海古神巨影
12. `ghost_captain.webp` — 幽靈船船長
13. `mirror_self.webp` — 鏡中另一個你
14. `reaper_avatar.webp` — 死神化身
15. `imperial_court.webp` — 王座與朝臣（皇帝／宰相）
16. `immortal_traveler.webp` — 雲端永生旅人
