import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

interface DashboardStats {
  totalForms: number;
  extractedForms: number;
  modules: number;
  tables: number;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<string>("");
  const [stats] = useState<DashboardStats>({
    totalForms: 103,
    extractedForms: 103,
    modules: 8,
    tables: 45,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("gib-user");
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <p className="panel-subtitle">
            歡迎回來，{user || "使用者"} | GIB_STD13V 保稅系統
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalForms}</div>
          <div className="stat-label">總表單數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.extractedForms}</div>
          <div className="stat-label">已提取結構</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.modules}</div>
          <div className="stat-label">模組數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.tables}</div>
          <div className="stat-label">資料表數</div>
        </div>
      </div>

      <div
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-5)",
        }}
      >
        <h2
          className="section-heading"
          style={{ marginBottom: "var(--space-4)" }}
        >
          快速導航
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "var(--space-4)",
          }}
        >
          <div
            className="stat-card"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/period")}
          >
            <div className="stat-icon">{'\u25A3'}</div>
            <div className="stat-value" style={{ fontSize: "18px" }}>
              期間設定
            </div>
            <div className="stat-label">Period Setting</div>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: "var(--space-6)",
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-5)",
        }}
      >
        <h2
          className="section-heading"
          style={{ marginBottom: "var(--space-4)" }}
        >
          系統資訊
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "var(--space-3)",
            fontSize: "13px",
            color: "var(--text-secondary)",
          }}
        >
          <div>
            <strong style={{ color: "var(--text-primary)" }}>版本：</strong>
            GIB_STD13V
          </div>
          <div>
            <strong style={{ color: "var(--text-primary)" }}>資料庫：</strong>
            Oracle GIBSYS
          </div>
          <div>
            <strong style={{ color: "var(--text-primary)" }}>編碼：</strong>
            ZHT16BIG5
          </div>
          <div>
            <strong style={{ color: "var(--text-primary)" }}>遷移狀態：</strong>
            PoC 階段
          </div>
        </div>
      </div>
    </div>
  );
}
