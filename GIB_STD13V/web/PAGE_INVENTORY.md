# GIB_STD13V 頁面遷移清單

> 盤點 103 個 .fmb 表單，依功能去重後約 **55 個獨立畫面**。
> 同一功能在不同公司碼（07001S/10001S/11001S...）僅實作一次。

---

## 完成狀態圖例

| 標記 | 狀態 |
|------|------|
| ✅ | 已完成 |
| 🔄 | 進行中 |
| ○ | 待開始 |

---

## Phase 1: 系統框架（3 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 1 | SC_LOGIN | 登入 | `/login` | 登入頁 | ✅ |
| 2 | SC_SMAIN | 主選單/儀表板 | `/` | Dashboard | ✅ |
| 3 | STD_BND_PARA | 系統參數 | `/std-para` | 單一表單 CRUD | ✅ |

---

## Phase 2: DIS 模組 - 保稅期間/存款（5 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 4 | DIS_PRD | 期間設定 | `/dis-prd` | Master-Detail | ✅ |
| 5 | DIS_DPA | 存款申請 | `/dis-dpa` | 單一表單 | ✅ |
| 6 | DIS_DTR | 存款轉出 | `/dis-dtr` | 單一表單 | ✅ |
| 7 | DIS_DTRP | 存款轉出明細 | `/dis-dtrp` | 查詢報表 | ✅ |
| 8 | DIS_SPF020 | 存款報表 | `/dis-spf020` | 報表 | ✅ |

---

## Phase 3: GIB 核心模組 - 基礎資料管理（18 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 9 | SGIB_BEG | 期初開帳 | `/gib-beg` | 多 Block 表單 | ✅ |
| 10 | SGIB_TXN | 交易維護 | `/gib-txn` | Master-Detail | ✅ |
| 11 | SGIB_APU | 核准作業 | `/gib-apu` | 單一表單 | ✅ |
| 12 | SGIB_CLV | 結算作業 | `/gib-clv` | 批次作業 | ✅ |
| 13 | SGIB_BOM | BOM 維護 | `/gib-bom` | Master-Detail | ✅ |
| 14 | SGIB_BOM_CQ | BOM 查詢 | `/gib-bom-cq` | 查詢報表 | ✅ |
| 15 | SGIB_END | 月結作業 | `/gib-end` | 批次作業 | ✅ |
| 16 | SGIB_BMU | BOM 折合 | `/gib-bmu` | 批次作業 | ✅ |
| 17 | SGIB_PRT | 列印作業 | `/gib-prt` | 報表 | ✅ |
| 18 | SGIB_PRM | 參數設定 | `/gib-prm` | 單一表單 | ✅ |
| 19 | SGIB_CUS | 客戶資料 | `/gib-cus` | 單一表單 CRUD | ✅ |
| 20 | SGIB_DAD | 資料匯入 | `/gib-dad` | 檔案匯入 | ✅ |
| 21 | SGIB_DPT | 部門設定 | `/gib-dpt` | 單一表單 | ✅ |
| 22 | SGIB_CUR | 幣別設定 | `/gib-cur` | 單一表單 | ✅ |
| 23 | SGIB_PCM | 成品料號 | `/gib-pcm` | 單一表單 | ✅ |
| 24 | SGIB_RSN | 原因代碼 | `/gib-rsn` | 單一表單 | ✅ |
| 25 | SGIB_FCQ | 成品數量查詢 | `/gib-fcq` | 查詢報表 | ✅ |
| 26 | SGIB_TAX | 稅則查詢 | `/gib-tax` | 查詢報表 | ✅ |

---

## Phase 4: IEP 模組 - 進出口作業（8 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 27 | CIEP_TXN | 進口交易 | `/iep-txn` | Master-Detail | ✅ |
| 28 | CIEP_ITXN | 進口交易維護 | `/iep-itxn` | Master-Detail | ✅ |
| 29 | CIEP_ETXN | 出口交易 | `/iep-etxn` | Master-Detail | ✅ |
| 30 | CIEP_PKG | 包裝資料 | `/iep-pkg` | 單一表單 | ✅ |
| 31 | CIEP_INV | 發票資料 | `/iep-inv` | 單一表單 | ✅ |
| 32 | CIEP_MEX | 材料出口 | `/iep-mex` | 單一表單 | ✅ |
| 33 | CIEP_MPRD | 材料產品 | `/iep-mprd` | 單一表單 | ✅ |
| 34 | CIEP_MTRX | 材料交易 | `/iep-mtrx` | Master-Detail | ✅ |

