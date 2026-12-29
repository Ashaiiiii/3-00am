# 《意識之途：無盡命運》外部音檔接口說明（`assets/audio/`）

本遊戲支援透過外部 `.mp3` 或 `.ogg` 音檔無縫覆蓋預設的暗黑奇幻程式合成音效與背景音樂。**未放入音檔時，系統會零報錯靜默回退至內建 Web Audio 低頻擬音／雙軌氛圍引擎。**

## 8 個標準音檔槽位

| 槽位名稱 | 建議檔名 | 用途說明 |
| --- | --- | --- |
| `bgm_mist` | `bgm_mist.mp3` / `.ogg` | 主畫面、第 0 幕與第一幕的幽暗迷霧氛圍 BGM（循環播放） |
| `bgm_tension` | `bgm_tension.mp3` / `.ogg` | 第二／三幕、永生紀元、半路突襲或瀕危警戒時的低沉緊繃 BGM（平滑交叉淡入淡出） |
| `sfx_hover` | `sfx_hover.mp3` / `.ogg` | 懸停選項／滑動切換方向的羊皮紙輕撫聲 |
| `sfx_card_flip` | `sfx_card_flip.mp3` / `.ogg` | 確認抉擇／木枱落牌悶響／翻牌聲 |
| `sfx_entity` | `sfx_entity.mp3` / `.ogg` | 角色／生物霧氣登場音效 |
| `sfx_burn` | `sfx_burn.mp3` / `.ogg` | 逆命燃燒・焚牌改命火焰裂帛聲 |
| `sfx_heartbeat` | `sfx_heartbeat.mp3` / `.ogg` | 數值瀕危警告低沉心跳聲 |
| `sfx_bell_end` | `sfx_bell_end.mp3` / `.ogg` | 結局／死亡落幕古老暗銅鐘聲 |

## 啟用方式

### 方式一：正式零 404 模式（推薦）
將音檔放入此資料夾後，於 `manifest.json` 的 `slots` 填入對應檔名（支援字串或備援陣列），例如：

```json
{
  "version": "20261229f",
  "basePath": "./assets/audio/",
  "autoProbe": false,
  "slots": {
    "bgm_mist": ["bgm_mist.ogg", "bgm_mist.mp3"],
    "bgm_tension": "bgm_tension.mp3",
    "sfx_hover": "sfx_hover.mp3",
    "sfx_card_flip": "sfx_card_flip.mp3",
    "sfx_entity": "sfx_entity.mp3",
    "sfx_burn": "sfx_burn.mp3",
    "sfx_heartbeat": "sfx_heartbeat.mp3",
    "sfx_bell_end": "sfx_bell_end.mp3"
  }
}
```

### 方式二：即放即用自動探測
將 `manifest.json` 的 `"autoProbe"` 改為 `true`，遊戲啟動時會對留空的槽位自動嘗試載入 `{slot}.mp3`，失敗再試 `{slot}.ogg`，找不到時自動回退至程式合成音（注意：未放入音檔的槽位在瀏覽器 DevTools 可能會見到 404 紀錄，但不會影響遊戲運作）。
