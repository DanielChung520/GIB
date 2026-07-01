# GIB_STD13V 保稅系統遷移升級流程圖

> 本流程圖涵蓋從 Oracle Forms 6i/10g 遷移至 React TS 的完整升級路徑，
> 基於 `遷移可行性評估報告.md`、`D2K_MIGRATION_WORKFLOW.md`、`fmb_generator_arch.md` 彙整。

---

## 一、三階段遷移模型（高層次總覽）

```mermaid
flowchart TB
    subgraph PHASE1["🟦 Phase 1：自動提取（3-5 天 | 自動化率 100%）"]
        P1_INPUT["103 個 .fmb 二進位檔"]
        P1_TOOL["fmb_struct_extractor.py"]
        P1_OUT1["103 個 JSON 規格檔"]
        P1_OUT2["_aggregate_report.json"]
        P1_OUT3["_summary.md"]

        P1_INPUT --> P1_TOOL
        P1_TOOL --> P1_OUT1
        P1_TOOL --> P1_OUT2
        P1_TOOL --> P1_OUT3
    end

    subgraph PHASE2["🟩 Phase 2：React TS 骨架產生（7-9 天 | 自動化率 70%）"]
        P2_INPUT1["JSON 規格檔"]
        P2_INPUT2["schema.json（DB Schema）"]
        P2_TOOL1["parse_schema.py"]
        P2_TOOL2["fmb_to_react.py"]
        P2_OUT["src/pages/*.tsx（55+ 頁面）"]

        P2_INPUT2 --> P2_TOOL1
        P2_INPUT1 --> P2_TOOL2
        P2_TOOL1 --> P2_TOOL2
        P2_TOOL2 --> P2_OUT
    end

    subgraph PHASE3["🟨 Phase 3：人工調整與業務邏輯（60-90 天 | 自動化率 0%）"]
        P3_STEP1["補充 UI 結構<br/>（Tab、Item 型態、LOV SQL）"]
        P3_STEP2["調整 React 版面<br/>（Ant Design ProForm 佈局、RWD）"]
        P3_STEP3["實現業務邏輯<br/>（PL/SQL Trigger → TypeScript）"]
        P3_STEP4["API 對接<br/>（FastAPI + Oracle DB）"]
        P3_OUT["可上線生產頁面"]

        P3_STEP1 --> P3_STEP2 --> P3_STEP3 --> P3_STEP4 --> P3_OUT
    end

    PHASE1 --> PHASE2 --> PHASE3
```

---

## 二、技術自動化流程（詳細步驟）

```mermaid
flowchart LR
    subgraph INPUT["📥 輸入層"]
        IN1[".fmb 二進位檔"]
        IN2["DB Schema HTML"]
        IN3["（未來）Oracle 連線"]
    end

    subgraph PARSE["🔧 解析層"]
        EXTRACT["fmb_struct_extractor.py<br/>提取 Block / Item / SQL / Trigger"]
        SCHEMA["parse_schema.py<br/>解析 175 張表欄位定義"]
        SCHEMA_PROVIDER["SchemaProvider<br/>（未來：直接連 Oracle）"]
    end

    subgraph GENERATE["⚙️ 產生層"]
        GEN["fmb_to_react.py<br/>產生 React TSX 骨架"]
    end

    subgraph OUTPUT["📤 輸出層"]
        OUT1["src/pages/XxxPage.tsx"]
        OUT2["schema.json"]
    end

    subgraph VERIFY["✅ 驗證層"]
        BUILD["npm run build"]
        TSC["npx tsc --noEmit"]
        BROWSER["瀏覽器驗證"]
    end

    IN1 --> EXTRACT
    IN2 --> SCHEMA
    IN3 -.-> SCHEMA_PROVIDER

    EXTRACT --> GEN
    SCHEMA --> GEN
    SCHEMA_PROVIDER -.-> GEN

    GEN --> OUT1
    SCHEMA --> OUT2

    OUT1 --> BUILD
    OUT1 --> TSC
    BUILD --> BROWSER
    TSC --> BROWSER
```

---

## 三、Pilot Wave 實施順序

