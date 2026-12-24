# 藥學衛教手札

結合居家用藥速查、居家傷口照護、醫病共享決策（SDM）、去識別化救護臨床筆記，以及兩款互動衛教模擬遊戲的靜態健康教育網站。全程不依賴後端資料庫與個人追蹤，適合直接部署於 GitHub Pages 供一般民眾、親友或衛教活動現場瀏覽使用。

---

## 收錄模組

### 藥局櫃檯候藥與互動衛教模擬
- **藥局櫃檯候藥模式**（`#counter`）：專為藥局櫃檯平板（如 iPad 7）設計的無干擾自助畫面，主打雙互動模擬與用藥小測驗／居家照護速查，內建閒置 2 分鐘自動歸位（由候藥模式進入的遊戲為 3 分鐘）、長輩友善大字模式與離線 PWA 安裝支援。
- **《到你手上之前｜社區藥局生存戰》**（`#play-game`）：3 分鐘候藥互動遊戲，採按需載入設計。透過實際操作處方進貨、盤點防呆、調劑核對與用藥衛教流程，理解「為什麼領藥需要等待」，並內建本機排行榜與一鍵分享結算摘要。
- **《119 派遣模擬器》**（`#play-dispatch`）：以獨立沙盒頁整合的救護與緊急報案衛教模擬器。支援預設暱稱免輸入直接開始、一鍵「快捷提問」與自由打字雙軌對話，親身接聽「電梯受困」、「機車車禍」與「內科 OHCA」三通報案電話，並提供本機排行榜與結算成績單一鍵複製分享。

### 居家衛教與臨床筆記
- **01 · 時間用藥指南**：14 類常見慢性病與居家藥品的早晚／餐前飯後速查、即時關鍵字篩選，以及 6 題用藥觀念互動測驗。
- **02 · 居家傷口照護**：8 項換藥耗材互動檢核清單與 4 步驟實務照片圖解（支援點擊放大檢視）。
- **03 · 安全劑量與衛教單張**：Acetaminophen 500 mg 成人單日安全上限速算器、NSAID 用藥風險提醒、Warfarin（可化凝錠）飲食交互作用與 12 小時漏服規則，並提供 3 份可列印的去識別化 PDF 衛教單張。
- **04 · HPV 疫苗共享決策（SDM）**：疫苗保護重點整理、無 Cookie 隱私增強模式衛教影片，以及看診前個人化提問清單產生器。
- **05 · 進階閱讀與作品歸檔**：採分頁收斂整合「救護協勤臨床筆記」（支援 `#ems=<articleId>` 獨立連結分享）、「果貿社區模擬藥局企劃」與「13 篇實證參考文獻與關於本站」，並搭配右下角快速章節導覽與全站長輩大字模式。

---

## 技術架構

- **前端框架**：React 19 + TypeScript
- **建置工具**：Vite 8（Multi-Page App，同時打包主站 `index.html` 與派遣模擬器沙盒頁 `dispatch.html`）
- **樣式系統**：Tailwind CSS v4
- **單元測試**：Node.js 內建 `node:test` 測試執行器（涵蓋派遣模擬器對話比對、彩蛋保護與計分邏輯）
- **自動部署**：GitHub Actions（推送至 `main` 時自動執行單元測試、型別檢查與 GitHub Pages 發布）

---

## 專案結構與內容維護

```text
.
├── index.html                  # 主站入口
├── dispatch.html               # 119 派遣模擬器獨立沙盒入口
├── public/
│   ├── handouts/               # 可列印衛教單張 PDF（已清除作者與檔案中繼資料）
│   └── images/                 # WebP 壓縮圖片素材（已清除 EXIF 拍攝資訊）
├── src/
│   ├── App.tsx                 # 主站版面與 Hash 路由控制
│   ├── components/             # 各章節衛教元件、計算器、測驗與閱讀器
│   ├── data/
│   │   ├── pharmacyContent.ts  # 用藥速查表、傷口耗材、單張清單與參考文獻
│   │   └── emsArticles.ts      # 救護臨床筆記與實證論文導讀文章資料
│   └── games/
│       ├── pharmacy/           # 《到你手上之前》互動遊戲模組（React + TypeScript）
│       └── dispatch/           # 《119 派遣模擬器》案件腳本、對話與計分引擎（TypeScript）
├── tests/
│   └── dispatch.test.ts        # 119 派遣模擬器核心邏輯單元測試
├── server.ts                   # 靜態預覽伺服器（含安全標頭設定）
└── .github/workflows/
    └── deploy-pages.yml        # GitHub Pages 自動測試與部署設定
```

