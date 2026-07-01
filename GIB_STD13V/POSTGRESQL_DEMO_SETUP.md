# PostgreSQL Demo 環境搭建步驟記錄

> 日期：2026-06-29
> 目標：將 GIB_STD13V 保稅系統從 Oracle Forms 遷移至 PostgreSQL + React TS Demo

---

## 一、自動轉換 Oracle Schema → PostgreSQL DDL

### 1.1 建立轉換腳本

檔案：`GIB_STD13V/scripts/schema_to_pg.py`

功能：
- 讀取 `web/schema.json`（175 張表 Oracle 結構）
- 自動轉換類型對照：
  - `VARCHAR2(100 BYTE)` → `VARCHAR(100)`
  - `NUMBER` / `NUMBER(10,2)` → `NUMERIC` / `NUMERIC(10,2)`
  - `DATE` → `TIMESTAMP`
  - `CLOB` → `TEXT`
  - `BLOB` → `BYTEA`
- 產出 `CREATE TABLE` + `COMMENT ON`（表與欄位註解）
- 自動推測 `ID` 欄位為 PRIMARY KEY

### 1.2 執行轉換

```bash
cd /home/daniel/github/bnd
python3 GIB_STD13V/scripts/schema_to_pg.py
```

產出：`GIB_STD13V/scripts/init_postgres.sql`（183 行 SQL，175 張表 DDL）

---

## 二、產生 Demo 測試資料

### 2.1 選定 6 張核心表

| 表名 | 用途 | 對應前端頁面 |
|:---|:---|:---|
| `SC_USERS` | 登入驗證 | LoginPage |
| `SC_FUNS` | 功能選單 | DashboardPage / Menu |
| `SC_USER_FUNS` | 使用者權限 | PermissionService |
| `BND_DIS_PERIOD` | 期別檔 | PeriodSettingPage |
| `BND_DEPOSIT` | 保證金餘額 | DepositReportPage |
| `BND_DEPOSIT_APP` | 保證金申請 | DepositAppPage |

### 2.2 建立 Seed SQL

檔案：`GIB_STD13V/scripts/seed_demo.sql`

內容：
- **SC_USERS**：5 位使用者（admin / manager1 / user01 / user02 / audit）
- **SC_FUNS**：11 項功能（登入、主選單、期間存款、基礎資料管理、交易維護、BOM）
- **SC_USER_FUNS**：各使用者對各功能的 I/U/D/Q 權限
- **BND_DIS_PERIOD**：2024-2025 共 14 個期別
- **BND_DEPOSIT**：5 筆保證金餘額
- **BND_DEPOSIT_APP**：12 筆申請單（含核準/待審狀態）

---

## 三、API 後端改寫（Express → PostgreSQL 真實連線）

### 3.1 安裝 PostgreSQL 驅動

```bash
cd GIB_STD13V/api
npm install pg
npm install --save-dev @types/pg
```

### 3.2 新增 PgSchemaProvider

檔案：`GIB_STD13V/api/src/providers/pg-schema.ts`

功能：
- 使用 `pg.Pool` 連線 PostgreSQL
- 環境變數：PGHOST / PGPORT / PGDATABASE / PGUSER / PGPASSWORD
- 實作 `SchemaProvider` 介面：
  - `getTable(name)` — 從 `information_schema.columns` 讀取欄位定義
  - `getTables()` — 列出 public schema 所有表
  - `query<T>(sql, params)` — 執行參數化查詢（防 SQL Injection）

### 3.3 改寫 AuthService（真實登入驗證）

檔案：`GIB_STD13V/api/src/services/auth-service.ts`

改動：
```typescript
// 離線模式（舊）：
return { token: `mock-token-${req.userId}`, user: { userId: req.userId, userName: req.userId, role: "MANAGER" }}

// PostgreSQL 真實模式（新）：
const rows = await this.schema.query(
  `SELECT "USERID", "USERNAME", "ROLE" FROM "SC_USERS" WHERE "USERID" = $1 AND "PASSWORD" = $2`,
  [req.userId, req.password]
);
if (rows.length === 0) throw new Error("帳號或密碼錯誤");
```

### 3.4 改寫 FormService（真實 CRUD）

檔案：`GIB_STD13V/api/src/services/form-service.ts`

