import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { menuGroups, type MenuGroup } from "../data/menu";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function MenuSection({
  group,
  collapsed,
  expanded,
  onToggle,
  onCloseMobile,
}: {
  group: MenuGroup;
  collapsed: boolean;
  expanded: boolean;
  onToggle: () => void;
  onCloseMobile: () => void;
}) {
  const location = useLocation();
  const hasActive = group.items.some((item) => item.path === location.pathname);

  if (collapsed) {
    return (
      <div style={{ marginBottom: "var(--space-2)" }}>
        {group.items.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) => (isActive ? "active" : "")}
            onClick={onCloseMobile}
            title={item.label}
          >
            <span className="nav-icon">{group.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </div>
    );
  }

  // 無標題群組（例如獨立的首頁）直接顯示連結，不顯示群組切換按鈕
  if (!group.label) {
    return (
      <div style={{ marginBottom: "var(--space-1)" }}>
        {group.items.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) => (isActive ? "active" : "")}
            onClick={onCloseMobile}
            title={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
              padding: "8px var(--space-3)",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </div>
    );
  }

  return (
    <div style={{ marginBottom: "var(--space-1)" }}>
      <button
        className="menu-group-toggle"
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
          width: "100%",
          padding: "8px var(--space-3)",
          background: "transparent",
          border: "none",
          color: hasActive ? "var(--accent-hover)" : "var(--text-secondary)",
          fontSize: "12px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.8px",
          cursor: "pointer",
          borderRadius: "var(--radius-md)",
          transition: "all var(--transition-fast)",
        }}
      >
        <span className="nav-icon">{group.icon}</span>
        <span style={{ flex: 1, textAlign: "left" }}>{group.label}</span>
        <span
          style={{
            transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform var(--transition-fast)",
            fontSize: "10px",
          }}
        >
          {"\u203A"}
        </span>
      </button>
      {expanded && (
        <div className="sidebar-submenu">
          {group.items.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={onCloseMobile}
              title={item.label}
              style={{
                padding: "8px var(--space-3)",
                fontSize: "13px",
              }}
            >
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const location = useLocation();
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const active = menuGroups.find((g) => g.items.some((i) => i.path === location.pathname));
    return active?.id ?? null;
  });

  const handleToggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={onCloseMobile}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 99,
          }}
        />
      )}
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      >
        <div className="sidebar-header">
          <div className="sidebar-logo">GIB</div>
          <span className="sidebar-title">保稅系統</span>
          <span className="version">v13</span>
        </div>

        <nav className="sidebar-nav">
          {menuGroups.map((group) => (
            <MenuSection
              key={group.id}
              group={group}
              collapsed={collapsed}
              expanded={expandedId === group.id && !!group.label}
              onToggle={() => handleToggle(group.id)}
              onCloseMobile={onCloseMobile}
            />
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="status-dot" />
          <span>系統就緒</span>
        </div>

        <button
          className="sidebar-toggle"
          onClick={onToggleCollapse}
          title={collapsed ? "展開" : "收合"}
        >
          {collapsed ? "\u203A" : "\u2039"}
        </button>
      </aside>
    </>
  );
}