```mermaid
flowchart TB
    subgraph WAVE1["🌊 Wave 1：系統框架（1-2 週）"]
        W1_F1["SC_LOGIN<br/>登入頁面（React + JWT）"]
        W1_F2["SC_SMAIN<br/>主選單（動態選單 + 權限）"]
        W1_F3["STD_BND_PARA<br/>系統參數（簡單 CRUD）"]

        W1_F1 --> W1_F2 --> W1_F3
    end

    subgraph WAVE2["🌊 Wave 2：簡單業務（2-3 週）"]
        W2_F1["07001SDIS_DPA<br/>定期存款申請"]
        W2_F2["07001SDIS_PRD<br/>期間設定（單一 Block CRUD）"]

        W1_F3 --> W2_F1 --> W2_F2
    end

    subgraph WAVE3["🌊 Wave 3：標準業務（4-6 週）"]
        W3_F1["10001SGIB_BEG<br/>期初開帳（多 Block + 匯入）"]
        W3_F2["11001SGIB_TXN<br/>交易維護（Master-Detail）"]

        W2_F2 --> W3_F1 --> W3_F2
    end

    subgraph WAVE4["🌊 Wave 4：核心業務（8-12 週）"]
        W4_F1["13001SGIB_BOM<br/>BOM 維護（極複雜，多層關聯）"]
        W4_F2["11001SGIB_CLV<br/>結算作業（大量批次邏輯）"]

        W3_F2 --> W4_F1 --> W4_F2
    end
```

---

## 四、計價模組（可獨立選做）

```mermaid
flowchart LR
    subgraph MODULES["💰 計價模組"]
        M_A["A: 畫面轉換<br/>55 頁 React TSX"]
        M_B["B: API 層<br/>REST CRUD endpoints"]
        M_C["C: 商業邏輯<br/>Store Procedure → Service"]
        M_D["D: 欄位驗證<br/>Trigger → Zod"]
        M_E["E: 報表<br/>90 個 .rdf → HTML/PDF"]
    end

    M_A --> M_B
    M_B --> M_C
    M_A --> M_D
    M_A -.-> M_E
```

| 模組 | 內容 | 前置需求 |
|:---|:---|:---|
| **A** | 畫面轉換 — 55 頁 React TSX | JSON + Schema |
| **B** | API 層 — REST CRUD endpoints | A 完成 |
| **C** | 商業邏輯 — Store Procedure → Service | B 完成 |
| **D** | 欄位驗證 — Trigger → Zod | A 完成 |
| **E** | 報表 — 90 個 .rdf → HTML/PDF | A 完成 |

---

## 五、工時與人力預估總表

| 階段 | 天數 | 人數 | 自動化率 | 說明 |
|:---|:---|:---|:---|:---|
| Phase 1: 結構提取 | 3 | 1 | 100% | 腳本已開發完成 |
| Phase 2: 產生器開發 | 5 | 1 | N/A | 開發 React TS 產生器 |
| Phase 2: 骨架產出 | 2 | 1 | 100% | 執行產生器 |
| Phase 3: 人工調整 | 60-80 | 2-3 | 0% | **核心工作量** |
| 整合測試 | 15 | 2 | 0% | 端到端測試 |
| Reports 遷移 | 20 | 1 | 0% | 90 個 .rdf 報表 |
| 緩衝 / 意外 | 15 | — | — | 20% 緩衝 |
| **總計** | **120-140 天** | **3 人** | | **約 6 個月** |

---

## 六、技術棧

```mermaid
flowchart TB
    subgraph FRONTEND["🖥️ Frontend"]
        F1["React 18 + TypeScript"]
        F2["Ant Design Pro / ProComponents"]
        F3["React Query"]
        F4["React Router"]
        F5["Zustand"]
        F6["dayjs + 民國年擴充"]
    end

    subgraph BACKEND["⚙️ Backend"]
        B1["Python 3.11 + FastAPI"]
        B2["SQLAlchemy 2.0"]
        B3["Alembic"]
        B4["pydantic"]
        B5["python-jose"]
        B6["cx_Oracle"]
    end

    subgraph REPORTS["📄 Reports"]
        R1["HTML + CSS + 瀏覽器列印"]
        R2["openpyxl（Excel 匯出）"]
        R3["WeasyPrint（PDF）"]
    end

    subgraph DEVOPS["🚀 DevOps"]
        D1["Docker + Docker Compose"]
        D2["Nginx"]
    end

    F1 --> F2 --> F3 --> F4 --> F5 --> F6
    B1 --> B2 --> B3 --> B4 --> B5 --> B6
    R1 --> R2 --> R3
    D1 --> D2
```