改動：
```typescript
// 舊：全部回傳空陣列 / null
async list(tableName) { return []; }

// 新：真正執行 SQL
async list(tableName) {
  return this.schema.query(`SELECT * FROM "${tableName.toUpperCase()}"`);
}
async getByKey(tableName, keyColumn, keyValue) {
  return this.schema.query(`SELECT * FROM "${tableName}" WHERE "${keyColumn}" = $1`, [keyValue]);
}
async create(tableName, data) {
  // INSERT INTO ... 參數化查詢
}
async update(tableName, keyColumn, keyValue, data) {
  // UPDATE ... WHERE 參數化查詢
}
async delete(tableName, keyColumn, keyValue) {
  // DELETE FROM ... WHERE 參數化查詢
}
```

### 3.5 改寫 PermissionService（真實權限查詢）

檔案：`GIB_STD13V/api/src/services/permission-service.ts`

改動：
```typescript
// 新：JOIN SC_FUNS + SC_USER_FUNS 查真實權限
const rows = await this.schema.query(
  `SELECT f."FUN_NAME", uf."PRIV_I", uf."PRIV_U", uf."PRIV_D", uf."PRIV_Q"
   FROM "SC_FUNS" f JOIN "SC_USER_FUNS" uf ON f."FUNID" = uf."FUNID"
   WHERE uf."USERID" = $1`,
  [userId]
);
```

### 3.6 修改入口 index.ts

檔案：`GIB_STD13V/api/src/index.ts`

改動：
```typescript
// 舊：
import { FileSchemaProvider } from "./providers/file-schema";
const schema = new FileSchemaProvider();

// 新：
import { PgSchemaProvider } from "./providers/pg-schema.js";
const schema = new PgSchemaProvider();
```

### 3.7 TypeScript 編證驗證

```bash
cd GIB_STD13V/api
npx tsc --noEmit
# 結果：0 errors ✅
```

---

## 四、Docker Compose 一鍵啟動

### 4.1 建立 docker-compose.yml

檔案：`GIB_STD13V/docker-compose.yml`

服務架構：
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  PostgreSQL │──→│    API      │──→│    Web      │
│   :5432     │    │   :7778     │    │   :5173     │
│  (gibsys)   │    │  (Express)  │    │  (Nginx)    │
└─────────────┘    └─────────────┘    └─────────────┘
```

PostgreSQL 初始化：
- `/docker-entrypoint-initdb.d/01_init.sql` — 自動建 175 張表
- `/docker-entrypoint-initdb.d/02_seed.sql` — 自動插入 Demo 資料

### 4.2 API Dockerfile

檔案：`GIB_STD13V/api/Dockerfile`

- 多階段建構：Node 20 alpine → 編譯 TypeScript → 最小 runtime image
- 暴露端口：7778

### 4.3 Web Dockerfile

檔案：`GIB_STD13V/web/Dockerfile`

- 多階段建構：Node 20 alpine → Vite build → Nginx alpine 靜態伺服
- 暴露端口：80
- 搭配 `nginx.conf` 做反向代理 `/api → http://api:7778/api`

---

## 五、啟動方式（兩種模式）

### 模式 A：單機全包（開發 / 測試 / 快速 Demo）

所有服務（PostgreSQL + API + Web）在同一個專案裡啟動，互相獨立，不與其他專案共用。

```bash
cd /home/daniel/github/bnd/GIB_STD13V

# 複製環境變數（專案名 = gib13v，database = gibsys_13v）
cp .env.example .env

# 啟動
docker compose up --build
```

等待約 30 秒，開啟 http://localhost:5173

> **適合**：單一專案開發、給客戶 demo、不需與其他專案共存。

---

### 模式 B：跨專案共享 PostgreSQL（生產 / 多專案架構）

將 PostgreSQL 提升為「跨專案基礎服務」，類似 ArangoDB 的單實例多 Database 模式。

**每個專案一個獨立 database（類似 Oracle SID），完全隔離。**

```
┌─────────────────────────────────────────┐
│           共享 PostgreSQL 實例            │
│  ┌─────────────┐ ┌─────────────┐       │
│  │ database:   │ │ database:   │  ...   │
│  │ gibsys_13v  │ │ gibsys_14v  │        │
│  │ （GIB13V）  │ │ （GIB14V）  │        │
│  └─────────────┘ └─────────────┘       │
└─────────────────────────────────────────┘
          │                    │
    ┌─────┘              ┌─────┘
┌───▼────┐            ┌───▼────┐
│ API+Web│            │ API+Web│
│ :7778  │            │ :7779  │
│（專案A）│            │（專案B）│
└────────┘            └────────┘
```

