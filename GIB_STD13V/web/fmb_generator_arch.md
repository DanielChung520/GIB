# FMB → React 遷移產生器架構

## 目標
從 `fmb_struct_extractor.py` 產出的 JSON 規格，**一步到位**產生完整 React TSX 頁面。

## 輸入

```
fmb_extracted/*.json
```

每個 JSON 包含：
- `form_name`: 表單代號（如 `11001SGIB_CUS`）
- `blocks`: 主 Block 名稱列表
- `items`: Block → Item 名稱對照
- `tables`: 使用的資料表
- `sql_selects`: 所有 SQL（含欄位資訊）
- `block_relations`: Block 關聯（可推 Master/Detail）
- `estimated_complexity`: 複雜度評級

## 輸出

每個 JSON 產出一個完整 React 頁面：

```
src/pages/XxxPage.tsx
```

### 頁面已包含（一步到位）

```
export function XxxPage() {
  // 1. interface 定義（從 SQL SELECT 提取欄位名）
  // 2. genMockData() — 30 筆模擬資料
  // 3. 固定 12 筆分頁（pageSize = 12）
  // 4. useSort 排序（所有欄位可點擊）
  // 5. SortableTh 排序 th
  // 6. 搜尋過濾（搜尋全部字串欄位）
  // 7. SVG 編輯/刪除按鈕
  // 8. Modal CRUD 表單（2 欄 grid）
  // 9. 分頁器（◀ ▶）
  // 10. 標準 dark theme className
}
```

## 實作策略

### 欄位提取

JSON 的 `items` 只記錄名稱，**沒有型態**。需要從 SQL SELECT 推斷：

1. 找主 Block 對應的 `sql_selects`（比對 table name）
2. 解析 SELECT 子句提取欄位名
3. 自動判斷型態：`DATE`→string, `QTY/AMT`→number, 其他→string
4. 排除系統欄位（`Q_ID`, `Q_TYPE`, `STD_Q*` 等）

### 欄位標題產生

Oracle 欄位名（`CUST_NAME`）→ 中文標題查表：

```python
LABEL_MAP = {
  "CUST_NO": "客戶代號",
  "CUST_NAME": "客戶名稱",
  "PRT_NO": "料號",
  "PRT_DESC": "品名",
  ...
}
```

未對應到的欄位自動斷詞轉換（`CUST_NAME` → `Cust Name` → 客戶名稱）。

### Master/Detail 偵測

從 `block_relations` 判斷。若有 `DETAIL` 或 `CURDTL` 關聯 → Master/Detail 佈局。

### 分頁

固定 `const pageSize = 12`，不做動態計算。

### 排序

```tsx
const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, firstField);
```

所有 `<th>` 改用 `<SortableTh>`。

### CRUD Modal

全部欄位放 2 欄 grid 表單，type=text 或 number（數字欄位）。

## 執行方式

```bash
python3 fmb_to_react.py           # 一次產生所有頁面
python3 fmb_to_react.py 11001S    # 只產生特定公司碼
```

## 輸出品質

- `npx tsc --noEmit` 零錯誤
- 所有頁面遵循統一模式
- 直接開瀏覽器即可看到完整資料
