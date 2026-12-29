# 愛車庫

iPhone 和 Android（含三星）打開網址就能用，不需要帳號。保養紀錄和照片只存在開啟它的那支手機，不會上傳到這裡。

## 自動更新

GitHub 每週一、四早上會執行 `scripts/update.mjs`，App 每次打開都會讀最新的結果。

- 台灣官方召回：交通部車輛安全資訊網。
- 大陸官方召回：國家市場監督管理總局。
- 資料核對，每週一次：經濟部能源署「車型耗能證明核發資料」（官方核發過的車型與年份）、維基百科（尺寸）。兩個以上來源對得上，App 會標「已交叉核實」；官方有、目錄沒有的新車款會自動補上。
- 看車資料：維基共享資源的車頭、側面、車尾、內裝照片，以及 Sketchfab 上可轉動的 3D 模型。品牌、車系、代號、車身、年份都對得上才收；有 Gemini 金鑰時，新收的圖會先看過縮圖，確認是整台原廠車才放。已經下架的 3D 會自動移除。
- 去背車圖：`scripts/cut.py` 先用 YOLOX（Apache-2.0）找出主角那台車，再用 BiRefNet（MIT）去背，做不好才退回 ISNet（Apache-2.0），放在 `cut/`。原照片來自維基共享資源，去背後沿用原授權，作者與授權列在 `cut/credits.json`。車子被切到或輪廓不確定的就不用，App 會照舊顯示原照片。
- 照片換車色：`scripts/paint.py` 找出去背照片上哪裡是車漆，放在 `cut/m/`，原本車漆的顏色與明暗記在 `cut/tint.json`。App 照你選的車色在手機上換色，玻璃、輪圈、車燈不動。模型放在 `paint-model` 分支，用 Humans in the Loop「Car Parts and Car Damages」（CC0 公眾領域）訓練。看不準車漆範圍的照片就不換色。
- 車身：同一代有四門、五門、旅行車、敞篷等好幾種的，列在 `data.js` 的 `DATA.BOD`，照片與 3D 分開存在 `look/`（鍵的後面加 `~w` 這類代碼），選哪一種就只顯示那一種。自動補照片時，檔名要寫明車身才收。
- 看一下就好：輪胎、煞車皮這類項目到期時只提醒檢查，按「沒問題」就結案，不會多一張單；按「該換了」才會進「該做了」。每一項都能在「調整多久看一次」改成到期直接換。
- 人工挑過的 3D：`scripts/pick3.json`，逐台和實車照比對過；`scripts/skip3.json` 是看過不能用的。
- 車廠官方照片：只收車廠自己用創用 CC 授權公開的（Land Rover MENA、Toyota Motor Europe、Toyota UK、Ford Asia Pacific 等帳號），透過 Openverse 找，並和實車照比對過才放。
- 原廠車色：`paint.json` 列出各世代當年的原廠色號與名稱，整理自 PaintScratch 的車系色表，再用 AutomotiveTouchup 的色號核對，同品牌查得到同一個色號才收（Buick、Isuzu 沒有第二來源，只有單一來源；Tesla 以 AutomotiveTouchup 為主）。中文名是翻譯，色碼是螢幕近似值，不是原廠調漆數據。找不到車系時，用同品牌同年代的常見色並在 App 內註明。
- 油價：`scripts/oil.mjs` 每週一凌晨與每天早上讀取政府資料開放平臺的「中油主產品牌價」，寫進 `oil.json`（含 2021 年以來的歷史牌價）。App 用加油當天的牌價換算金額與公升。
- 行事曆檔：`scripts/ics.mjs` 產生 `ics/`，每個日期一份通用的提醒（驗車、強制險、牌照稅、公路養管費、保養），裡面沒有個人資料。
- 台灣通病：從車訊整理，要設定 `GEMINI_API_KEY` 這個密鑰才會執行。除了 3D 模型，其他項目都不需要金鑰。
- 失敗時 GitHub 會寄信給你，也可以到 Actions 看原因，或按 Run workflow 手動重跑。

## 重新安裝或更新程式

在這個資料夾執行 `powershell -ExecutionPolicy Bypass -File .\setup.ps1`，可以重複執行，線上已經更新過的資料會保留。

## 檔案

- `index.html`：畫面與樣式
- `catalog.js`、`catalog-cn.js`：台灣與大陸車款目錄，每行一個世代（車系｜代號｜年份｜動力｜長,高,軸距與車身）
- `data.js`：通病、保養週期、原廠建議、價格、來源
- `parts.js`：零件庫（部位、總成、零件，與哪種車才有）
- `updates.json`、`verify.json`：自動更新的內容，不用手動改
- `look/`：每款車的照片與 3D 模型索引，按品牌分檔
- `cars.js`：車圖引擎，在背景執行緒畫
- `saira-*.woff2`：數字字體 Saira（SIL Open Font License 1.1）
- `garage-*.woff2`：中文標題字，由 LINE Seed TW（SIL Open Font License 1.1，LY Corporation）取出會用到的字並改名為 Garage UI TC，同樣以 OFL 1.1 授權，授權全文在 `FONTS-LICENSE.txt`
- `app-*.png`、`share.jpg`：主畫面圖示與分享網址時的縮圖

## 資料授權

能源署資料與台灣中油牌價依政府資料開放授權條款第 1 版使用。維基百科文字為 CC BY-SA 4.0；照片取自維基共享資源，App 內逐張標示作者與授權。3D 模型由 Sketchfab 官方播放器顯示，不存放在這裡，App 內標示作者與授權。
