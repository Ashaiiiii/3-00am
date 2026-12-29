# 《凌晨三點的手機》雙軌音檔資源清單（已實裝 10 個實體 MP3）

本遊戲的 `SoundEngine` 採用 **雙軌播放引擎（Real MP3 → Web Audio Fallback）**：

- 遊戲會**自動優先載入並播放**本資料夾（`games/phone0300/audio/`）內的 10 個輕量單聲道 `.mp3` 實景恐怖音效、環境循環底噪與電話濾波語音檔（全數低於 200 KB，適合 GitHub Pages 快速載入）。
- 若離線、載入失敗或瀏覽器限制播放，引擎會**自動靜默降級回純 Web Audio API 電話濾波＋心理壓迫合成音效**，絕不彈出錯誤視窗、絕不阻斷遊玩（若僅因自動播放策略被擋下，不會將檔案加入失效黑名單，下次點擊畫面會自動重試播放真實 MP3）。
- 播放語音訊息或來電時，系統會自動壓低環境底噪（Ducking），結束後平順恢復。

---

## 一、已實裝音檔完整清單（10 個檔案）

| 檔名 | 類型 | 實際時長 | 檔案大小 | 格式 | 觸發時機／用途 | 素材來源／授權 |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `ambient_0300_drone.mp3` | 環境循環 | `16.0s` | `188 KB` | Mono 96kbps | 凌晨 03:00 時段與 `03:00` 終端機背景壓迫暗噪（無縫交叉淡入循環） | Mixkit Free SFX License（低頻環境壓迫素材後製） |
| `ambient_rain.mp3` | 環境循環 | `16.0s` | `188 KB` | Mono 96kbps | 渡輪／北岸雨夜場景窗外悶響雨聲（無縫循環） | Wikimedia Commons（Public Domain：`Rain_against_the_window.ogg`） |
| `ambient_hospital.mp3` | 環境循環 | `16.0s` | `188 KB` | Mono 96kbps | 聖安醫院相片檢視、顧沉語音與相關場景（冷氣底噪＋遠距心電監護儀嗶聲） | Mixkit Free SFX License ＋ Wikimedia Commons（CC0：`Heart_Monitor_Beep--freesound.org.oga`） |
| `sfx_door_knock.mp3` | 音效 | `3.5s` | `55 KB` | Mono 128kbps | 深夜金屬門鎖轉動＋三下緩慢敲門聲（獨立音效／混音素材） | Mixkit Free SFX License（門鎖與木門敲擊後製） |
| `sfx_inspect_dread.mp3` | 音效 | `2.0s` | `32 KB` | Mono 128kbps | 相簿熱點搜證鎖定異常細節時的深沉心理低音下墜 | Mixkit Free SFX License（Sub-drop 與低頻金屬摩擦後製） |
| `sfx_static_glitch.mp3` | 音效 | `1.0s` | `17 KB` | Mono 128kbps | RGB 撕裂 Glitch、記憶防火牆反噬電流嘶啞聲 | Mixkit Free SFX License（老舊錄影帶／收音機電流後製） |
| `sfx_heartbeat_real.mp3` | 音效／循環 | `4.4s` | `69 KB` | Mono 128kbps | 高壓決斷、異常過載與來電通話時的貼耳低沉心跳聲 | Mixkit Free SFX License（寫實心跳循環剪輯） |
| `voice_nian_01.mp3` | 電話語音 | `13.9s` | `164 KB` | Mono 96kbps | Day 2/3 凌晨・阿念私訊語音（窄頻電話濾波＋樓道微弱底噪） | Microsoft `edge-tts`（`zh-TW-HsiaoChenNeural`）＋ `ffmpeg` 電話濾波與底噪混音 |
| `voice_call_0300.mp3` | 語音／來電 | `5.9s` | `69 KB` | Mono 96kbps | Day 4 未知聯絡人空白雜音語音與強制來電（0–3.5s 靜噪呼吸 → 尾段門鎖轉動與緩慢敲門後戛然而止） | Mixkit Free SFX License ＋ `sfx_door_knock.mp3` ＋ `ffmpeg` 電話濾波混音 |
| `voice_gu_hospital.mp3` | 電話語音 | `13.4s` | `157 KB` | Mono 96kbps | Day 5 白天・顧沉語音訊息（冷靜電話濾波＋`ambient_hospital.mp3` 心電儀底噪） | Microsoft `edge-tts`（`zh-TW-YunJheNeural`）＋ `ffmpeg` 電話濾波與醫院環境混音 |

> 註：所有 `.mp3` 皆已透過 `ffmpeg` 統一轉為單聲道（44.1 kHz）、套用音量標準化（`loudnorm`）與淡入淡出處理，峰值全數低於 `0 dB`，無破音或刺耳爆耳頻段。

---

## 二、後續如需替換或自製配音（可選）

1. 若想改用真人低聲錄製阿念或顧沉的台詞，只需維持同名檔案覆蓋至 `games/phone0300/audio/`。
2. 電話濾波處理指令參考（`ffmpeg`）：
   ```bash
   ffmpeg -i raw.wav -af "highpass=f=320,lowpass=f=3200,loudnorm=I=-16:TP=-1.5:LRA=9" -ac 1 -ar 44100 -b:a 96k output.mp3
   ```
3. 亦可用免費軟體 [Audacity](https://www.audacityteam.org/) 的 `Filter Curve EQ` → `Telephone` 預設套用窄頻通話質感。
4. 免費 CC0 素材來源推薦：[freesound.org](https://freesound.org/)（勾選 `Creative Commons 0`）、[Wikimedia Commons](https://commons.wikimedia.org/)、[Mixkit](https://mixkit.co/free-sound-effects/)。

---

## 三、可選：統一畫風 NPC 頭像替換（`images/`）

遊戲的 `AvatarAssets` 亦採雙軌自動載入：若未來製作好 6 位角色的方形寫實暗黑頭像，只需直接放入 `games/phone0300/images/` 並依以下檔名命名即可自動取代膠片縮寫頭像（未放入前維持統一暗黑底片感縮寫頭像）：

- `images/avatar_lin_zhixia.jpg`（林知夏）
- `images/avatar_sister_nian.jpg`（阿念）
- `images/avatar_zhou_yuan.jpg`（周予安）
- `images/avatar_xu_jiayan.jpg`（許嘉言）
- `images/avatar_dr_gu.jpg`（顧沉）
- `images/avatar_reporter_song.jpg`（宋清霧）
