# GIB_STD13V BOM 模組現代化設計建議

> 目標：超越 Oracle Forms 6i 的 13001SGIB_BOM，建立具備現代 ERP/PLM 水準的互動式 BOM 管理系統

---

## 一、舊版 Oracle Forms BOM 的問題

### 現有 13001SGIB_BOM 結構（從二進位提取）

```
BND_BOM_M（主成品檔）
├── PRT_NO, PRT_DESC, PRT_UOM, PRT_TYPE, BATCH_QTY
│
BND_BOM_D（多階明細檔）
├── BG_PRT_NO（父料號）, PRT_NO（子料號）
├── QTY_PER, QTY_LOSS, QTY_USE
├── LEVEL（Oracle 遞歸層級）, LINE, SEQ, ORDER_LINE
├── BEG_DATE, END_DATE（生效/失效日期）
└── BOM_TYPE: 'P'=成品(虛擬件), 'S'=一般

BND_BOM_OPTION（替代料）
GIB_BOM_CVIEW（變更追蹤檔）
```

### Oracle Forms 的原始做法（1998 年代碼）

```sql
-- 樹狀顯示：用空白縮排 + CONNECT BY
SELECT SUBSTR(LPAD(' ',LEVEL,' ')||A.BG_PRT_NO,1,100) BG_PRT_NO,
       NVL(A.SEQ,00) SEQ,
       SUBSTR(LPAD(' ',LEVEL,' ')||A.PRT_NO,1,100) PRT_NO,
       BEG_DATE, END_DATE 
FROM BND_BOM_D
CONNECT BY PRIOR PRT_NO = BG_PRT_NO  -- 自連接遞歸
```

**問題：**
1. **縮排是假樹狀**：只是用空白字元推擠，無法折疊/展開，視覺混亂
2. **9 個 Block 關聯**：Master-Detail-Subdetail 多層，操作複雜，記憶體占用大
3. **25 個 Trigger**：全 103 表單中最多，維護困難
4. **無法拖曳重排**：改變子件順序需手動改 ORDER_LINE
5. **無視覺化**：純文字表格，無法看出整體結構
6. **無版本比較**：ECO 變更追蹤靠人工對照 GIB_BOM_CVIEW
7. **無用量彙總**：無法一鍵看出某零件在整棵 BOM 中的總需求量
8. **無替代料視覺化**：BND_BOM_OPTION 獨立查詢，不在主畫面顯示

---

## 二、現代 ERP/PLM 的 BOM 設計基準

| 系統 | 核心設計 | 值得借鏡之處 |
|:---|:---|:---|
| **SAP S/4HANA Fiori** | 樹狀表格 + 內嵌展開 | 單頁面完成多階 CRUD，不跳頁 |
| **Oracle Fusion PLM** | 三窗格分割 + 側邊抽屜 | 點選子件 → 右側滑出詳細資料 |
| **Autodesk PLM** | 左樹 + 中表 + 右面板 | 視覺化層級指示器 |
| **InvenTree (開源)** | Mantine 巢狀表格 + 替代料卡片 | 輕量、開源、可參考實作 |
| **Microsoft D365** | 左樹 + 右詳細 FastTabs | 類似 Oracle Forms 多 Block，但現代化 |

---

## 三、推薦架構：超越舊版的三層設計

### Layout：三窗格可調分割（Three-Pane Split）

```
┌────────────────────────────────────────────────────────────┐
│ 工具列：[生效日期 ▼] [版本 ▼] [樹狀/扁平 ▼] [用量彙總 ▼]     │
├──────────┬──────────────────────────────┬──────────────────┤
│          │                              │                  │
│  成品樹   │      BOM 樹狀表格            │    詳細資料面板   │
│ (左 20%) │      (中 55%)                │   (右 25%)       │
│          │                              │                  │
│ ▼ 成品-A  │  ▼ 子件-1    Qty: 2   EA    │  料號：PRT-001   │
│   ▶ 成品-B│    ▼ 子件-1-1 Qty: 4   KG   │  品名：電阻 1K   │
│   ▼ 成品-C│      子件-1-2 Qty: 1   EA   │  用量：2 EA      │
│     ▶ 子件│    子件-2     Qty: 1   SET   │  損耗：5%        │
│           │                              │  生效：2024-01-01│
│           │  [點選任意列 → 右側即時更新]  │  替代料 ▼        │
│           │                              │                  │
└──────────┴──────────────────────────────┴──────────────────┘
```

**為什麼這超越舊版：**
- 舊版：9 個 Block 切來切去（`GO_BLOCK`），記不住位置
- 新版：三窗格同時可見，所有資訊一目了然
- 舊版：視窗大小固定（D2K 解析度限制）
- 新版：拖拉分割條自由調整，RWD 響應式

