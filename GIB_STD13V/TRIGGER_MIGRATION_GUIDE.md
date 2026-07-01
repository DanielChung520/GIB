# Oracle Forms PL/SQL Trigger → React/TypeScript/PostgreSQL 轉譯指南

> **現實前提**：從二進位 `.fmb` 只能提取 **Trigger 名稱**，無法自動提取 PL/SQL 代碼體。
> 本指南提供「名稱 → 業務邏輯推導 → 分層實作」的半自動轉譯框架。

---

## 一、Trigger 分層轉譯策略

Oracle Forms 的 Trigger 橫跨 **UI 層、業務邏輯層、資料層**，轉譯時必須決定「這段邏輯該放在哪一層」：

| Oracle 層 | React/前端 | API/後端 | PostgreSQL/資料庫 |
|:---|:---|:---|:---|
| 畫面事件（按鍵、點擊） | `onClick`、`onChange`、`useEffect` | — | — |
| 欄位驗證（格式、必填） | Zod / React Hook Form validation | — | `CHECK`、`NOT NULL` |
| 欄位連動（選 A 帶出 B） | `useEffect` + state | — | — |
| 業務規則檢查（餘額、期別） | — | Service 層驗證 | `BEFORE INSERT/UPDATE` Trigger |
| 審計/日誌（誰改了什麼） | — | Middleware | `AFTER INSERT/UPDATE` Trigger |
| 複雜計算（彙總、結算） | — | Python Service | PostgreSQL Function / Procedure |
| 資料完整性（FK、級聯刪除） | — | — | `FOREIGN KEY`、`ON DELETE CASCADE` |

**原則**：
- 能放資料庫的，放資料庫（最可靠、最一致）
- 需要使用者即時反饋的，放前端（體驗最好）
- 涉及跨表業務規則的，放後端（中間層最靈活）

---

## 二、完整 Trigger 類型映射表

### 2.1 表單層級（Form-Level）

| Oracle Trigger | 觸發時機 | React 對應 | API/後端 | PostgreSQL |
|:---|:---|:---|:---|:---|
| `PRE-FORM` | 表單載入前 | `useEffect([], init)` | — | — |
| `POST-FORM` | 表單關閉前 | `useEffect(() => cleanup, [])` | — | — |
| `WHEN-NEW-FORM-INSTANCE` | 新表單實例 | 頁面組件 `mount` | — | — |
| `ON-ERROR` | 錯誤發生 | `try/catch` + Toast 通知 | 錯誤攔截 Middleware | — |
| `ON-MESSAGE` | 訊息發生 | Toast / Modal | — | `RAISE NOTICE` |
| `KEY-EXIT` | 按 Exit 鍵 | `beforeunload` / 路由守衛 | — | — |
| `KEY-CLRFRM` | 清除表單 | `form.reset()` | — | — |

### 2.2 Block 層級（Block-Level）

| Oracle Trigger | 觸發時機 | React 對應 | API/後端 | PostgreSQL |
|:---|:---|:---|:---|:---|
| `PRE-BLOCK` | 進入 Block | `useEffect`（路由切換） | — | — |
| `POST-BLOCK` | 離開 Block | `useEffect cleanup` | — | — |
| `WHEN-NEW-BLOCK-INSTANCE` | 新 Block | 子組件 `mount` | — | — |
| `PRE-QUERY` | 查詢前 | 設置 query params / filter | 動態 SQL 組裝 | — |
| `POST-QUERY` | 查詢後 | `useEffect` 資料格式化 | 資料轉換 Middleware | — |
| `ON-LOCK` | 鎖定記錄 | — | 樂觀鎖 version 欄位 | `SELECT FOR UPDATE` |

### 2.3 記錄層級（Record-Level）

