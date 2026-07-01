import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api/config";

export function LoginPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [server, setServer] = useState("GIBSYS");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiPost<{ token: string; user: { userId: string; userName: string } }>(
        "/shared/auth/login",
        { userId, password }
      );
      localStorage.setItem("gib-user", res.user.userId);
      localStorage.setItem("gib-user-name", res.user.userName);
      localStorage.setItem("gib-server", server);
      localStorage.setItem("gib-token", res.token);
      navigate("/");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">GIB</div>
          <h1 className="login-title">保稅系統登入</h1>
          <p className="login-subtitle">GIB_STD13V Bonded Warehouse System</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="server">資料庫伺服器</label>
            <select
              id="server"
              className="select-input"
              value={server}
              onChange={(e) => setServer(e.target.value)}
            >
              <option value="GIBSYS">GIBSYS</option>
              <option value="GIBTEST">GIBTEST</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="userId">使用者代號</label>
            <input
              id="userId"
              type="text"
              className="text-input"
              placeholder="請輸入使用者代號"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">密碼</label>
            <input
              id="password"
              type="password"
              className="text-input"
              placeholder="請輸入密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div
              style={{
                color: "var(--danger)",
                fontSize: "13px",
                marginBottom: "var(--space-3)",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? "登入中..." : "登入"}
          </button>
        </form>

        <div className="login-footer">
          <p>STD13V | Oracle Forms Migration PoC</p>
        </div>
      </div>
    </div>
  );
}
