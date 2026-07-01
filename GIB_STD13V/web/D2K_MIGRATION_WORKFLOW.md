# D2K (Oracle Forms) → React 標準自動化遷移流程

## 流程總覽

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────────┐
│  輸入層      │    │  解析層       │    │  產生層       │    │  輸出層        │
│             │    │              │    │              │    │               │
│ .fmb 二進位  │──→│ fmb_struct_  │──→│ fmb_to_      │──→│ src/pages/    │
│             │    │ extractor.py │   │ react.py     │    │ XxxPage.tsx   │
│ DB Schema   │──→│ parse_schema │   │              │    │ schema.json   │
│ HTML        │    │ .py          │   │              │    │               │
│             │    │              │   │              │    │               │
│ (未來)       │    │              │   │              │    │               │
│ Oracle 連線  │──→│ SchemaProvider│  │              │    │               │
└─────────────┘    └──────────────┘    └──────────────┘    └───────────────┘
```

## 步驟說明

### Step 1 — 提取 fmb 結構（已完成）

```bash
python3 fmb_struct_extractor.py "01【保稅程式】/Bond_ap_P16/" fmb_extracted/
```

產出：103 個 JSON，每個包含 blocks, items, sql_selects, triggers, procedures, functions

### Step 2 — 解析 DB Schema（本週完成）

```bash
# 離線模式：從 HTML Schema 文件解析（已有）
python3 web/scripts/parse_schema.py

# 上線模式：直接連 Oracle（未來）
python3 web/scripts/parse_schema.py --db oracle://user:pass@host:1521/service
```

產出：`schema.json`（175 張表的欄位定義 + 中文註解）

### Step 3 — 產生 React 頁面

```bash
python3 web/scripts/fmb_to_react.py                    # 全部產生
python3 web/scripts/fmb_to_react.py --form 10001SGIB    # 單一表單
```

輸入：`fmb_extracted/*.json` + `schema.json`
產出：`src/pages/XxxPage.tsx`（完整頁面）

### Step 4 — 驗證

```bash
cd web && npm run build
npx tsc -p tsconfig.app.json --noEmit
```

## 換 DB 連線（未來）

當需要從離線模式切換到客戶的 Oracle 時：

| 模式 | 指令 | 資料來源 |
|---|---|---|
| 離線（預設） | `fmb_to_react.py` | schema.json（從 HTML 解析） |
| 上線 | `fmb_to_react.py --db oracle://...` | 直接連 ALL_TAB_COLUMNS |

抽換不需要改程式碼，只差在 `SchemaProvider` 實作。

## 已建立的標準（每頁產出必須符合）

| 項目 | 標準 |
|---|---|
| 每頁筆數 | 固定 12 筆 |
| 表格排序 | 所有欄位可點擊 ▲▼ |
| 操作按鈕 | SVG 圖示（編輯橘、刪除紅） |
| Modal | 80vw × 80vh |
| 分頁器 | ◀ 頁碼 ▶，顯示共 X 筆 |
| 搜尋 | 輸入框過濾全部字串欄位 |
| 主題 | Dark theme, 純 CSS, 繁體中文 |

## 計價模組（可獨立選做）

| 模組 | 內容 | 前置需求 |
|---|---|---|
| A: 畫面轉換 | 55 頁 React TSX | JSON + Schema |
| B: API 層 | REST CRUD endpoints | A 完成 |
| C: 商業邏輯 | Store Procedure → Service | B 完成 |
| D: 欄位驗證 | Trigger → Zod | A 完成 |
| E: 報表 | 90 個 .rdf → HTML/PDF | A 完成 |

## 依賴工具

- Python 3.8+
- Node.js 20+
- `strings` 命令（Linux/macOS 內建）