#### 步驟 1：啟動共享 PostgreSQL（只需做一次）

```bash
cd /home/daniel/github/bnd/GIB_STD13V
docker compose -f docker-compose.infra.yml up -d
```

這會啟動一個獨立的 PostgreSQL 容器，並預先創建 `gibsys_13v`、`gibsys_14v`、`gibsys_new` 三個 database。

#### 步驟 2：專案 A（GIB_STD13V）連接共享 PostgreSQL

```bash
cd /home/daniel/github/bnd/GIB_STD13V

# 修改 .env 指向共享 PostgreSQL
cat > .env << 'EOF'
COMPOSE_PROJECT_NAME=gib13v
PGDATABASE=gibsys_13v
PGHOST=shared-postgres
PGPORT=5432
PGUSER=gibuser
PGPASSWORD=gibpass
API_PORT=7778
WEB_PORT=5173
EOF

# 啟動（只啟動 API + Web，自動在 gibsys_13v 裡建表 + seed）
docker compose -f docker-compose.app.yml up --build
```

#### 步驟 3：專案 B（例如 GIB_STD14V 或新案子）

```bash
cd /home/daniel/github/bnd/GIB_STD14V   # 或其他新專案目錄

# 同樣結構，但換 database name
cat > .env << 'EOF'
COMPOSE_PROJECT_NAME=gib14v
PGDATABASE=gibsys_14v
PGHOST=shared-postgres
PGPORT=5432
PGUSER=gibuser
PGPASSWORD=gibpass
API_PORT=7779
WEB_PORT=5174
EOF

# 啟動（自動在 gibsys_14v 裡建表 + seed，互不影響）
docker compose -f docker-compose.app.yml up --build
```

#### 步驟 4：新增專案時創建新 database（若 init-multidb.sql 裡沒有）

```bash
docker exec -it shared-postgres psql -U gibuser -d postgres -c "CREATE DATABASE gibsys_newproject WITH OWNER = gibuser;"
```

---

### 5.1 驗證健康檢查

```bash
curl http://localhost:7778/api/health
# 預期回傳：{ "status": "ok", "tables": 175, "provider": "PostgreSQL" }
```

### 5.2 驗證登入

```bash
curl -X POST http://localhost:7778/api/shared/auth/login \
  -H "Content-Type: application/json" \
  -d '{"userId":"admin","password":"admin123"}'
# 預期回傳：{ "token": "gib-token-admin-...", "user": { "userId": "admin", "userName": "系統管理員", "role": "ADMIN" } }
```

### 5.3 驗證表單資料

```bash
curl http://localhost:7778/api/gib/BND_DEPOSIT_APP
# 預期回傳：12 筆申請單 JSON 陣列
```

### 5.4 開啟前端頁面

瀏覽器開啟 http://localhost:5173
- 登入頁：輸入 admin / admin123 → 成功跳轉 Dashboard
- Dashboard：看到動態選單（依 SC_FUNS + SC_USER_FUNS 權限）
- 存款申請頁：顯示 12 筆真實 Demo 資料，可排序、搜尋、分頁

---

## 六、核心檔案清單

