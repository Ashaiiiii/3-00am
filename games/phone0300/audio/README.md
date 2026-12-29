# 《凌晨三點的手機》雙軌音檔資源與零成本製作清單

本遊戲的 `SoundEngine` 採用 **零成本雙軌播放引擎（Real MP3 → Web Audio Fallback）**：

- 遊戲會**自動優先嘗試載入**本資料夾（`games/phone0300/audio/`）內對應檔名的 `.mp3` 音檔。
- 若對應檔案尚未放入、處於離線狀態或瀏覽器無法載入，引擎會**自動靜默降級回純 Web Audio API 電話濾波＋環境合成音效**，絕不彈出錯誤視窗、絕不阻斷遊玩。
- 未來只要把錄好或下載好的 `.mp3` 依下列精確檔名放進本資料夾並提交，遊戲便會**直接生效，無須修改任何程式碼**。

---

## 一、對應音檔完整清單

| 檔名 | 類型 | 建議秒數 | 觸發時機／用途 | 參考台詞或聲音內容 | 內建 Web Audio 降級效果 |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `voice_nian_01.mp3` | 語音 | `6 秒` | Day 2/3 凌晨・阿念私訊語音 | 「……哥，你還沒睡吧？剛才我好像聽見舊家樓梯間有人慢慢走上來，停在門外沒按電鈴……可我從貓眼看出去走廊燈是暗的，什麼都沒有。我不知道是不是自己太敏感，你這兩天晚上千萬別一個人出門，好不好？」 | 電話帶通濾波（360–2200 Hz）＋輕微急促呼吸與低聲顫動共振 |
| `voice_door_knock.mp3` | 語音 | `5 秒` | Day 4 凌晨・未知聯絡人空白雜音語音 | 前 3.5 秒為極暗低頻靜默與近距電流底噪；第 4 秒尾段出現一聲金屬門鎖轉動與兩下極輕微的木門叩門聲。 | 55 Hz 低鳴＋靜默底噪 → 尾段金屬門鎖瞬態（1200 Hz）與雙敲門悶響 |
| `voice_gu_hospital.mp3` | 語音 | `7 秒` | Day 5 白天・顧沉語音訊息 | 「（背景隱約心電監護儀嗶聲與推床滾輪聲）……剛下夜班，抽空給你留句話。這兩天急診系統的舊日期索引跳了兩次錯碼，如果你手上有任何寫著三年前日期的奇怪紀錄，別一個人硬扛，天黑前拿來聖安醫院給我看一眼。」 | 冷靜急診空氣底噪＋規律 `1040 Hz` 心電監護儀脈衝＋遠距語音節奏 |
| `voice_call_0300.mp3` | 來電音 | `8–12 秒` | Day 4 凌晨 03:00 強制來電接聽 | 斷續電話電流聲、極低頻壓迫與模糊倒數雜音（畫面會同步顯示字幕，無須硬性對嘴）。 | `playCallStatic()` 電話帶通白噪＋心跳聲 |
| `ambient_rain.mp3` | 環境音（循環） | `20–60 秒` | 渡輪／雨夜劇情背景 | 深夜細雨打在玻璃或鐵皮雨棚的平穩聲響（建議製作無縫循環 fade-in/out）。 | 帶通濾波粉紅噪音模擬細雨 |
| `ambient_hospital.mp3` | 環境音（循環） | `20–60 秒` | 醫院相關場景／急診背景 | 深夜空調低鳴搭配偶發、極遠處的心電監護儀輕響（低音量，不搶戲）。 | 冷白空調低噪＋每 `1.45s` 一聲極微弱 `1040 Hz` 脈衝 |
| `ambient_0300.mp3` | 環境音（循環） | `20–60 秒` | 凌晨 03:00 時段與終端機畫面 | 深夜 55 Hz 變壓器微嗡與空曠房間靜音底噪。 | 雙振盪器 55 Hz 低頻電流嗡鳴＋低通夜靜底噪 |

---

## 二、免費取得 CC0 無版權環境音（Freesound.org）

1. 前往 [freesound.org](https://freesound.org/) 並建立免費帳號。
2. 搜尋關鍵詞後，在左側篩選欄 **Licenses** 勾選 **`Creative Commons 0`（CC0，可免費商用且無須署名）**。
3. 建議搜尋關鍵詞：
   - **雨聲 (`ambient_rain.mp3`)**：`night rain window loop` / `light rain ambience`
   - **醫院環境 (`ambient_hospital.mp3`)**：`hospital monitor beep ambience` / `heart monitor room tone`
   - **敲門與門鎖 (`voice_door_knock.mp3` 尾段)**：`door knob turn quiet` / `soft wood knock twice`
   - **深夜底噪 (`ambient_0300.mp3`)**：`room tone dark hum 50hz` / `analog tape static quiet`

---

## 三、用免費軟體 Audacity 套用「電話濾波」並匯出 MP3

1. 下載安裝免費開源軟體 [Audacity](https://www.audacityteam.org/)。
2. 將手機錄音（建議於安靜衣櫃／棉被旁壓低聲音錄製）或 Freesound 音檔拖入 Audacity。
3. 選取語音音軌，套用電話濾波：
   - 點選上方選單 **`Effect` → `EQ and Filters` → `Filter Curve EQ`**。
   - 點 **`Presets & Settings` → `Factory Presets` → `Telephone`**。
   - 按下 **`Apply`**（可快速呈現真實手機通話的窄頻顆粒質感）。
4. 若需要環境音襯底（例如顧沉的醫院聲或阿念的樓道聲）：
   - 將環境音檔拖入第二條音軌，把音量滑桿降到 **`-18 dB ~ -24 dB`**，避免蓋過人聲。
5. 統一音量避免爆音：
   - 全選（`Ctrl+A` / `Cmd+A`）→ **`Effect` → `Volume and Compression` → `Normalize...`**，目標設為 **`-3.0 dB`**（環境音可設 `-8.0 dB`）。
6. 匯出為輕量 MP3：
   - **`File` → `Export Audio...`** → 格式選 **`MP3 Files`**、位元率建議 **`128 kbps`（Mono 單聲道）**，檔案大小可壓在 50 KB～300 KB，極利於手機與網頁秒開。
7. 將檔案依上方表格精確命名並放入 `games/phone0300/audio/` 即可。

---

## 四、可選：統一畫風 NPC 頭像替換（`images/`）

遊戲的 `AvatarAssets` 亦採雙軌自動載入：若未來製作好 6 位角色的方形寫實暗黑頭像，只需直接放入 `games/phone0300/images/` 並依以下檔名命名即可自動取代膠片縮寫頭像（未放入前維持統一暗黑底片感縮寫頭像）：

- `images/avatar_lin_zhixia.jpg`（林知夏）
- `images/avatar_sister_nian.jpg`（阿念）
- `images/avatar_zhou_yuan.jpg`（周予安）
- `images/avatar_xu_jiayan.jpg`（許嘉言）
- `images/avatar_dr_gu.jpg`（顧沉）
- `images/avatar_reporter_song.jpg`（宋清霧）