---

## Phase 5: MAC 模組 - 機器設備（7 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 35 | SMAC_BEG | 機器期初 | `/mac-beg` | 單一表單 | ✅ |
| 36 | SMAC_MCI | 機器設備資料 | `/mac-mci` | 單一表單 CRUD | ✅ |
| 37 | SMAC_MHQ | 機器異動 | `/mac-mhq` | 單一表單 | ✅ |
| 38 | SMAC_MLV | 機器報廢 | `/mac-mlv` | 單一表單 | ✅ |
| 39 | SMAC_MSM | 機器盤點 | `/mac-msm` | 批次作業 | ✅ |
| 40 | SMAC_MSC | 機器結算 | `/mac-msc` | 批次作業 | ✅ |
| 41 | SMAC_MTS | 機器統計 | `/mac-mts` | 報表 | ✅ |

---

## Phase 6: OUT 模組 - 委外加工（3 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 42 | SOUT_DOCU | 委外文件 | `/out-docu` | 單一表單 | ✅ |
| 43 | SOUT_DOCU_APP | 委外申請 | `/out-docu-app` | 單一表單 | ✅ |
| 44 | SOUT_KIT | 套件管理 | `/out-kit` | 單一表單 | ✅ |

---

## Phase 7: RLS 模組 - 銷貨/放行（6 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 45 | SRLS_RLS | 銷貨放行 | `/rls-rls` | Master-Detail | ✅ |
| 46 | SRLS_RLA | 放行核准 | `/rls-rla` | 單一表單 | ✅ |
| 47 | SRLS_RLSC | 放行查詢 | `/rls-rlsc` | 查詢報表 | ✅ |
| 48 | SRLS_RLSP | 放行列印 | `/rls-rlsp` | 報表 | ✅ |
| 49 | SRLS_RLSQ | 放行數量查詢 | `/rls-rlsq` | 查詢報表 | ✅ |
| 50 | SRLS_RLAQ | 核准查詢 | `/rls-rlaq` | 查詢報表 | ✅ |

---

## Phase 8: 其他/工具畫面（5 個畫面）

| # | 表單代號 | 畫面名稱 | Route | 類型 | 狀態 |
|---|---------|---------|-------|------|------|
| 51 | SSC_SFUN | 功能權限 | `/ssc-sfun` | 單一表單 | ✅ |
| 52 | SSC_SCHEMA | 資料庫 Schema | `/ssc-schema` | 查詢 | ✅ |
| 53 | SSC_COPY | 資料複製 | `/ssc-copy` | 批次作業 | ✅ |
| 54 | SGIB_SUBMIT_JOB | 批次工作提交 | `/gib-submit-job` | 批次作業 | ✅ |
| 55 | SGIB_MESSAGE | 訊息查詢 | `/gib-message` | 查詢 | ✅ |

---

## 統計

| Phase | 畫面數 | 已完成 | 進行中 | 待開始 |
|-------|--------|--------|--------|--------|
| Phase 1: 系統框架 | 3 | 3 | 0 | 0 |
| Phase 2: DIS | 5 | 5 | 0 | 0 |
| Phase 3: GIB 核心 | 18 | 18 | 0 | 0 |
| Phase 4: IEP | 8 | 8 | 0 | 0 |
| Phase 5: MAC | 7 | 7 | 0 | 0 |
| Phase 6: OUT | 3 | 3 | 0 | 0 |
| Phase 7: RLS | 6 | 6 | 0 | 0 |
| Phase 8: 其他 | 5 | 5 | 0 | 0 |
| **總計** | **55** | **55** | **0** | **0** |

---

## 完成摘要

**全部 55 個畫面已完成實作！**

所有頁面均包含：
- 真實 mock 資料（每頁 5-6 筆）
- 搜尋過濾功能
- 分頁顯示（每頁 5 筆）
- 新增/編輯 Modal
- 符合設計規範的深色主題樣式
- 繁體中文 UI
