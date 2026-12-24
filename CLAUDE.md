# 專案規則

藥局櫃檯候藥平板與居家用藥衛教網站。純靜態、無後端，推送到 `main` 即自動發布。
主要使用情境：一台 iPad 7 整天插電，從主畫面圖示開啟，在 `#counter` 無人看顧輪播。

## 醫療內容（最重要）
- 不可自行新增、修改或「順手修正」藥名、劑量、間隔、保存天數、禁忌與就醫警訊。只改使用者明確指定的內容。
- 發現疑似錯誤或前後不一致時，列出位置回報，由藥師判定。
- 不可捏造來源、文獻或查核日期。
- 同一項資訊可能同時出現在 `src/data/` 的速查表、測驗、輪播與圖片中，修改時要全部搜尋。圖片裡的文字無法用程式修改，須提醒使用者。

## 平板限制
- 需支援 iPad 7：最高 iPadOS 18 的 Safari，1080×810 橫向與 810×1080 直向，3 GB 記憶體。
- 觸控目標至少 44px，並確認大字模式不破版。
- 平板由多人共用：任何新的彈窗、工具或遊戲都要能閒置歸位，且不可留下前一位的作答或暱稱。
- 彈窗使用 `useModalOverlay`；閒置計時使用 `useIdleReturn`；候藥模式的新彈窗要加入 `CounterKioskView` 的 `isOverlayOpen`，否則會在使用中被自動更新打斷。
- 必須能離線使用，不可新增執行時依賴的外部服務或追蹤碼。

## 不可破壞的機制
- 自動更新：`src/utils/appUpdate.ts`、`useAutoReloadOnUpdate`
- 出錯自動恢復：`ViewErrorBoundary`、`src/utils/crashRecovery.ts`
- localStorage／IndexedDB 的既有鍵名與格式：平板上已有診所匯入的媒體與設定，改動須相容舊資料。

## 完成前必做
```bash
npm run lint
npm test
npm run build
npm run test:e2e   # 測試的是 dist/，務必先 build
```
- 測試失敗時修正程式，不可刪除、略過或放寬測試來過關。
- 新增功能或修 bug 時，在 `tests/`（邏輯）或 `e2e/`（畫面）補上對應測試。
- 只用 npm 管理套件，並一起提交 `package-lock.json`。
- 在分支上開發，檢查通過後再合併到 `main`。