| 檔案 | 用途 |
|:---|:---|
| `.env.example` | 環境變數模板（專案名、database 名、連線設定） |
| `docker-compose.yml` | 模式 A：單機全包（postgres + api + web） |
| `docker-compose.infra.yml` | 模式 B：共享 PostgreSQL 基礎設施 |
| `docker-compose.app.yml` | 模式 B：僅啟動 API + Web（連接外部 PG） |
| `scripts/schema_to_pg.py` | Oracle → PostgreSQL DDL 自動轉換器 |
| `scripts/init_postgres.sql` | 175 張表建表 SQL（自動產出） |
| `scripts/seed_demo.sql` | 6 張核心表 Demo 資料 |
| `scripts/init-multidb.sql` | 共享 PostgreSQL 初始化（預創 database） |
| `api/src/providers/pg-schema.ts` | PostgreSQL 連線與 Schema 讀取 |
| `api/src/services/auth-service.ts` | 真實登入驗證（查 SC_USERS） |
| `api/src/services/form-service.ts` | 真實 CRUD（SELECT/INSERT/UPDATE/DELETE） |
| `api/src/services/permission-service.ts` | 真實權限查詢（JOIN SC_FUNS + SC_USER_FUNS） |
| `api/src/index.ts` | API 入口（改用 PgSchemaProvider） |
| `api/Dockerfile` | API 容器化 |
| `web/Dockerfile` | Web 前端容器化 |
| `web/nginx.conf` | Nginx 反向代理設定 |
| `TRIGGER_MIGRATION_GUIDE.md` | Oracle Trigger → React/TS/PostgreSQL 完整映射表 |
| `scripts/trigger_to_ts.py` | 半自動 Trigger 轉譯腳本 |
| `web/src/services/triggers/07001SDIS_DPA.ts` | 前端 Trigger hooks 骨架（示例） |
| `api/src/triggers/07001SDIS_DPA.sql` | PostgreSQL BEFORE/AFTER Trigger 骨架（示例） |
| `api/src/triggers/README.md` | Trigger 目錄使用說明 |

---

## 六之一、Trigger 轉譯（已開始）

### 轉譯框架

已建立三層轉譯體系：

| 層級 | 位置 | 對應 Oracle Trigger |
|:---|:---|:---|
| **前端 React** | `web/src/services/triggers/*.ts` | PRE-FORM, POST-QUERY, WHEN-BUTTON, KEY-EXIT |
| **後端 API** | `api/src/services/*-service.ts` | PRE-INSERT, PRE-UPDATE, PRE-DELETE |
| **PostgreSQL** | `api/src/triggers/*.sql` | BEFORE INSERT/UPDATE/DELETE, AFTER INSERT/UPDATE/DELETE |

### 已產出示例（07001SDIS_DPA）

```bash
# 產生骨架
python3 scripts/trigger_to_ts.py 07001SDIS_DPA

# 產出檔案：
#   trigger_tasks/07001SDIS_DPA_tasks.json   ← 17 個 Trigger 任務卡
#   web/src/services/triggers/07001SDIS_DPA.ts   ← React hooks
#   api/src/triggers/07001SDIS_DPA.sql         ← PostgreSQL DDL
```

### 使用方式

1. **人工補充 PL/SQL**：開啟 D2K Designer，把 Trigger 代碼貼到任務卡
2. **review 前端骨架**：確認 `validateField`、`handleDelete`、`formatQueryResult` 邏輯
3. **執行 PostgreSQL DDL**：
   ```bash
   docker exec -it gib-postgres psql -U gibuser -d gibsys_13v -f /app/api/src/triggers/07001SDIS_DPA.sql
   ```
4. **整合到頁面**：在 `DepositAppPage.tsx` 引入 `use07001SDIS_DPA_Triggers()`

### 轉譯優先順序

| 優先級 | Trigger | 原因 |
|:---|:---|:---|
| P0 | `WHEN-VALIDATE-ITEM` | 資料正確性守門員 |
| P0 | `PRE-INSERT` / `PRE-UPDATE` | 業務規則核心 |
| P1 | `PRE-FORM` | 使用者第一印象 |
| P1 | `POST-QUERY` | 資料格式化 |
| P2 | `WHEN-BUTTON-PRESSED` | 功能按鈕 |
| P3 | `AFTER INSERT/UPDATE/DELETE` | 審計日誌 |

---

## 七、下一步（可選擴充）

| 項目 | 說明 |
|:---|:---|
| **更多表單資料** | 擴充 seed_demo.sql 到其他業務表（BND_DEVICE, BND_TXN 等） |
| **PL/SQL Trigger 轉譯** | 把 Oracle Forms 的 Trigger 邏輯寫成 PostgreSQL Function 或 TypeScript Service |
| **報表遷移** | 90 個 .rdf → PostgreSQL 查詢 + HTML/CSS 瀏覽器列印 |
| **效能測試** | 用真實客戶資料量（數萬筆）測試 PostgreSQL 查詢效能 |
| **備份策略** | `pg_dump` 定期備份 + 還原腳本 |
| **多專案部署** | 用 CI/CD 自動部署新專案到共享 PostgreSQL |

---

*記錄完成時間：2026-06-29*  
*總耗時：約 2 小時*  
*產出：可 demo 的完整 PostgreSQL + React TS 環境（支持單機 / 多專案共享兩種模式）*