---

---

## 七、工作時程甘特圖（103 表單 / 3 人 / 示例開案日 2026-07-01）

```mermaid
gantt
    title GIB_STD13V 遷移專案時程甘特圖（示例）
    dateFormat YYYY-MM-DD
    axisFormat %Y-%m-%d

    section Phase 1 自動提取
    結構提取（100%自動）         :p1, 2026-07-01, 3d

    section Phase 2 骨架產生
    產生器開發                  :p2_dev, after p1, 5d
    骨架批次產出                :p2_gen, after p2_dev, 2d

    section Phase 3 人工調整
    Phase 3 全部表單開發         :p3, after p2_gen, 112d
    Wave 1 系統框架驗收         :milestone, w1, 2026-07-24, 0d
    Wave 2 簡單業務驗收         :milestone, w2, 2026-08-11, 0d
    Wave 3 標準業務驗收         :milestone, w3, 2026-09-22, 0d
    Wave 4 核心業務驗收         :milestone, w4, 2026-11-04, 0d

    section 測試與交付
    整合測試                    :test, after p3, 21d
    Reports 遷移                :rpt, after test, 28d
    緩衝 / 意外                 :buf, after rpt, 21d
```

> **圖例說明**：
> - 長條任務 = 實際執行期間；菱形里程碑 = Wave 驗收點（非全部工作結束）。
> - Phase 3 的 112 天為日曆天（含週末），約等於 80 個工作日，期間 103 個表單由 3 人並行開發。
> - Wave 1~4 為 Pilot 優先順序，其餘表單依複雜度分散在 Phase 3 全程並行處理。

---

## 八、接到「新案子」時的調整公式

當你接到新的 Oracle Forms 遷移案時，可用以下公式快速重排甘特圖：

### 基本參數

| 符號 | 含義 | 本次數值 | 說明 |
|:---|:---|:---|:---|
| **N** | 總表單數（.fmb 數量） | 103 | 依客戶實際盤點 |
| **M** | 實際投入人數 | 3 | 建議至少 2 人 |
| **C** | 平均單表單工時（人天） | 1.2 | 依評估報告 124 人天 ÷ 103 表單 |
| **E** | 多人並行效率係數 | 1.2 ~ 1.5 | 2-3 人取 1.2，4-5 人取 1.3-1.5（溝通成本） |
| **R** | RDF 報表數量 | 90 | 依客戶實際盤點 |

### 計算公式

```
Phase 1（自動提取）        = 3 天（固定）
Phase 2（產生器）          = 7 天（固定，若複用既有腳本則縮至 2 天）
Phase 3（人工調整日曆天）   = (N × C) ÷ M × E
整合測試                    = 15 天
Reports 遷移                = R ÷ 4.5 天

小計（工作日）              = 3 + 7 + Phase3 + 15 + (R ÷ 4.5)
總工時（含 20% 緩衝）       = 小計 × 1.2
總日曆時間（月）            ≈ 總工時 ÷ 20 工作天/月
```

### 速查對照表（保守估計：C=1.2，E=1.3，R=90，緩衝 20%）

| 表單數 | 2 人 | 3 人 | 4 人 | 5 人 |
|:---|:---|:---|:---|:---|
| **50 表單** | 5.0 月 | 4.0 月 | 3.5 月 | 3.0 月 |
| **103 表單** | 7.5 月 | 6.0 月 | 5.0 月 | 4.5 月 |
| **150 表單** | 10.0 月 | 7.5 月 | 6.5 月 | 5.5 月 |
| **200 表單** | 12.5 月 | 9.5 月 | 8.0 月 | 7.0 月 |

> **使用說明**：對照表為保守估算，實際工時可能依下列因素浮動 ±20%：
> - 表單平均複雜度（簡單 CRUD 多則縮短，大量 Master-Detail 則延長）
> - 團隊對 Oracle Forms / React / 保稅業務的熟悉度
> - 客戶需求變更頻率與 UAT 反饋速度

---

*流程圖產生時間：2026-06-29*  
*資料來源：遷移可行性評估報告.md、D2K_MIGRATION_WORKFLOW.md、fmb_generator_arch.md*