| Oracle Trigger | 觸發時機 | React 對應 | API/後端 | PostgreSQL |
|:---|:---|:---|:---|:---|
| `PRE-RECORD` | 進入記錄 | — | — | `BEFORE INSERT/UPDATE` |
| `POST-RECORD` | 離開記錄 | `useEffect(dataChange)` | — | `AFTER INSERT/UPDATE` |
| `WHEN-NEW-RECORD-INSTANCE` | 新增記錄 | Modal 開啟 / 表單重置 | — | — |
| `PRE-INSERT` | 插入前 | 提交前驗證 | `Service.validate()` | `BEFORE INSERT` |
| `POST-INSERT` | 插入後 | 成功 Toast | — | `AFTER INSERT` |
| `PRE-UPDATE` | 更新前 | 提交前驗證 | `Service.validate()` | `BEFORE UPDATE` |
| `POST-UPDATE` | 更新後 | 成功 Toast + 刷新 | — | `AFTER UPDATE` |
| `PRE-DELETE` | 刪除前 | 確認 Dialog | `Service.checkConstraints()` | `BEFORE DELETE` |
| `POST-DELETE` | 刪除後 | 成功 Toast + 刷新 | — | `AFTER DELETE` |
| `KEY-DELREC` | 刪除快捷鍵 | 刪除按鈕 `onClick` | — | — |
| `KEY-ENTQRY` | 進入查詢 | 切換查詢模式 | — | — |
| `KEY-EXEQRY` | 執行查詢 | `onSearch` / `refetch` | — | — |

### 2.4 Item 層級（Item-Level）

| Oracle Trigger | 觸發時機 | React 對應 | API/後端 | PostgreSQL |
|:---|:---|:---|:---|:---|
| `WHEN-VALIDATE-ITEM` | 欄位驗證 | Form validation (Zod / Yup) | — | `CHECK` constraint |
| `WHEN-MOUSE-CLICK` | 滑鼠點擊 | `onClick` | — | — |
| `WHEN-MOUSE-DOUBLECLICK` | 雙擊 | `onDoubleClick` | — | — |
| `WHEN-BUTTON-PRESSED` | 按鈕按下 | `onClick` handler | — | — |
| `WHEN-CHECKBOX-CHANGED` | 核取方塊變更 | `onChange` + state | — | — |
| `WHEN-RADIO-CHANGED` | Radio 變更 | `onChange` + state | — | — |
| `WHEN-LIST-CHANGED` | List 變更 | `onChange` + state | — | — |
| `WHEN-TAB-PAGE-CHANGED` | Tab 切換 | `onChange` + state | — | — |
| `WHEN-TIMER-EXPIRED` | 計時器到期 | `setInterval` / `setTimeout` | Cron job / 排程 | `pg_cron` |
| `ON-POPUP-DETAILS` | LOV 彈出 | 自製 LOV Modal / Select | — | — |

---

## 三、07001SDIS_DPA（定期存款申請）Trigger 分析

從 `fmb_extracted/07001SDIS_DPA.json` 提取的 Trigger 清單：

```json
[
  "KEY-CLRFRM",      // 清除表單
  "KEY-DELREC",      // 刪除記錄快捷鍵
  "KEY-ENTQRY",      // 進入查詢模式
  "KEY-EXEQRY",      // 執行查詢
  "KEY-EXIT",        // 離開表單
  "ON-ERROR",        // 錯誤處理
  "ON-MESSAGE",      // 訊息處理
  "POST-QUERY",      // 查詢後處理
  "PRE-FORM",        // 表單初始化
  "PRE-QUERY",       // 查詢前設定條件
  "WHEN-BUTTON",     // 按鈕點擊
  "WHEN-CHECKBOX",   // 核取方塊變更
  "WHEN-MOUSE",      // 滑鼠事件
  "WHEN-NEW",        // 新記錄/新區塊
  "WHEN-TAB",        // Tab 切換
  "WHEN-VALIDATE",   // 欄位驗證
  "WHEN-WINDOW"      // 視窗事件
]
```

### 3.1 推導業務邏輯（依 SQL + Trigger 名稱）

