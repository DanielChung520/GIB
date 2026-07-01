export interface MenuItem {
  id: string;
  path: string;
  label: string;
}

export interface MenuGroup {
  id: string;
  label: string;
  icon: string;
  items: MenuItem[];
}

export const menuGroups: MenuGroup[] = [
  {
    id: "dashboard",
    label: "",
    icon: "",
    items: [
      { id: "dashboard", path: "/", label: "首頁" },
    ],
  },
  {
    id: "dis",
    label: "保稅帳務管理",
    icon: "\uD83D\uDCCA",
    items: [
      { id: "dis-prd", path: "/dis-prd", label: "期間設定" },
      { id: "dis-dpa", path: "/dis-dpa", label: "存款申請" },
      { id: "dis-dtr", path: "/dis-dtr", label: "存款轉出" },
      { id: "dis-dtrp", path: "/dis-dtrp", label: "存款轉出明細" },
      { id: "dis-spf020", path: "/dis-spf020", label: "存款報表" },
      { id: "gib-beg", path: "/gib-beg", label: "期初開帳" },
      { id: "gib-txn", path: "/gib-txn", label: "交易維護" },
      { id: "gib-apu", path: "/gib-apu", label: "核准作業" },
      { id: "gib-clv", path: "/gib-clv", label: "結算作業" },
    ],
  },
  {
    id: "gib",
    label: "基礎資料管理",
    icon: "\uD83D\uDCCB",
    items: [
      { id: "gib-bom", path: "/gib-bom", label: "BOM 維護（遺留）" },
      { id: "gib-bom-ai", path: "/gib-bom-ai", label: "🤖 BOM 智能工作站" },
      { id: "gib-bom-cq", path: "/gib-bom-cq", label: "BOM 查詢" },
      { id: "gib-end", path: "/gib-end", label: "月結作業" },
      { id: "gib-bmu", path: "/gib-bmu", label: "BOM 折合" },
      { id: "gib-prt", path: "/gib-prt", label: "列印作業" },
      { id: "gib-prm", path: "/gib-prm", label: "參數設定" },
      { id: "gib-cus", path: "/gib-cus", label: "客戶資料" },
      { id: "gib-dad", path: "/gib-dad", label: "資料匯入" },
      { id: "gib-dpt", path: "/gib-dpt", label: "部門設定" },
      { id: "gib-cur", path: "/gib-cur", label: "幣別設定" },
      { id: "gib-pcm", path: "/gib-pcm", label: "成品料號" },
      { id: "gib-rsn", path: "/gib-rsn", label: "原因代碼" },
      { id: "gib-fcq", path: "/gib-fcq", label: "成品數量查詢" },
      { id: "gib-tax", path: "/gib-tax", label: "稅則查詢" },
    ],
  },
  {
    id: "iep",
    label: "進出口",
    icon: "\uD83D\uDEA2",
    items: [
      { id: "iep-txn", path: "/iep-txn", label: "進口交易" },
      { id: "iep-itxn", path: "/iep-itxn", label: "進口交易維護" },
      { id: "iep-etxn", path: "/iep-etxn", label: "出口交易" },
      { id: "iep-pkg", path: "/iep-pkg", label: "包裝資料" },
      { id: "iep-inv", path: "/iep-inv", label: "發票資料" },
      { id: "iep-mex", path: "/iep-mex", label: "材料出口" },
      { id: "iep-mprd", path: "/iep-mprd", label: "材料產品" },
      { id: "iep-mtrx", path: "/iep-mtrx", label: "材料交易" },
    ],
  },
  {
    id: "mac",
    label: "機器設備",
    icon: "\uD83C\uDFED",
    items: [
      { id: "mac-beg", path: "/mac-beg", label: "機器期初" },
      { id: "mac-mci", path: "/mac-mci", label: "機器設備資料" },
      { id: "mac-mhq", path: "/mac-mhq", label: "機器異動" },
      { id: "mac-mlv", path: "/mac-mlv", label: "機器報廢" },
      { id: "mac-msm", path: "/mac-msm", label: "機器盤點" },
      { id: "mac-msc", path: "/mac-msc", label: "機器結算" },
      { id: "mac-mts", path: "/mac-mts", label: "機器統計" },
    ],
  },
  {
    id: "out",
    label: "委外加工",
    icon: "\uD83D\uDD27",
    items: [
      { id: "out-docu", path: "/out-docu", label: "委外文件" },
      { id: "out-docu-app", path: "/out-docu-app", label: "委外申請" },
      { id: "out-kit", path: "/out-kit", label: "套件管理" },
    ],
  },
  {
    id: "rls",
    label: "銷貨放行",
    icon: "\u2705",
    items: [
      { id: "rls-rls", path: "/rls-rls", label: "銷貨放行" },
      { id: "rls-rla", path: "/rls-rla", label: "放行核准" },
      { id: "rls-rlsc", path: "/rls-rlsc", label: "放行查詢" },
      { id: "rls-rlsp", path: "/rls-rlsp", label: "放行列印" },
      { id: "rls-rlsq", path: "/rls-rlsq", label: "放行數量查詢" },
      { id: "rls-rlaq", path: "/rls-rlaq", label: "核准查詢" },
    ],
  },
  {
    id: "sys",
    label: "系統設置",
    icon: "\u2699\uFE0F",
    items: [
      { id: "std-para", path: "/std-para", label: "功能維護" },
      { id: "ssc-sfun", path: "/ssc-sfun", label: "功能權限" },
    ],
  },
];
