# expressApi

根目錄是原本的 Express + MongoDB 留言板 API，`projects/` 裡是各自獨立、可單獨執行的專案。

| 專案 | 說明 | 技術 |
| --- | --- | --- |
| [`projects/board`](projects/board) | 留言板：註冊登入、發文、留言 | Spring Boot、React、H2 |
| [`projects/shop`](projects/shop) | 購物車：商品、庫存、下單（不含金流） | Spring Boot、React、H2 |
| [`projects/expense-tracker`](projects/expense-tracker) | 記帳本：每月收支、分類統計、匯出 CSV | React |
| [`projects/travel-compare`](projects/travel-compare) | 旅行比價：虛構範例資料，可加入自己查到的報價 | React |
| [`projects/todo`](projects/todo) | 待辦清單：期限、優先順序、搜尋 | React |

## 執行

需要 Node.js 22 以上；Spring Boot 專案另需 Java 17 以上，不必安裝 Maven 或資料庫。

### React 專案（記帳本、旅行比價、待辦清單）

```bash
cd projects/expense-tracker   # 或 travel-compare、todo
npm install
npm run dev
```

開啟終端機顯示的網址。資料存在瀏覽器的 localStorage。測試：`npm test`。

### Spring Boot + React 專案（留言板、購物車）

開兩個終端機，先啟動後端：

```bash
cd projects/board/backend     # 或 shop/backend
./mvnw spring-boot:run        # Windows：mvnw.cmd spring-boot:run
```

再啟動前端：

```bash
cd projects/board/frontend    # 或 shop/frontend
npm install
npm run dev
```

| 專案 | 前端 | 後端 |
| --- | --- | --- |
| 留言板 | http://localhost:5173 | http://localhost:8080 |
| 購物車 | http://localhost:5174 | http://localhost:8081 |

資料存在 `backend/data/`，刪除該資料夾即可重置。測試：在 `backend` 執行 `./mvnw test`。

留言板的登入金鑰預設每次啟動隨機產生，重啟後需重新登入。要固定的話，設定環境變數 `APP_JWT_SECRET`（至少 32 bytes）。

## 部署

- **記帳本、旅行比價、待辦清單**：推送到 `master` 時由 GitHub Actions 部署到 GitHub Pages。需先在 repo 的 Settings → Pages，把 Source 設為「GitHub Actions」。
- **留言板、購物車**：在 [Render](https://dashboard.render.com) 選 New → Blueprint 並連結此 repo，會依 `render.yaml` 建立兩個服務。免費方案閒置 15 分鐘會休眠，且休眠或重啟後 H2 資料會清空。