### 日常更新速查
- **新增救護筆記或導讀文章**：編輯 `src/data/emsArticles.ts`，依現有欄位格式加入一筆文章物件即可自動出現在頁面並支援 `#ems=<id>` 分享連結。
- **修改藥品速查、測驗或參考文獻**：編輯 `src/data/pharmacyContent.ts`。
- **更新或新增 PDF 衛教單張**：將已清除檔案屬性中繼資料的 PDF 放入 `public/handouts/`，並於 `src/data/pharmacyContent.ts` 更新對應清單。
- **擴充 119 派遣模擬器案件**：編輯 `src/games/dispatch/data/cases.ts` 並同步以 `npm test` 驗證邏輯。

---

## 網址直達連結（Deep Links）

- `#counter`：直接進入藥局櫃檯平板專用的無干擾候藥自助模式（含閒置自動歸位）
- `#play-game`：直接進入《到你手上之前》互動遊戲畫面
- `#play-dispatch`：直接進入《119 派遣模擬器》互動派遣台
- `#ems=nsaid-gi-bleed`：直接開啟指定救護筆記閱讀器（可於閱讀器右上角一鍵複製連結）

---

## 本機開發與測試

需使用 Node.js 22.18 以上版本（測試與預覽伺服器直接執行 TypeScript）：

```bash
npm ci           # 依 package-lock.json 安裝固定版本
npm run dev      # 啟動開發伺服器（http://localhost:3000）
npm test         # 執行 119 派遣模擬器邏輯單元測試
npm run lint     # TypeScript 型別檢查（tsc --noEmit）
npm run test:e2e # 以瀏覽器實測畫面（需先 npm run build；首次需 npx playwright install chromium）
npm run build    # 建置靜態產物至 dist/（含 index.html 與 dispatch.html）
npm start        # 以內建靜態伺服器預覽 dist/ 建置結果
```

---

## 部署至 GitHub Pages

本專案已設定相對靜態路徑（`vite.config.ts` 之 `base: './'`）並內建 `.github/workflows/deploy-pages.yml`：

1. 將專案推送至 GitHub 儲存庫的 `main` 分支。
2. 前往儲存庫的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
4. 每次推送後，Actions 會自動執行型別檢查、單元測試、建置與瀏覽器畫面測試，全部通過才會發布至 GitHub Pages。其他分支推送後也會執行相同檢查，建議確認通過再合併。

已開啟的候藥平板每小時檢查一次新版，並於候藥主畫面閒置 1 分鐘後自動載入。

---

## 隱私與去識別化原則

- 所有救護案例、人物姓名、車號、地標與電話號碼皆為虛構或經去識別化改寫，不含任何可辨識真實個案或單位之資訊。
- 所有 PDF 衛教單張與圖片檔案均已清除作者屬性、專案代碼與相機 EXIF 拍攝資訊。
- 全站採純靜態運作，不收集使用者個資、不寫入追蹤 Cookie，嵌入式影片亦採用 YouTube 無 Cookie 隱私增強模式。

---

## 醫療免責聲明

本網站所有衛教資訊、單張與互動模擬內容整理自實證文獻與藥學教材，僅供一般民眾與親友健康教育參考，無法取代醫師診斷或藥師個別調劑建議。若有用藥疑慮、急症或不適症狀，請攜帶藥袋洽詢醫療專業人員，緊急狀況請立即撥打 119。

