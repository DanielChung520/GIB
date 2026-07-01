# AGENTS.md — GIB_STD13V 保稅系統

> 這是 **Oracle Forms 6i/10g 遺留系統**（台灣保稅倉儲管理），不是現代 Web 專案。目前主要工作是評估與 PoC：將 103 個 `.fmb` 表單半自動遷移至 React TS。

---

## 專案結構與目錄用途

```
GIB_STD13V/
├── 01【保稅程式】/Bond_ap_P16/    ← 主程式：103 個 .fmb + .fmx + .rdf 報表
│   ├── DIS/                      保稅期間/存款設定 (Deposit/Period)
│   ├── GIB/                      基礎資料管理 (Bonded operations)
│   ├── IEP/                      進出口作業 (Import/Export)
│   ├── MAC/                      機器設備 (Machine equipment)
│   ├── OUT/                      委外加工 (Outsourcing)
│   ├── RLS/                      銷貨/放行 (Release/Sales)
│   ├── SC/                       系統控制：登入、選單、權限 (SC_LOGIN, SC_SMAIN)
│   ├── Lib/                      PLL 程式庫、MMB 選單、OLB 物件庫
│   └── *.fmb (根目錄)            共用表單：standard, Position, GetCalendar, GIB_ELASTIC
├── fmb_extracted/                ← `fmb_struct_extractor.py` 產出的 103 個 JSON 規格 + 彙總報告
├── fmb_struct_extractor.py       ← 目前核心工具：從二進位 .fmb 提取結構（strings + regex）
├── 遷移可行性評估報告.md          ← PoC 結論與三階段遷移方案
├── 03【介面客製】/                介面客製化檔案（目前多為空）
├── 99【Dump及連線】/DUMP/         Oracle DB dump (.dmp) 與 IMP 日誌
├── docu/                         操作手冊、報表清冊、介面說明文件
├── 技術文件/                      ER Diagrams、GIBSYS Schema HTML、Table Schema PDF
├── 案例分享/                      歷年客製案例與疑難排解（知識庫）
├── 標準版修改歷程/                歷史修改紀錄 Excel
└── 標準版調整/                    依功能分類的調整紀錄（01-非保轉保稅 … 10-結算折合）
```

---

## 開發者須知

### 這是遺留 Oracle Forms，不是現代專案
- `.fmb` 是**二進位檔**，無法用一般文字編輯器修改。必須用 **Oracle Developer Suite (D2K)** 或 **JDAPI** 開啟。
- `.fmx` 是編譯後的執行檔，`.pll` / `.plx` 是程式庫，`.mmb` / `.mmx` 是選單，`.olb` 是物件庫。
- `.rdf` / `.rep` 是 Oracle Reports 報表，遷移難度最高（需完全重設計）。

### 表單命名規則
- 格式：`{公司碼}{模組}{功能}`，例如 `07001SDIS_DPA` = 公司07 / DIS模組 / Deposit Application
- 公司碼範例：`07001S` (07廠), `10001S` (10廠), `11001S` (11廠), `13001S` (13廠)
- 模組：`DIS`, `GIB`, `IEP`, `MAC`, `OUT`, `RLS`, `SC`, `SSC`, `CIEP`, `SGIB`, `SRLS`, `SMAC`

### 目前核心工作：遷移評估與提取
- **唯一可執行的現代工具**：`fmb_struct_extractor.py`
- **執行方式**：`python fmb_struct_extractor.py <fmb_directory> <output_dir>`
- **依賴**：Python 3 + Unix `strings` 命令（Linux/macOS 內建）
- **產出**：每個表單一個 JSON + `_aggregate_report.json` + `_summary.md`
- **已驗證**：103 個生產環境 `.fmb` 全部成功提取

### 提取器能與不能做的事
| 可自動提取 ✅ | 無法提取 ❌ |
|---|---|
| Block / Item 名稱 | 座標、寬高、顏色、字型 |
| SQL (SELECT/INSERT/UPDATE/DELETE) | Canvas / Tab 結構 |
| Trigger / Procedure / Function 名稱 | LOV 的 SQL 定義內容 |
| Block 關聯 (GO_BLOCK) | Radio Group / Checkbox 選項值 |
| 參數與全域變數 | Item 資料型態 |

### 系統 Block（非業務邏輯）
幾乎每個表單都包含以下共享基礎設施，分析複雜度時應排除：
- `SYSTEM`, `GLOBAL`, `PARAMETER`, `TOOLS`
- 標準觸發器：`PRE-FORM`, `ON-ERROR`, `ON-MESSAGE`, `KEY-EXIT`
- 標準程序：`LOGIN_FORM`, `SET_BLOCK_PRIV`, `GET_FUNCTION_VERSION`, `SET_COL_POSITION`

---

## 資料庫相關

- **DB 名稱**：`GIBSYS`（從 Schema 文件與 SQL 推斷）
- **使用者**：`MANAGER`（Schema owner）、`GIBUSER`（應用使用者）
- **編碼**：`ZHT16BIG5`（繁體中文 Big5，案例分享中有字碼修改紀錄）
- **Schema 文件位置**：`技術文件/GIBSYS_Schema/` — HTML 格式的 Table/Package/Procedure/Function/Sequence 文件
- **Dump 檔**：`99【Dump及連線】/DUMP/DATA/STD13V/` 有 `.dmp` 與 `.LOG`

---

## 報表

- 報表數量：約 **90 個 `.rdf`**（Oracle Reports）
- 報表位置：散佈在 `01【保稅程式】/Bond_ap_P16/` 各模組目錄中
- 遷移建議：不轉換 `.rdf`，改以 **HTML + CSS 瀏覽器列印** 或 **openpyxl/WeasyPrint** 重新設計

---

## 給 OpenCode Agent 的提醒

1. **不要嘗試編輯 `.fmb` 二進位檔** — 無法用一般文字編輯器處理，也無法從 diff 中理解變更。
2. **優先讀 `fmb_extracted/*.json`** — 若需理解表單結構，JSON 規格比二進位 `.fmb` 有用得多。
3. **中文檔名與 Big5 編碼** — 部分舊檔案或目錄名稱含中文，處理時注意編碼問題。
4. **參考 `遷移可行性評估報告.md`** — 最新且最完整的技術決策文件，包含三階段遷移方案與工時預估。
5. **若要進行 Phase 2（React TS 產生器）** — 輸入是 `fmb_extracted/*.json`，輸出應是 React TS 骨架，技術棧建議見報告第七章。
6. **案例分享是知識庫** — 遇到特定業務邏輯問題時，可在 `案例分享/` 中搜尋歷史解決方案。