| Trigger | 推導業務邏輯 | 轉譯目標層 |
|:---|:---|:---|
| `PRE-FORM` | 載入期別列表、設定預設日期、檢查權限 | React `useEffect` + API |
| `PRE-QUERY` | 設定查詢條件（依期別範圍、生效標記） | React state + API query params |
| `POST-QUERY` | 格式化日期（西曆 ↔ 民國）、計算餘額 | React `useEffect` + formatter |
| `WHEN-VALIDATE` | 驗證：期別存在、金額 > 0、文號不重複 | Zod schema + PostgreSQL `CHECK` |
| `WHEN-BUTTON` | 儲存、查詢、列印、匯出 Excel | React `onClick` + API call |
| `WHEN-CHECKBOX` | 標記結案/生效 | React `onChange` + API PATCH |
| `KEY-DELREC` | 刪除前檢查是否已結案 | API `DELETE` 前驗證 |
| `ON-ERROR` | 顯示錯誤訊息（含中文） | React Error Boundary + Toast |

---

## 四、轉譯示例：07001SDIS_DPA

### 4.1 前端 React — `PRE-FORM` + `POST-QUERY`

```tsx
// src/pages/DepositAppPage.tsx (部分)
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

export function DepositAppPage() {
  // ── PRE-FORM: 載入期別列表 ──
  const { data: periods } = useQuery({
    queryKey: ["periods"],
    queryFn: () => apiGet("/gib/BND_DIS_PERIOD"),
  });

  // ── PRE-QUERY: 預設查詢條件 ──
  const [filterPeriod, setFilterPeriod] = useState<number | null>(null);
  const [filterFlag, setFilterFlag] = useState<string>("");

  // ── POST-QUERY: 查詢資料並格式化 ──
  const { data: rows, isLoading } = useQuery({
    queryKey: ["deposit_app", filterPeriod, filterFlag],
    queryFn: () => apiPost("/gib/BND_DEPOSIT_APP/query", {
      period_id: filterPeriod,
      flag: filterFlag,
    }),
  });

  // POST-QUERY 效果：民國年轉換 + 金額格式化
  const formattedRows = rows?.map((r: any) => ({
    ...r,
    docu_date_chi: toRepublicDate(r.docu_date),   // 西曆 → 民國
    app_date_chi: toRepublicDate(r.app_date),
    deposit_amt_fmt: formatCurrency(r.deposit_amt),
  }));

  return (
    <div>
      {/* PRE-FORM: 期別選擇器 */}
      <select value={filterPeriod ?? ""} onChange={(e) => setFilterPeriod(Number(e.target.value))}>
        <option value="">全部期別</option>
        {periods?.map((p: any) => (
          <option key={p.id} value={p.id}>{p.year}年{p.period}期</option>
        ))}
      </select>

      {/* POST-QUERY 結果表格 */}
      <DataTable data={formattedRows} loading={isLoading} />
    </div>
  );
}
```

### 4.2 前端 Zod 驗證 — `WHEN-VALIDATE-ITEM`

```ts
// src/schemas/depositApp.schema.ts
import { z } from "zod";

export const depositAppSchema = z.object({
  docu_no: z.string().min(1, "核準文號不可空白").max(30, "文號過長"),
  docu_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式錯誤"),
  deposit_amt: z.number().positive("核準金額必須大於 0"),
  period_id: z.number().int().positive("請選擇有效期別"),
  flag: z.enum(["Y", "N"]).default("N"),
});

export type DepositAppInput = z.infer<typeof depositAppSchema>;
```

### 4.3 後端 API — `PRE-INSERT` / `PRE-UPDATE` 業務驗證

