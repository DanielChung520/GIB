# BOM-ai — 保稅智能 BOM 工作站設計文件

> **定位**：不取代遺留 `13001SGIB_BOM`，而是新建現代化保稅智能 BOM 管理頁面  
> **核心特色**：六模式單頁面 + AI 智慧損耗試算 + 海關核銷視覺化  
> **技術棧**：React 19 + AG Grid Community + TanStack Query + PostgreSQL CTE + Python FastAPI

---

## 一、與遺留系統的關係

```
┌────────────────────────────────────────────────────────────┐
│                     遺留 Oracle Forms                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │
│  │13001SGIB_BOM│  │BOM_CQ       │  │GIB_BOM_CVIEW    │   │
│  │(維護)        │  │(查詢)        │  │(折合彙總)       │   │
│  └─────────────┘  └─────────────┘  └─────────────────┘   │
│         ↑ 保留不動（Wave 4 後期遷移）                      │
└────────────────────────────────────────────────────────────┘
                              ↓ 並行運行
┌────────────────────────────────────────────────────────────┐
│                      新建 React TS — BOM-ai                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  六模式單頁面：樹狀 / 扁平 / 折合彙總 / Where-Used   │   │
│  │              / 版本比較 / 智慧損耗試算                │   │
│  │  特色：AI 損耗預測、海關核銷視覺化、即時試算         │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┘
```

**原則**：
- 遺留 `13001SGIB_BOM` 繼續在 Oracle Forms 運行（生產環境不影響）
- `BOM-ai` 是 **綠地新建**，用 React + PostgreSQL 實作
- 兩套系統可讀取同一張 `BND_BOM_D` / `BND_BOM_M` 表（資料層共用）
- `BOM-ai` 加入 **擴充欄位**（折合數碼、海關碼、AI預測值），舊表不修改

---

## 二、六模式設計

### 2.1 模式總覽

| 模式 | 圖示 | 用途 | 目標用戶 | 舊版對照 |
|:---|:---|:---|:---|:---|
| **🌳 樹狀維護** | `TreePine` | 多階 BOM 結構維護 | 工程/RD | `13001SGIB_BOM` |
| **📋 扁平查詢** | `List` | 不分層級快速搜料 | 物管/倉儲 | `13001SGIB_BOM_CQ` |
| **📊 折合彙總** | `Calculator` | **海關核銷試算** | 保稅會計 | `GIB_BOM_CVIEW` |
| **🔍 Where-Used** | `Search` | 反向查詢料件用途 | 採購/物管 | 無（另開畫面） |
| **⚖️ 版本比較** | `GitCompare` | ECO 變更 Diff | 工程/RD | `10001SGIB_BOM_COMPARE` |
| **🤖 智慧損耗** | `BrainCircuit`| **AI 預測最佳損耗率** | 工程/海關 | 全新功能 |

### 2.2 共用工具列（六模式通用）

```
┌─────────────────────────────────────────────────────────────────┐
│ [🏠 料號輸入: PRT-2024-A001 ] [📅 生效日期: 2024-06-30]       │
│ [🏭 廠別: 07廠] [📦 保稅倉庫: 科學園區A棟]                     │
│ [🌳] [📋] [📊] [🔍] [⚖️] [🤖]   ← 六模式 Tab                  │
└─────────────────────────────────────────────────────────────────┘
```

**設計原則**：
- `PRT_NO` + `生效日期` 是 **全域上下文**，切換 Tab 不丟失
- 廠別 / 保稅倉庫 影響海關認定規則（不同園區海關編碼不同）
- 每次切換 Tab，資料從同一個 API 來源重新渲染，不重新載入

---

## 三、核心資料模型

### 3.1 擴充 Schema（與舊表並存）

