import { useState, useCallback, useRef, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { useTheme } from "../hooks/useTheme";

const THEME_ICONS: Record<string, string> = {
  light: "\u2600",
  dark: "\u263E",
  system: "\u25D0",
};

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const { theme, setTheme } = useTheme();

  const cycleTheme = () => {
    const order: Array<"light" | "dark" | "system"> = ["light", "dark", "system"];
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]);
  };

  const pageInfo: Record<string, { title: string; sub: string }> = {
    "/": { title: "首頁", sub: "GIB_STD13V 保稅系統" },
    "/dis-prd": { title: "期間設定", sub: "保稅帳務管理" },
    "/dis-dpa": { title: "存款申請", sub: "保稅帳務管理" },
    "/dis-dtr": { title: "存款轉出", sub: "保稅帳務管理" },
    "/dis-dtrp": { title: "存款轉出明細", sub: "保稅帳務管理" },
    "/dis-spf020": { title: "存款報表", sub: "保稅帳務管理" },
    "/gib-beg": { title: "期初開帳", sub: "保稅帳務管理" },
    "/gib-txn": { title: "交易維護", sub: "保稅帳務管理" },
    "/gib-apu": { title: "核准作業", sub: "保稅帳務管理" },
    "/gib-clv": { title: "結算作業", sub: "保稅帳務管理" },
    "/std-para": { title: "功能維護", sub: "系統設置" },
    "/gib-bom": { title: "BOM 維護", sub: "基礎資料管理" },
    "/gib-bom-ai": { title: "BOM 智能工作站", sub: "基礎資料管理" },
    "/gib-bom-cq": { title: "BOM 查詢", sub: "基礎資料管理" },
    "/gib-end": { title: "月結作業", sub: "基礎資料管理" },
    "/gib-bmu": { title: "BOM 折合", sub: "基礎資料管理" },
    "/gib-prt": { title: "列印作業", sub: "基礎資料管理" },
    "/gib-prm": { title: "參數設定", sub: "基礎資料管理" },
    "/gib-cus": { title: "客戶資料", sub: "基礎資料管理" },
    "/gib-dad": { title: "資料匯入", sub: "基礎資料管理" },
    "/gib-dpt": { title: "部門設定", sub: "基礎資料管理" },
    "/gib-cur": { title: "幣別設定", sub: "基礎資料管理" },
    "/gib-pcm": { title: "成品料號", sub: "基礎資料管理" },
    "/gib-rsn": { title: "原因代碼", sub: "基礎資料管理" },
    "/gib-fcq": { title: "成品數量查詢", sub: "基礎資料管理" },
    "/gib-tax": { title: "稅則查詢", sub: "基礎資料管理" },
    "/gib-submit-job": { title: "批次工作提交", sub: "基礎資料管理" },
    "/gib-message": { title: "訊息查詢", sub: "基礎資料管理" },
    "/iep-etxn": { title: "出口交易", sub: "進出口" },
    "/iep-itxn": { title: "進口交易維護", sub: "進出口" },
    "/iep-txn": { title: "進口交易", sub: "進出口" },
    "/iep-pkg": { title: "包裝資料", sub: "進出口" },
    "/iep-inv": { title: "發票資料", sub: "進出口" },
    "/iep-mex": { title: "材料出口", sub: "進出口" },
    "/iep-mprd": { title: "材料產品", sub: "進出口" },
    "/iep-mtrx": { title: "材料交易", sub: "進出口" },
    "/mac-mci": { title: "機器設備資料", sub: "機器設備" },
    "/mac-mhq": { title: "機器異動", sub: "機器設備" },
    "/mac-mlv": { title: "機器報廢", sub: "機器設備" },
    "/mac-beg": { title: "機器期初", sub: "機器設備" },
    "/mac-msm": { title: "機器盤點", sub: "機器設備" },
    "/mac-msc": { title: "機器結算", sub: "機器設備" },
    "/mac-mts": { title: "機器統計", sub: "機器設備" },
    "/out-docu": { title: "委外文件", sub: "委外加工" },
    "/out-docu-app": { title: "委外申請", sub: "委外加工" },
    "/out-kit": { title: "套件管理", sub: "委外加工" },
    "/rls-rls": { title: "銷貨放行", sub: "銷貨放行" },
    "/rls-rla": { title: "放行核准", sub: "銷貨放行" },
    "/rls-rlsc": { title: "放行查詢", sub: "銷貨放行" },
    "/rls-rlsp": { title: "放行列印", sub: "銷貨放行" },
    "/rls-rlsq": { title: "放行數量查詢", sub: "銷貨放行" },
    "/rls-rlaq": { title: "核准查詢", sub: "銷貨放行" },
    "/ssc-sfun": { title: "功能權限", sub: "系統設置" },
    "/ssc-schema": { title: "資料庫 Schema", sub: "系統設置" },
    "/ssc-copy": { title: "資料複製", sub: "系統設置" },
  };

  const info = pageInfo[location.pathname] || { title: "", sub: "" };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        avatarRef.current &&
        !avatarRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("gib-user");
    localStorage.removeItem("gib-server");
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="top-header">
      <div className="top-header-title">
        <h1>{info.title}</h1>
        {info.sub && <span className="top-header-sub">{info.sub}</span>}
      </div>
      <div className="top-header-actions">
        <button
          className="theme-toggle"
          onClick={cycleTheme}
          title={`主題: ${theme === "light" ? "淺色" : theme === "dark" ? "深色" : "隨系統"}`}
        >
          <span>{THEME_ICONS[theme]}</span>
        </button>
        <span className="avatar-username">{localStorage.getItem("gib-user-name") || ""}</span>
        <button
          ref={avatarRef}
          className="avatar-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <div className="avatar-circle">
            <span>{(localStorage.getItem("gib-user-name") || "用").charAt(0)}</span>
          </div>
        </button>
        {menuOpen && (
          <div ref={menuRef} className="avatar-dropdown">
            <div className="dropdown-item">
              <span className="dropdown-icon">\u263A</span>
              <span>我的賬號</span>
            </div>
            <div className="dropdown-divider" />
            <div className="dropdown-item" onClick={handleLogout}>
              <span className="dropdown-icon">\u2192</span>
              <span>退出賬號</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleCollapse = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  return (
    <div className="app-container">
      {!mobileOpen && (
        <button
          className="mobile-menu-btn"
          style={{ position: "fixed", top: "8px", left: "8px", zIndex: 200 }}
          onClick={() => setMobileOpen(true)}
        >
          {"\u2630"}
        </button>
      )}
      {mobileOpen && (
        <button
          className="mobile-menu-btn"
          style={{ position: "fixed", top: "8px", left: "8px", zIndex: 200 }}
          onClick={() => setMobileOpen(false)}
        >
          {"\u2715"}
        </button>
      )}

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={handleCloseMobile}
      />

      <main className="main-content">
        <Header />
        <div className="panel-area">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