---

## 四、技術選型建議

### 核心組件：AG Grid Community（首選）

**為什麼選 AG Grid：**
1. **最接近 Oracle Forms**：多筆資料區塊（Multi-record block）的現代化身
2. **內建樹狀資料**：`treeData={true}` 一行設定即支援多階展開
3. **內建儲存格編輯**：雙擊即可修改用量/生效日，等同 Forms 的 `UPDATE` 模式
4. **Excel 匯出**：一鍵匯出 `.xlsx`，舊版需 `EXP_EXCEL` procedure
5. **Big5/UTF-8 完美支援**：中文字型不截斷
6. **TypeScript 原生**：與本專案技術棧一致
7. **免費**：Community 版涵蓋樹狀、編輯、過濾、排序，足夠用

### 輔助組件：react-arborist（左側成品樹）

- 虛擬化渲染（10,000+ 料號不卡頓）
- 拖曳改變父子關係（超越舊版的手動改 ORDER_LINE）
- 鍵盤導航、ARIA 無障礙

### 版面：react-resizable-panels

- 拖拉分割條調整三窗格比例
- 記憶使用者偏好（存 localStorage）

---

## 五、PostgreSQL 遞歸查詢替代 Oracle CONNECT BY

### 舊版 Oracle SQL
```sql
-- Oracle 6i 年代
SELECT LPAD(' ',LEVEL*2,' ') || PRT_NO AS indented_prt_no,
       QTY_PER, QTY_LOSS
FROM BND_BOM_D
WHERE BG_PRT_NO = :parent_prt
CONNECT BY PRIOR PRT_NO = BG_PRT_NO
START WITH BG_PRT_NO = :parent_prt;
```

### 新版 PostgreSQL 遞歸 CTE
```sql
-- PostgreSQL 16：WITH RECURSIVE
WITH RECURSIVE bom_tree AS (
  -- 根節點：成品本身
  SELECT m."PRT_NO" AS root_prt,
         d."PRT_NO",
         d."BG_PRT_NO",
         d."QTY_PER",
         d."QTY_LOSS",
         d."BEG_DATE",
         d."END_DATE",
         1 AS level,
         ARRAY[d."PRT_NO"] AS path
  FROM "BND_BOM_M" m
  JOIN "BND_BOM_D" d ON m."PRT_NO" = d."BG_PRT_NO"
  WHERE m."PRT_NO" = 'TARGET-PART-001'
    AND d."BEG_DATE" <= CURRENT_DATE
    AND (d."END_DATE" IS NULL OR d."END_DATE" >= CURRENT_DATE)
  
  UNION ALL
  
  -- 遞歸：找子件的子件
  SELECT bt.root_prt,
         d."PRT_NO",
         d."BG_PRT_NO",
         bt."QTY_PER" * d."QTY_PER" AS qty_per,  -- 用量累乘！
         d."QTY_LOSS",
         d."BEG_DATE",
         d."END_DATE",
         bt.level + 1,
         bt.path || d."PRT_NO"
  FROM bom_tree bt
  JOIN "BND_BOM_D" d ON bt."PRT_NO" = d."BG_PRT_NO"
  WHERE d."BEG_DATE" <= CURRENT_DATE
    AND (d."END_DATE" IS NULL OR d."END_DATE" >= CURRENT_DATE)
    AND NOT d."PRT_NO" = ANY(bt.path)  -- 防循環引用
)
SELECT 
  REPEAT('　', level - 1) || "PRT_NO" AS display_prt,  -- 全形空格縮排
  "QTY_PER",
  "QTY_LOSS",
  level,
  path
FROM bom_tree
ORDER BY path;
```

**超越之處：**
1. **用量累乘**：遞歸中自動計算 `bt.QTY_PER * d.QTY_PER`，舊版需手工計算
2. **循環檢測**：`NOT d.PRT_NO = ANY(bt.path)` 防止無限遞歸（BOM 設計錯誤時）
3. **生效日過濾**：在 CTE 中直接過濾，舊版 Forms 需在 Trigger 中處理
4. **path 陣列**：回傳完整路徑，前端可直接轉換為 AG Grid 的 `getDataPath`

---

## 六、超越舊版的 8 個功能

