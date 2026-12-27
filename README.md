# 大阪・京都 2027 自由行手冊

手機優先的四天三夜旅遊網站，根據 V36 手冊轉製，資料核對與網站整理日為 **2026/12/27**；2027 指定日班表、票價與入場規則仍須行前確認。

## 網站內容

首頁有八個捷徑，包含 QR 憑證、ICOCA 實體卡、分流回飯店和衣物件數。地圖索引的七個入口直接定位到各自的圖。

- 出發前、第一至第四天、備用行程、行程與穿搭速查。
- 各日旅遊內容、交通表格、全文搜尋、章節目錄與官方來源連結。
- HARUKA、ICOCA、購物取券、退稅與第一次出國操作。
- 出發前的緊急救援小卡，整理失聯、就醫與求助方式；位於地鐵教學之前。
- D3 維持 08:00 出門；若當日須館方券再申領。店舖券的領取、集合及時段依各店當日公告，不能預設代領或下午仍有名額。
- Google 地圖導航總表、日期篩選及店名搜尋；每日章節的主要地點可直接點選，選擇步行或搭車路線。
- 七張手冊路線示意圖：關西機場到 JR、道頓堀、御旅社入口、梅田南北館、大阪城入口、機場 4F 持出確認與 3F 領現（選用）。
- 每日穿搭與每人衣物件數；僅存在裝置上的行前清單。
- 行前清單納入飯店晚到通知、保險涵蓋實際返家、各自上網與語音、京阪分單管理，以及退稅商品與藥品規定檢查。
- 第一次連網開啟、等離線資料準備完成後，可重開行程及 7 張圖。Google 地圖路線、即時票券與外部網站仍需連網；瀏覽器可能清除暫存。

## GitHub Pages

GitHub 儲存庫根目錄是可直接發布的靜態成品，不需要安裝 npm 套件，也不需要 GitHub Actions。

在 **Settings → Pages** 設定 **Deploy from a branch → main → /(root)**，儲存後等待 GitHub 發布。

網址：<https://neverlife7.github.io/osaka-kyoto-2027/>。

[GitHub 官方發布設定說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 修改內容

- 旅遊資料：`assets/data/handbook.json`。
- 網頁版面：`index.html`、`styles.css`、`layout.css`。
- 網頁互動：`app.js`；離線快取：`sw.js`。
- 照片署名：`assets/data/photo-credits.json`。
- 導航地點：`assets/data/places.json`；分店／入口需寫清楚，勿加入私人位置。
- 路線圖與標記：`assets/data/route-maps.json`、`assets/maps/`；標記需與手冊章節及導航地點一併核對。
- `complete.html` 為不使用 JavaScript 的完整文字備案。

更新重要內容時，也請調整 `sw.js` 的快取版本，讓裝置取得新內容。升版會清除本站舊版快取並重新載入已開啟的本站頁面；首次安裝不重載。JSON 連網時優先取得新資料，斷網則使用已儲存版本。推送 main 後會再次發布。

本機完整原始碼另含 `scripts/check.mjs`、`scripts/build.mjs`、`scripts/serve.mjs`：用 Node.js 20+ 執行 `npm test`、`npm run build`、`npm start` 可預覽。請只上傳 `dist/` 裡的公開成品，不上傳私人來源檔。

## Word 更新後怎麼同步

Word 存檔不會自動改動網站。建議先另存新版本，再於原聊天指定檔名並要求「同步網站」：重新讀取新版、移除私人資料、核對每日行程與路線圖／導航標記、檢查手機顯示、產生公開成品，最後發布。請勿把整份 Word 或參考資料直接拖進公開 GitHub 儲存庫；也不要使用未檢查的自動上傳。

版本及核對日期以 `handbook.json` 的 `sourceVersion`、`verifiedAt`、`convertedAt` 為準；首頁、授權頁、頁尾與建置後的完整文字版會讀取相同資料，避免更新其中一處卻留下舊日期。

公開 GitHub 提交會包含作者資訊，與網站正文是不同的公開面向。若未來希望隱藏 Email，請先指定 GitHub noreply 身分並檢查提交紀錄；只改網頁或帳號設定不會清掉舊提交的 Email。

## 公開版隱私與授權

**GitHub Pages 是公開網站。** 已移除團員個資、私人安排、訂單及個別付款明細；原始 Word、PDF、付款截圖與私人確認單不可提交。`noindex` 與 `robots.txt` 只減少搜尋收錄，不是密碼保護。

網友貼文、Google 街景與其他未確認公開重製授權的截圖，沒有重新上傳，保留參考連結。風景照片依 Wikimedia Commons 的 **CC BY-SA 4.0** 授權使用，作者、來源、變更與授權連結見網站授權頁及 `photo-credits.json`。照片是歷史實景，不代表 2027 冬季當日天氣。

其餘程式碼與內容未另行授予開源授權，照片授權不代表整個專案都採 CC 授權。無訪客追蹤、登入或伺服器資料庫。

## 地圖導航

Google 地圖以公開的地點名稱與地址（御旅社使用指定入口座標）查路線，不在網站取得定位。起點留空，由 Google 地圖依裝置定位或旅客輸入決定。有安裝 App 時通常開啟 App，否則使用網頁；可能先顯示預覽，需再按開始。導航不代表可入館／入店，也不取代取券、樓層與班次資訊。使用方式見 [Google 官方說明](https://developers.google.com/maps/documentation/urls/get-started)。
