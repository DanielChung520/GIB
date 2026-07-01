export function StubPage({ title, formId }: { title: string; formId: string }) {
  return (
    <div className="panel-fade">
      <div
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-8)",
          textAlign: "center",
          color: "var(--text-muted)",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "var(--space-4)" }}>\u25A4</div>
        <h2 style={{ fontSize: "18px", color: "var(--text-secondary)", marginBottom: "var(--space-2)" }}>
          {title}
        </h2>
        <p style={{ fontSize: "14px" }}>
          此畫面尚未實作（{formId}）
        </p>
        <p style={{ fontSize: "12px", marginTop: "var(--space-4)" }}>
          Route: {location.pathname}
        </p>
      </div>
    </div>
  );
}