| # | 功能 | 舊版 Forms | 新版設計 | 技術實現 |
|:---|:---|:---|:---|:---|
| 1 | **樹狀展開/折疊** | ❌ 無法，純文字縮排 | ✅ 點選 Chevron 展開 | AG Grid `treeData` |
| 2 | **拖曳改變父子** | ❌ 手動改 BG_PRT_NO | ✅ 拖曳子件到新父件 | react-arborist DnD |
| 3 | **用量彙總** | ❌ 無法 | ✅ 一鍵切換「扁平視圖」 | PostgreSQL CTE + GROUP BY |
| 4 | **替代料視覺化** | ❌ 獨立查詢畫面 | ✅ 子件列內嵌替代料卡片 | AG Grid Master/Detail row |
| 5 | **版本比較** | ❌ 人工對照 | ✅ 左右分割 + 顏色標記差異 | 分頁 + diff 演算法 |
| 6 | **Where-Used** | ❌ 需另開表單 | ✅ 側邊面板切換 | 反向遞歸 CTE |
| 7 | **生效日管理** | ❌ 查詢條件 | ✅ 工具列日期選擇器 + 即時過濾 | React Context + 參數化查詢 |
| 8 | **Excel 匯出** | ❌ 需報表產生器 | ✅ 一鍵匯出 | AG Grid `api.exportDataAsExcel()` |

---

## 七、React 實作骨架

```tsx
// src/pages/BomPage.tsx
export default function BomPage() {
  const [selectedPart, setSelectedPart] = useState<string>("");
  const [effectiveDate, setEffectiveDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<"tree" | "flat">("tree");

  // TanStack Query：遞歸 BOM 資料
  const { data: bomTree } = useQuery({
    queryKey: ["bom", selectedPart, effectiveDate],
    queryFn: () => apiPost("/gib/bom/tree", {
      root_prt: selectedPart,
      as_of_date: effectiveDate.toISOString().split("T")[0]
    })
  });

  return (
    <div className="h-screen flex flex-col">
      {/* 工具列：取代 Oracle Forms 的按鈕盤 */}
      <BomToolbar
        effectiveDate={effectiveDate}
        onDateChange={setEffectiveDate}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onExport={() => gridRef.current?.api.exportDataAsExcel()}
      />

      {/* 三窗格可調分割 */}
      <PanelGroup direction="horizontal" className="flex-1">
        {/* 左：成品樹 */}
        <Panel defaultSize={20} minSize={15}>
          <ProductTree onSelect={setSelectedPart} />
        </Panel>

        <PanelResizeHandle />

        {/* 中：BOM 樹狀表格 */}
        <Panel defaultSize={55} minSize={30}>
          {viewMode === "tree" ? (
            <AgGridReact
              ref={gridRef}
              treeData={true}
              getDataPath={(data) => data.path}
              rowData={bomTree}
              columnDefs={bomColumns}
              editType="fullRow"
              onCellEditingStopped={handleCellEdit}
              masterDetail={true}
              detailCellRenderer={BomSubstituteRenderer}
            />
          ) : (
            <BomFlatTable data={bomTree} />
          )}
        </Panel>

        <PanelResizeHandle />

        {/* 右：詳細資料面板（取代單筆 Block） */}
        <Panel defaultSize={25} minSize={20}>
          <BomDetailPanel partId={selectedPart} />
        </Panel>
      </PanelGroup>
    </div>
  );
}
```

---

## 八、實作優先順序建議

### Phase 1：核心樹狀表格（1-2 週）
1. 建立 PostgreSQL `bom_tree` CTE Function
2. API 端點：`POST /api/gib/bom/tree`
3. AG Grid 樹狀顯示（展開/折疊、排序）
4. 三窗格版面

### Phase 2：互動編輯（2-3 週）
5. 儲存格內嵌編輯（用量、生效日）
6. 批次儲存（取代 Oracle Forms 的 COMMIT）
7. 新增/刪除子件（拖曳或按鈕）

### Phase 3：進階功能（3-4 週）
8. 用量彙總（扁平視圖）
9. 替代料顯示
10. Where-Used 反向查詢
11. 版本比較

---

## 九、結論

Oracle Forms 的 13001SGIB_BOM 是 1998 年的設計，受限於當時的技術（字元縮排、CONNECT BY、多 Block 切換）。現代 BOM 管理的核心差異在於：**從「靜態查詢」進化為「互動式視覺化」**。

**本建議的超越點：**
- **視覺**：從空白字元縮排 → 可互動折疊的樹狀表格
- **操作**：從手動改 ORDER_LINE → 拖曳重排
- **資訊**：從單一畫面 → 三窗格同時顯示全部資訊
- **分析**：從無 → 用量彙總、版本比較、Where-Used
- **資料**：從 CONNECT BY → PostgreSQL CTE（更強大、更安全）

**投資報酬**：
- AG Grid Community 免費
- react-arborist MIT 授權
- PostgreSQL CTE 原生支援
- 預估實作工時：6-8 週（含 Phase 1-3）

---

*設計文件版本：v1.0*
*參考來源：SAP S/4HANA Fiori、Oracle Fusion PLM、InvenTree、AG Grid 官方文件*
*適用表單：13001SGIB_BOM（Wave 4 核心業務）*