```ts
// api/src/services/deposit-app-service.ts
import type { PgSchemaProvider } from "../providers/pg-schema.js";

export class DepositAppService {
  constructor(private schema: PgSchemaProvider) {}

  async validateBeforeInsert(data: any): Promise<void> {
    // PRE-INSERT: 檢查期別是否存在且未結案
    const period = await this.schema.query(
      `SELECT "CLOSE_FLAG" FROM "BND_DIS_PERIOD" WHERE "ID" = $1`,
      [data.period_id]
    );
    if (period.length === 0) throw new Error("期別不存在");
    if (period[0].CLOSE_FLAG === "Y") throw new Error("該期別已結案，不可新增");

    // PRE-INSERT: 檢查文號是否重複
    const dup = await this.schema.query(
      `SELECT 1 FROM "BND_DEPOSIT_APP" WHERE "DOCU_NO" = $1`,
      [data.docu_no]
    );
    if (dup.length > 0) throw new Error("核準文號已存在");
  }

  async create(data: any): Promise<void> {
    await this.validateBeforeInsert(data);
    // ... INSERT
  }
}
```

### 4.4 PostgreSQL 資料庫層 — `BEFORE INSERT` Trigger

```sql
-- 最後防線：資料庫層 Trigger（即使前端/後端都繞過，DB 依然保護資料）
CREATE OR REPLACE FUNCTION check_deposit_app_rules()
RETURNS TRIGGER AS $$
BEGIN
  -- 規則 1: 金額必須 > 0
  IF NEW."DEPOSIT_AMT" <= 0 THEN
    RAISE EXCEPTION '核準金額必須大於 0';
  END IF;

  -- 規則 2: 期別必須存在且未結案
  IF NOT EXISTS (
    SELECT 1 FROM "BND_DIS_PERIOD" WHERE "ID" = NEW."PERIOD_ID" AND "CLOSE_FLAG" = 'N'
  ) THEN
    RAISE EXCEPTION '期別不存在或已結案';
  END IF;

  -- 規則 3: 文號不可重複
  IF EXISTS (
    SELECT 1 FROM "BND_DEPOSIT_APP" WHERE "DOCU_NO" = NEW."DOCU_NO" AND TG_OP = 'INSERT'
  ) THEN
    RAISE EXCEPTION '核準文號 % 已存在', NEW."DOCU_NO";
  END IF;

  -- 規則 4: 自動填入建立日期（若未提供）
  IF NEW."APP_DATE" IS NULL THEN
    NEW."APP_DATE" := CURRENT_DATE;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bnd_deposit_app_bi
  BEFORE INSERT ON "BND_DEPOSIT_APP"
  FOR EACH ROW
  EXECUTE FUNCTION check_deposit_app_rules();

CREATE TRIGGER trg_bnd_deposit_app_bu
  BEFORE UPDATE ON "BND_DEPOSIT_APP"
  FOR EACH ROW
  EXECUTE FUNCTION check_deposit_app_rules();
```

### 4.5 PostgreSQL 審計 Trigger — `AFTER INSERT/UPDATE/DELETE`

```sql
-- 記錄誰改了什麼（對應 Oracle Forms 的審計需求）
CREATE TABLE IF NOT EXISTS "AUDIT_LOG" (
  id SERIAL PRIMARY KEY,
  table_name VARCHAR(50),
  operation VARCHAR(10),
  record_key VARCHAR(100),
  old_data JSONB,
  new_data JSONB,
  changed_by VARCHAR(50),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION audit_deposit_app()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, new_data, changed_by)
    VALUES ('BND_DEPOSIT_APP', 'INSERT', NEW."DOCU_NO", to_jsonb(NEW), CURRENT_USER);
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, old_data, new_data, changed_by)
    VALUES ('BND_DEPOSIT_APP', 'UPDATE', NEW."DOCU_NO", to_jsonb(OLD), to_jsonb(NEW), CURRENT_USER);
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, old_data, changed_by)
    VALUES ('BND_DEPOSIT_APP', 'DELETE', OLD."DOCU_NO", to_jsonb(OLD), CURRENT_USER);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bnd_deposit_app_audit
  AFTER INSERT OR UPDATE OR DELETE ON "BND_DEPOSIT_APP"
  FOR EACH ROW
  EXECUTE FUNCTION audit_deposit_app();
```

---

## 五、半自動轉譯腳本使用方式

### 5.1 輸入

