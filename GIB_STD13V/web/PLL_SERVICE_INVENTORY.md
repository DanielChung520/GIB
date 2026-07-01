##### PL/SQL → API/Service 盤點

## 分層架構

```
PLL (共用程式庫) ──→ Shared Utilities / Common Service
       │
DB Packages ──→ Service Layer + Repository
       │
Form Triggers ──→ Form-specific Validator / Middleware
```

## 一、PLL 共用程式庫（被 50+ 表單引用）

### Tier 1 — Core Shared Service（最優先搬移）

| PLL          | 程序/函數                               | 使用次數 | 對應 Service                          |
| ------------ | --------------------------------------- | -------- | ------------------------------------- |
| Stdlib70     | LOGIN_FORM                              | 93 forms | AuthService.login()                   |
| Stdlib70     | SET_BLOCK_PRIV                          | 94 forms | PermissionService.setPrivileges()     |
| Stdlib70     | SET_FUNC_PRIV                           | 94 forms | PermissionService.setFuncPrivileges() |
| Stdlib70     | ALERT_MESSAGE                           | 97 forms | NotificationService.alert()           |
| Stdlib70     | GET_FUNCTION_VERSION                    | 89 forms | AppService.getVersion()               |
| Stdlib70     | FRM_FILE                                | 81 forms | FileService                           |
| Stdlib70     | GET_CURRENT_FORM_PATH                   | 98 forms | AppService.getCurrentPath()           |
| Stdlib70     | GET_DIRECTORY_SEPARATOR                 | 98 forms | OSAdapter.getSeparator()              |
| Stdlib70     | SET_COL_POSITION                        | 91 forms | TablePreferenceService                |
| d2kwutil     | 216 個系統工具函數                      | 多表單   | OSAdapter / FileSystemService         |
| col_position | Set_Col_Position, Move_Left, Move_Right | 91+      | TablePreferenceService                |
| out_excel    | EXP_EXCEL                               | 11 forms | ExportService.toExcel()               |

### Tier 2 — 共用餐服務（30-50 個表單引用）

| 程序/函數                | 使用次數 | 對應 Service                                  |
| ------------------------ | -------- | --------------------------------------------- |
| CALL_CALENDAR            | 94 forms | DatePickerComponent（前端元件化，非後台 API） |
| CHOOSE_COLOR             | 73 forms | ColorPickerComponent（前端元件化）            |
| PRE_Q                    | 90 forms | QueryService.buildQuery()                     |
| ALERT_NOTE               | 84 forms | NotificationService.note()                    |
| CHECK_PACKAGE_FAILURE    | 30 forms | PackageValidationService                      |
| CLEAR_ALL_MASTER_DETAILS | 30 forms | MasterDetailService.clear()                   |
| QUERY_MASTER_DETAILS     | 30 forms | MasterDetailService.query()                   |
| STD_OPEN_FORM            | 30 forms | RouterService.navigate()                      |
| BUTTON_HELP              | 10 forms | HelpService                                   |

## 二、DB Packages（Store Procedure）

| Package                   | 用途            | 對應 Service          |
| ------------------------- | --------------- | --------------------- |
| BND_PROC                  | 主要業務程序    | BondedProcessService  |
| BND_BOM                   | BOM 管理        | BomService            |
| BND_CMMT_PROC             | 保稅貨品管理    | CommodityService      |
| BND_PHY_CACULATE          | 實地盤點計算    | InventoryCalcService  |
| BND_PROCESS               | 流程控制        | ProcessFlowService    |
| BND_LOOKUP                | 查詢對照表      | LookupService         |
| BND_UP_APPID              | 申請號管理      | AppIdService          |
| SC_LOOKUP                 | 系統對照表      | SysLookupService      |
| SC_PWD                    | 密碼管理        | AuthService           |
| SHOW_MSG                  | 訊息顯示        | NotificationService   |
| PROC                      | 通用程序        | GeneralProcessService |
| ITFC_LOOKUP / ITFC_IMPORT | 介面對照匯入    | ImportService         |
| ORACLE_ITFC               | Oracle ERP 介接 | ErpIntegrationService |

## 三、表單專用 Trigger（各表單獨立）

每個表單的 Trigger 含其專屬業務邏輯，對應到該表單的 API endpoint：

```
WHEN-VALIDATE-ITEM         → POST /api/xx/validate（Zod schema）
WHEN-NEW-FORM-INSTANCE     → 無（由 React Router 替代）
PRE-FORM                   → 頁面 init hook
POST-QUERY                 → API response transform
PRE-INSERT / PRE-UPDATE    → API middleware / service hook
KEY-EXIT                   → 無（瀏覽器關閉）
ON-ERROR / ON-MESSAGE      → 前端 ErrorHandler
```

## 四、API Route 規劃

```
/api/shared/          ← 公用共用服務（Tier 1）
  /auth                 AuthService
  /permission           PermissionService
  /notification         NotificationService
  /export               ExportService
  /file                 FileService
  /table-pref           TablePreferenceService
  /lookup               LookupService

/api/gib/             ← 保稅業務（Tier 2 + DB Packages）
  /bom                  BomService
  /proc                 BondedProcessService
  /commodity            CommodityService
  /inventory            InventoryCalcService
  /app-id               AppIdService

/api/{form}/           ← 表單專用（頁面子路由）
  /rls                   放行單 API
  /bom                   BOM API
  /deposit               保證金 API
  ...
```

## 五、搬遷優先序

1. **AuthService**（LOGIN_FORM + SC_PWD）— 第一優先，沒它不能用
2. **PermissionService**（SET_BLOCK_PRIV + SET_FUNC_PRIV）
3. **NotificationService**（ALERT_MESSAGE + ALERT_NOTE）
4. **LookupService**（PRE_Q + SC_LOOKUP + BND_LOOKUP）
5. **MasterDetailService**（QUERY_MASTER_DETAILS）
6. **ExportService**（EXP_EXCEL）
7. DB Packages（依業務優先度）
8. 各表單 trigger（隨畫面搬遷）
