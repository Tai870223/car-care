# 愛車保養簿

打開網址就能用，不需要帳號。保養紀錄只存在開啟它的那支手機，不會上傳到這裡。

## 自動更新

GitHub 每週一、四早上會執行 `scripts/update.mjs`，把結果寫進 `updates.json`，App 每次打開都會讀最新的一份。

- 官方召回：交通部車輛安全資訊網，不需要金鑰。
- 新車款與通病：從車訊整理，要設定 `GEMINI_API_KEY` 這個密鑰才會執行。
- 失敗時 GitHub 會寄信給你，也可以到 Actions 看原因，或按 Run workflow 手動重跑。

## 重新安裝或更新程式

在這個資料夾執行 `powershell -ExecutionPolicy Bypass -File .\setup.ps1`，可以重複執行，線上已經更新過的資料會保留。

## 檔案

- `index.html`：畫面、樣式與車輛圖示
- `catalog.js`：車款目錄，每行一個世代
- `data.js`：通病、保養週期、價格、來源
- `updates.json`：自動更新的內容，不用手動改
- `barlow-*.woff2`：數字字體 Barlow Semi Condensed（SIL Open Font License 1.1）