腳本讀取 `fmb_extracted/*.json` + 人工補充的 PL/SQL 片段，產出 TypeScript / PostgreSQL 骨架。

```bash
# Step 1: 產生轉譯任務清單（每個 Trigger 一張任務卡）
python3 scripts/trigger_to_ts.py --form 07001SDIS_DPA --stage analyze
# 產出: scripts/trigger_tasks/07001SDIS_DPA_tasks.json

# Step 2: 人工補充 PL/SQL 片段（開啟 D2K Designer，貼上 Trigger 代碼）
# 編輯: scripts/trigger_tasks/07001SDIS_DPA_PRE-FORM.sql

# Step 3: 執行轉譯
python3 scripts/trigger_to_ts.py --form 07001SDIS_DPA --stage generate
# 產出:
#   - web/src/triggers/07001SDIS_DPA.tsx
#   - api/src/triggers/bnd_deposit_app.sql
```

### 5.2 轉譯任務卡格式

```json
{
  "form_name": "07001SDIS_DPA",
  "triggers": [
    {
      "name": "PRE-FORM",
      "type": "form-level",
      "oracle_code": "select id into :bnd_deposit_app.period_id from bnd_dis_period",
      "target_layer": "frontend",
      "status": "pending",
      "generated_ts": "",
      "generated_sql": ""
    },
    {
      "name": "WHEN-VALIDATE-ITEM",
      "type": "item-level",
      "item": "DEPOSIT_AMT",
      "oracle_code": "if :bnd_deposit_app.deposit_amt <= 0 then message('金額必須大於0'); raise form_trigger_failure; end if;",
      "target_layer": "all",  // 前端 + 後端 + DB
      "status": "pending"
    }
  ]
}
```

---

## 六、轉譯優先順序建議

| 優先級 | Trigger 類型 | 原因 | 估計工時/表單 |
|:---|:---|:---|:---|
| P0 | `WHEN-VALIDATE-ITEM` | 影響資料正確性，最關鍵 | 15-20 分鐘 |
| P0 | `PRE-INSERT` / `PRE-UPDATE` | 業務規則守門員 | 20-30 分鐘 |
| P1 | `PRE-FORM` | 使用者第一印象（載入期別、權限） | 10-15 分鐘 |
| P1 | `POST-QUERY` | 資料格式化（民國年、金額） | 10-15 分鐘 |
| P2 | `WHEN-BUTTON-PRESSED` | 功能按鈕（匯出、列印） | 20-40 分鐘 |
| P2 | `ON-ERROR` / `ON-MESSAGE` | 使用者體驗 | 10 分鐘 |
| P3 | `AFTER INSERT/UPDATE/DELETE` | 審計/日誌 | 15-20 分鐘 |
| P3 | 其他（滑鼠、Tab、視窗） | 可延後或省略 | 5-10 分鐘 |

---

## 七、已知限制

| 限制 | 說明 | 緩解策略 |
|:---|:---|:---|
| 無法提取 PL/SQL 代碼體 | 二進位 `.fmb` 只能用 strings 提取名稱 | 開啟 D2K Designer 手動複製代碼到轉譯任務卡 |
| Trigger 順序依賴 | Oracle Forms 有明確的 Trigger 執行順序 | React `useEffect` 順序 + `await` 鏈模擬 |
| `GO_BLOCK` 跨 Block 操作 | Forms 原生支援，React 需手動路由/狀態傳遞 | 用 React Router + Zustand Context 模擬 |
| `POST` / `COMMIT` 內建事務 | Forms 自動管理 | 後端 API 顯式 `BEGIN ... COMMIT/ROLLBACK` |
| 民國年計算 | Oracle 可能用自訂函數 | 封裝為共用 `toRepublicDate()` / `toGregorianDate()` |

---

*文件版本：v1.0*  
*對照表單：07001SDIS_DPA（Wave 2 簡單業務）*  
*適用範圍：103 個 .fmb 全部 Trigger 轉譯*
