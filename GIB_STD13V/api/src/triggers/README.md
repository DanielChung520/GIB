# PostgreSQL Triggers 目錄

此目錄存放從 Oracle Forms Trigger 自動轉譯的 PostgreSQL 骨架。

## 使用方式

### 1. 產生骨架（半自動）

```bash
cd /home/daniel/github/bnd/GIB_STD13V
python3 scripts/trigger_to_ts.py <form_name>
```

範例：
```bash
python3 scripts/trigger_to_ts.py 07001SDIS_DPA
```

產出：
- `trigger_tasks/<form_name>_tasks.json` — 轉譯任務卡（標記待人工補全）
- `web/src/services/triggers/<form_name>.ts` — 前端 React hooks
- `api/src/triggers/<form_name>.sql` — 後端 PostgreSQL DDL

### 2. 人工補充 PL/SQL（必要步驟）

從 D2K Designer 開啟原始 `.fmb`，複製 Trigger 的 PL/SQL 代碼，貼到任務卡：

```bash
# 編輯任務卡，填入 oracle_code 欄位
vim trigger_tasks/07001SDIS_DPA_tasks.json
```

### 3. 執行 PostgreSQL DDL

```bash
# 方式 A：直接 psql 執行
psql -h localhost -U gibuser -d gibsys_13v -f api/src/triggers/07001SDIS_DPA.sql

# 方式 B：Docker 內執行
docker exec -it gib-postgres psql -U gibuser -d gibsys_13v -f /app/api/src/triggers/07001SDIS_DPA.sql
```

### 4. 整合前端 Trigger hooks

在 React 頁面中引入產生的 hooks：

```tsx
// src/pages/DepositAppPage.tsx
import { use07001SDIS_DPA_Triggers } from "../services/triggers/07001SDIS_DPA";

export function DepositAppPage() {
  const { validateField, handleDelete, resetForm, formatQueryResult } =
    use07001SDIS_DPA_Triggers();

  // 使用 validateField 做 Zod 前置驗證
  // 使用 handleDelete 做刪除按鈕 onClick
  // ...
}
```

---

## 已轉譯表單清單

| 表單 | 狀態 | 任務卡 | 前端 TS | 後端 SQL |
|:---|:---|:---|:---|:---|
| 07001SDIS_DPA | 🟡 骨架產出 | ✅ | ✅ | ✅ |

> 圖例：🟡 骨架產出 → 🔵 PL/SQL 補充 → 🟢 實作完成

---

## 注意事項

1. **骨架非最終成品**：產出的 `.ts` 和 `.sql` 是模板，內含 `TODO` 標記，必須人工 review
2. **欄位名稱需對齊**：確保 PostgreSQL 欄位名稱與 `schema.json` 一致（大小寫敏感）
3. **多表單衝突**：不同表單可能觸及同一張表，PostgreSQL Trigger 只能有一個 `BEFORE INSERT` Function。需合併為單一 Function，或在 Function 內用 `IF TG_TABLE_NAME = 'XXX'` 分支
4. **測試順序**：建議先 `BEFORE INSERT` → 再 `AFTER INSERT`（審計），分開驗證