```sql
-- ============================================
-- BOM-ai 擴充欄位（與遺留 BND_BOM_D 並存）
-- ============================================

-- 1. 折合數碼對照表
CREATE TABLE IF NOT EXISTS "BND_CONVERT_CODE" (
  "CODE" VARCHAR(2) PRIMARY KEY,
  "DESC_CHI" VARCHAR(50) NOT NULL,
  "DESC_ENG" VARCHAR(50),
  "LOGIC_TYPE" VARCHAR(20) NOT NULL,  -- FULL / SKIP / ALT / BYPRODUCT / AI_SCRAP
  "CUSTOMS_RULE" TEXT,
  "COLOR_HEX" VARCHAR(7) DEFAULT '#666666'  -- UI 顯示顏色
);

INSERT INTO "BND_CONVERT_CODE" ("CODE", "DESC_CHI", "LOGIC_TYPE", "COLOR_HEX") VALUES
('01', '完全折合', 'FULL', '#52c41a'),      -- 綠色
('02', '不予折合', 'SKIP', '#999999'),      -- 灰色（刪除線）
('03', '替代料折合', 'ALT', '#1890ff'),     -- 藍色
('04', '副產品折合', 'BYPRODUCT', '#faad14'), -- 黃色
('05', '智慧損耗試算', 'AI_SCRAP', '#722ed1'); -- 紫色

-- 2. BOM 擴充表（不動舊表，用 VIEW 或 JOIN）
CREATE TABLE IF NOT EXISTS "BND_BOM_D_AI" (
  "ID" SERIAL PRIMARY KEY,
  "BOM_D_KEY" VARCHAR(100) NOT NULL,        -- 對應 BND_BOM_D 的複合鍵
  "CONVERT_CODE" VARCHAR(2) REFERENCES "BND_CONVERT_CODE"("CODE"),
  "CUSTOMS_CODE" VARCHAR(20),               -- 海關認定料號
  "SCRAP_RATE" NUMERIC(5,2),                -- 實際設定損耗率
  "AI_SCRAP_RATE" NUMERIC(5,2),             -- AI 建議損耗率
  "AI_CONFIDENCE" NUMERIC(3,2),             -- AI 信心度
  "ALT_PRT_NO" VARCHAR(50),                -- 替代料號
  "ALT_RATIO" NUMERIC(10,4),               -- 替代換算率
  "EFF_DATE" DATE,                          -- 生效日
  "EXP_DATE" DATE,                          -- 失效日
  "CREATED_AT" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "UPDATED_AT" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. AI 訓練資料日誌（供未來模型訓練）
CREATE TABLE IF NOT EXISTS "BOM_SCRAP_LOG" (
  "ID" SERIAL PRIMARY KEY,
  "PRT_NO" VARCHAR(50) NOT NULL,
  "PLANT_ID" VARCHAR(10),
  "CUSTOMS_CODE" VARCHAR(2),
  "DECLARED_SCRAP" NUMERIC(5,2),            -- 申報損耗率
  "ACTUAL_SCRAP" NUMERIC(5,2),              -- 實際損耗率（從 MES 匯入）
  "CUSTOMS_AUDIT_RESULT" VARCHAR(10),       -- PASS / ADJUST / FINE
  "SEASON" VARCHAR(10),                     -- 春/夏/秋/冬
  "MACHINE_ID" VARCHAR(20),
  "OPERATOR_ID" VARCHAR(20),
  "MATERIAL_TYPE" VARCHAR(20),
  "SUPPLIER_COUNTRY" VARCHAR(20),
  "RECORDED_AT" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. 海關核銷試算記錄
CREATE TABLE IF NOT EXISTS "BOM_CUSTOMS_SIM" (
  "ID" SERIAL PRIMARY KEY,
  "SIM_NAME" VARCHAR(100),                  -- 試算名稱
  "PRT_NO" VARCHAR(50) NOT NULL,            -- 成品料號
  "ORDER_QTY" NUMERIC(15,4),                -- 出口數量
  "TOTAL_SCRAP_QTY" NUMERIC(15,4),          -- 總核銷量
  "SKIP_QTY" NUMERIC(15,4),                 -- 不予折合量
  "ALT_QTY" NUMERIC(15,4),                  -- 替代料折合量
  "BYPRODUCT_QTY" NUMERIC(15,4),            -- 副產品量
  "SIM_RESULT" JSONB,                       -- 詳細試算結果
  "CREATED_BY" VARCHAR(50),
  "CREATED_AT" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 四、六模式詳細設計

### 4.1 🌳 樹狀維護模式

**Layout**：三窗格分割
```
┌────────────┬──────────────────────────────┬──────────────┐
│ 成品樹     │  BOM 樹狀表格 (AG Grid)       │  詳細面板     │
│ 20%        │  55%                          │  25%         │
│            │                              │              │
│ ▼PRT-A001  │  ▼ PRT-A001  成品A外殼        │  料號        │
│   ▶PRT-B002│    ├ 鋼材-001  2.00 KG [01]  │  品名        │
│   ▼PRT-C003│    ├ 螺絲-002  4.00 EA [02]  │  用量 2 KG   │
│     ▶子件  │    │  (不予折合 - 國產)         │  損耗 5%     │
│            │    ├ 電阻-003  1.00 EA [03]  │  折合數碼 01 │
│            │    │  (替代→電阻-003B)          │  海關碼      │
│            │    └ 塑膠-004  0.50 KG [04]  │  生效日      │
│            │       (副產品)                   │  AI建議 4.8% │
└────────────┴──────────────────────────────┴──────────────┘
```

**交互**：
- 點選樹節點 → 中間表格載入該成品 BOM
- 雙擊表格儲存格 → 進入編輯模式（用量、損耗率、折合數碼）
- 點選表格列 → 右側面板顯示詳細（含 AI 建議卡片）
- 拖曳表格行 → 改變子件順序（更新 `ORDER_LINE`）
- 右鍵選單 → 新增子件 / 刪除子件 / 設定替代料

### 4.2 📋 扁平查詢模式

**用途**：物管人員快速查「這個料號被誰用」

```
┌─────────────────────────────────────────────────────────┐
│ [🔍 搜尋: 鋼材-001 ] [生效日期: 2024-06-30]            │
├─────────────────────────────────────────────────────────┤
│ 料號       品名        父成品     用量    生效日       │
│ 鋼材-001   冷軋鋼板    PRT-A001   2 KG   2024-01-01    │
│ 鋼材-001   冷軋鋼板    PRT-B002   3 KG   2024-03-01    │
│ 鋼材-001   冷軋鋼板    PRT-C003   1.5 KG 2024-05-01    │
└─────────────────────────────────────────────────────────┘
```

**特色**：
- `treeData={false}`，純平面表格
- 支援多欄位過濾（料號、品名、父成品）
- 點選列 → 切換到 🌳 模式並定位到該成品

### 4.3 📊 折合彙總模式（**海關核銷核心**）

**用途**：出口前試算「這批貨要扣多少原料帳」

```
┌────────────────────────────────────────────────────────────┐
│ 成品: PRT-A001 | 出口數量: [ 100 ] PCS | 折合試算 ▶        │
├────────────────────────────────────────────────────────────┤
│ 核銷結果                                                    │
│ ┌──────────┬────────┬────────┬────────┬────────┬────────┐  │
│ │ 原料料號  │ 品名    │ 單位用量│ 損耗率  │ 應扣數量│ 折合數碼│  │
│ ├──────────┼────────┼────────┼────────┼────────┼────────┤  │
│ │ 鋼材-001  │ 冷軋鋼板│ 2 KG   │ 5%     │ 210 KG  │ 01(完全)│  │
│ │ 螺絲-002  │ 國產螺絲│ 4 EA   │ -      │ 0 EA    │ 02(不予)│  │
│ │ 電阻-003  │ 電阻1K  │ 1 EA   │ 2%     │ 0 EA    │ 03(替代)│  │
│ │           │         │        │        │ →扣電阻-003B: 102 EA │  │
│ │ 塑膠-004  │ ABS粒  │ 0.5 KG │ 10%    │ 0 KG    │ 04(副產)│  │
│ │           │         │        │        │ →轉廢料帳: 55 KG     │  │
│ └──────────┴────────┴────────┴────────┴────────┴────────┘  │
│                                                            │
│ [📥 匯出核銷報表] [📋 產生海關申報檔]                       │
└────────────────────────────────────────────────────────────┘
```

**計算邏輯**：
```typescript
function calculateCustomsDeduction(
  bomItems: BomItem[],
  orderQty: number,
  convertCodes: ConvertCodeMap
): DeductionResult {
  return bomItems.map(item => {
    const code = convertCodes[item.convertCode];
    const netQty = item.qtyPer * orderQty;
    
    switch (code.logicType) {
      case 'FULL':
        return {
          ...item,
          deductQty: netQty * (1 + item.scrapRate),
          targetLedger: '保稅原料帳'
        };
      case 'SKIP':
        return {
          ...item,
          deductQty: 0,
          targetLedger: null,
          reason: '國產已稅料，不予核銷'
        };
      case 'ALT':
        return {
          ...item,
          deductQty: 0,
          targetLedger: '替代料帳',
          altTarget: item.altPrtNo,
          altDeductQty: netQty * (1 + item.scrapRate) * item.altRatio
        };
      case 'BYPRODUCT':
        return {
          ...item,
          deductQty: 0,
          targetLedger: '廢料帳',
          byproductQty: netQty * item.scrapRate
        };
    }
  });
}
```

### 4.4 🔍 Where-Used 模式

**PostgreSQL 反向遞歸 CTE**：
```sql
WITH RECURSIVE where_used AS (
  -- 根：找出直接使用此料號的成品
  SELECT d."BG_PRT_NO" AS parent_prt,
         d."PRT_NO" AS child_prt,
         d."QTY_PER",
         1 AS level
  FROM "BND_BOM_D" d
  WHERE d."PRT_NO" = 'TARGET-PART'
    AND d."BEG_DATE" <= :as_of_date
    AND (d."END_DATE" IS NULL OR d."END_DATE" >= :as_of_date)
  
  UNION ALL
  
  -- 遞歸：往上找父成品的父成品
  SELECT d."BG_PRT_NO",
         wu.parent_prt,
         d."QTY_PER" * wu."QTY_PER",
         wu.level + 1
  FROM "BND_BOM_D" d
  JOIN where_used wu ON d."PRT_NO" = wu.parent_prt
  WHERE d."BEG_DATE" <= :as_of_date
    AND (d."END_DATE" IS NULL OR d."END_DATE" >= :as_of_date)
)
SELECT * FROM where_used ORDER BY level DESC;
```

### 4.5 ⚖️ 版本比較模式

**左右分割 + 顏色標記**：
```
┌────────────────────────┬────────────────────────┐
│ 版本 A (2024-01-01)    │ 版本 B (2024-06-01)    │
├────────────────────────┼────────────────────────┤
│ 鋼材-001  2.0 KG       │ 鋼材-001  2.2 KG 🟡    │
│ 螺絲-002  4 EA [02]    │ 螺絲-002  4 EA [02]    │
│ 電阻-003  1 EA [03]    │ ❌ 已刪除              │
│ ❌ 無                   │ 電容-005  2 EA 🟢      │
│ 損耗率 5%               │ 損耗率 5% 🟡 (AI建議4.8%)│
└────────────────────────┴────────────────────────┘
🟢 新增 | 🟡 變更 | 🔴 刪除
```

### 4.6 🤖 智慧損耗試算模式（**AI 核心**）

**用途**：工程單位設定損耗率時，AI 提供智慧建議

```
┌────────────────────────────────────────────────────────────┐
│ 🤖 AI 智慧損耗試算                                          │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ 成品料號: PRT-A001                                        │
│ 子件料號: 鋼材-001                                        │
│                                                            │
│ 當前設定損耗率: [ 5.0 ]%                                  │
│                                                            │
│ ┌─────────────────────────────────────────────────────┐  │
│ │ 🤖 AI 分析結果                                       │  │
│ │                                                      │  │
│ │ 建議損耗率: 4.8%                                    │  │
│ │ 信心度: 87%                                         │  │
│ │ 風險等級: LOW 🟢                                     │  │
│ │                                                      │  │
│ │ 分析依據:                                            │  │
│ │ • 近12個月同機台(T-001)實際損耗率: 4.5%~5.1%      │  │
│ │ • 同季節(夏季)歷史平均: 4.9%                        │  │
│ │ • 上次海關盤點(2024-03)此類金屬件容許誤差: ±0.5%   │  │
│ │ • 供應商(JP-Steel)近半年品質波動: -0.2%             │  │
│ │                                                      │  │
│ │ [✅ 採用建議] [🔄 重新試算] [📊 查看相似案例]        │  │
│ └─────────────────────────────────────────────────────┘  │
│                                                            │
│ [💾 儲存設定並產生核銷預估]                                │
└────────────────────────────────────────────────────────────┘
```

**AI 模型架構（未來實作）**：
```
Phase 1（現在可用）: 規則引擎
- 根據歷史 6 個月平均損耗率 + 季節調整係數
- 純後端計算，無需 ML 模型

Phase 2（3個月後）: 線性迴歸 / XGBoost
- 特徵：機台、季節、供應商、料件類型、操作員
- 訓練資料：BOM_SCRAP_LOG 表

Phase 3（6個月後）: 深度學習 / 時序模型
- LSTM 預測損耗率趨勢
- 異常檢測：自動標記「本次損耗率異常偏高」
```

---

## 五、實作時程

| Phase | 內容 | 工時 | 產出 |
|:---|:---|:---|:---|
| **Phase 1** | 樹狀維護 + 扁平查詢 | 2 週 | 🌳 📋 可執行 |
| **Phase 2** | 折合彙總 + Where-Used | 2 週 | 📊 🔍 可執行 |
| **Phase 3** | 版本比較 + AI 損耗規則引擎 | 2 週 | ⚖️ 🤖 可執行 |
| **Phase 4** | AI 模型訓練（ML） | 4 週 | 🤖 智慧預測上線 |

---

*文件版本：v1.0*  
*適用範圍：新建 BOM-ai 頁面（不影響遺留 13001SGIB_BOM）*  
*核心技術：AG Grid + PostgreSQL CTE + FastAPI + 未來 ML*
