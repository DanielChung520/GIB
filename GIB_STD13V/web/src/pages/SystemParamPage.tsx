import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface BndParameter {
  id: number;
  funName: string;
  columnName: string;
  columnValue: string;
  columnType: string;
  betweenSdate: string;
  currentUsed: "Y" | "N";
  description: string;
}

function genMockData(count: number): BndParameter[] {
  const params = [
    { fun: "07001SDIS_DPA", col: "APP_DATE", val: "SYSDATE", type: "DATE", desc: "申請日期預設值" },
    { fun: "07001SDIS_DPA", col: "CLOSE_FLAG", val: "N", type: "FLAG", desc: "結案標記預設值" },
    { fun: "10001SGIB_BEG", col: "BEG_YEAR", val: "2025", type: "NUMBER", desc: "期初年度" },
    { fun: "10001SGIB_TXN", col: "TXN_TYPE", val: "I", type: "TEXT", desc: "交易類型預設" },
    { fun: "SC_LOGIN", col: "PWD_EXPIRE_DAYS", val: "90", type: "NUMBER", desc: "密碼過期天數" },
    { fun: "SC_LOGIN", col: "MAX_LOGIN_FAIL", val: "5", type: "NUMBER", desc: "最大登入失敗次數" },
    { fun: "STD_BND_PARA", col: "QUERY_PAGE_SIZE", val: "50", type: "NUMBER", desc: "查詢每頁筆數" },
    { fun: "11001SGIB_CLV", col: "CLV_MONTH", val: "1", type: "NUMBER", desc: "結算月份" },
    { fun: "11001SGIB_CLV", col: "CLV_DAY", val: "25", type: "NUMBER", desc: "結算日" },
    { fun: "07001SDIS_DTRP", col: "AUTO_TRANS", val: "Y", type: "FLAG", desc: "自動轉出標記" },
    { fun: "10001SGIB_TXN", col: "DEF_WH", val: "WH01", type: "TEXT", desc: "預設倉庫" },
    { fun: "10001SGIB_TXN", col: "DEF_LOC", val: "LOC001", type: "TEXT", desc: "預設庫位" },
    { fun: "07001SDIS_DPA", col: "MAX_AMT", val: "9999999", type: "NUMBER", desc: "單筆最大金額" },
    { fun: "SC_LOGIN", col: "SESSION_TIMEOUT", val: "1800", type: "NUMBER", desc: "SESSION逾時秒數" },
    { fun: "SC_LOGIN", col: "PWD_MIN_LEN", val: "8", type: "NUMBER", desc: "密碼最小長度" },
    { fun: "STD_BND_PARA", col: "DATE_FORMAT", val: "YYYY-MM-DD", type: "TEXT", desc: "日期格式" },
    { fun: "STD_BND_PARA", col: "DECIMAL_PREC", val: "2", type: "NUMBER", desc: "小數位數" },
    { fun: "10001SGIB_BOM", col: "BOM_LEVEL_MAX", val: "10", type: "NUMBER", desc: "BOM最大層級" },
    { fun: "07001SGIB_CUS", col: "DEF_TAX_RATE", val: "5", type: "NUMBER", desc: "預設稅率" },
    { fun: "07001SGIB_CUS", col: "DEF_CURRENCY", val: "TWD", type: "TEXT", desc: "預設幣別" },
    { fun: "10001SMAC_MLV", col: "SCRAP_REASON_REQ", val: "Y", type: "FLAG", desc: "報廢需填原因" },
    { fun: "10001SOUT_DOCU", col: "AUTO_APPR", val: "N", type: "FLAG", desc: "委外自動核准" },
    { fun: "10001SOUT_KIT", col: "KIT_CONTROL", val: "Y", type: "FLAG", desc: "套件管理控制" },
    { fun: "07001SDIS_SPF", col: "RPT_FONT_SIZE", val: "12", type: "NUMBER", desc: "報表字體大小" },
    { fun: "SC_LOGIN", col: "LOGIN_MSG", val: "Welcome to GIB", type: "TEXT", desc: "登入訊息" },
    { fun: "STD_BND_PARA", col: "MAX_EXPORT_ROWS", val: "10000", type: "NUMBER", desc: "匯出最大筆數" },
    { fun: "10001SGIB_TXN", col: "NEGATIVE_ALLOW", val: "N", type: "FLAG", desc: "允許負庫存" },
    { fun: "07001SDIS_DEP", col: "DEP_CONTROL", val: "Y", type: "FLAG", desc: "存款管控" },
    { fun: "STD_BND_PARA", col: "LANG_CODE", val: "zh-TW", type: "TEXT", desc: "語言代碼" },
    { fun: "10001SGIB_INV", col: "LOT_TRACK", val: "Y", type: "FLAG", desc: "批號追溯" },
  ];
  const data: BndParameter[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % params.length;
    const p = params[idx];
    const year = 2024 + Math.floor((i - 1) / 20);
    const month = ((i - 1) % 12) + 1;
    data.push({
      id: i,
      funName: p.fun,
      columnName: p.col,
      columnValue: p.val,
      columnType: p.type,
      betweenSdate: i % 6 === 0 ? `${year}-${String(month).padStart(2, "0")}-01` : "",
      currentUsed: i % 8 === 0 ? "N" : "Y",
      description: p.desc,
    });
  }
  return data;
}
const mockData = genMockData(30);

export function SystemParamPage() {
  const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BndParameter | null>(null);
  const [formData, setFormData] = useState<Partial<BndParameter>>({});

  const filteredParams = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.funName.toLowerCase().includes(q) ||
        d.columnName.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.columnValue.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredParams, "funName");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ currentUsed: "Y", columnType: "TEXT" });
    setModalOpen(true);
  };

  const handleEdit = (item: BndParameter) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save param:", formData);
    setModalOpen(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="panel-fade">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-4)",
          flexWrap: "wrap",
          gap: "var(--space-3)",
        }}
      >
        <h2 className="section-heading" style={{ marginBottom: 0 }}>
          參數列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋功能名稱、欄位名稱、說明..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增參數
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "funName"} dir={sortDir} onClick={() => toggleSort("funName")}>功能名稱</SortableTh>
              <SortableTh active={sortField === "columnName"} dir={sortDir} onClick={() => toggleSort("columnName")}>欄位名稱</SortableTh>
              <SortableTh active={sortField === "columnValue"} dir={sortDir} onClick={() => toggleSort("columnValue")}>欄位值</SortableTh>
              <SortableTh active={sortField === "columnType"} dir={sortDir} onClick={() => toggleSort("columnType")}>型態</SortableTh>
              <SortableTh active={sortField === "currentUsed"} dir={sortDir} onClick={() => toggleSort("currentUsed")}>使用中</SortableTh>
              <SortableTh active={sortField === "description"} dir={sortDir} onClick={() => toggleSort("description")}>說明</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.funName}</td>
                <td>{item.columnName}</td>
                <td>{item.columnValue}</td>
                <td>{item.columnType}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.currentUsed === "Y"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(156, 163, 175, 0.15)",
                      color:
                        item.currentUsed === "Y"
                          ? "var(--success)"
                          : "var(--text-secondary)",
                    }}
                  >
                    {item.currentUsed === "Y" ? "使用中" : "停用"}
                  </span>
                </td>
                <td>{item.description}</td>
                <td>
                  <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作"); }}><TrashIcon /></button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: "center",
                    color: "var(--text-muted)",
                    padding: "var(--space-6)",
                  }}
                >
                  無資料
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: "var(--space-2)",
              padding: "var(--space-3) var(--space-4)",
              borderTop: "1px solid var(--border)",
              fontSize: "13px",
            }}
          >
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>
              共 {sortedData.length} 筆
            </span>
            <button
              className="btn-small"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              style={{ opacity: safePage <= 1 ? 0.4 : 1 }}
            >
              {"\u2039"}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className="btn-small"
                onClick={() => setCurrentPage(page)}
                style={{
                  background: page === safePage ? "var(--accent)" : undefined,
                  color: page === safePage ? "white" : undefined,
                  borderColor: page === safePage ? "var(--accent)" : undefined,
                  minWidth: "32px",
                  justifyContent: "center",
                }}
              >
                {page}
              </button>
            ))}
            <button
              className="btn-small"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}
            >
              {"\u203A"}
            </button>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingItem ? "編輯參數" : "新增參數"}
        onClose={handleCloseModal}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "var(--space-4)",
          }}
        >
          <div className="form-group">
            <label>功能名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.funName || ""}
              onChange={(e) => setFormData({ ...formData, funName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>欄位名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.columnName || ""}
              onChange={(e) => setFormData({ ...formData, columnName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>欄位值</label>
            <input
              type="text"
              className="text-input"
              value={formData.columnValue || ""}
              onChange={(e) => setFormData({ ...formData, columnValue: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>型態</label>
            <select
              className="select-input"
              value={formData.columnType || "TEXT"}
              onChange={(e) => setFormData({ ...formData, columnType: e.target.value })}
            >
              <option value="TEXT">文字 (TEXT)</option>
              <option value="NUMBER">數字 (NUMBER)</option>
              <option value="DATE">日期 (DATE)</option>
              <option value="FLAG">標記 (FLAG)</option>
            </select>
          </div>
          <div className="form-group">
            <label>使用中</label>
            <select
              className="select-input"
              value={formData.currentUsed || "Y"}
              onChange={(e) => setFormData({ ...formData, currentUsed: e.target.value as "Y" | "N" })}
            >
              <option value="Y">使用中 (Y)</option>
              <option value="N">停用 (N)</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label>說明</label>
            <input
              type="text"
              className="text-input"
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "var(--space-3)",
            marginTop: "var(--space-5)",
            justifyContent: "flex-end",
          }}
        >
          <button className="btn-secondary" onClick={handleCloseModal}>
            取消
          </button>
          <button className="btn-primary" onClick={handleSave}>
            儲存
          </button>
        </div>
      </Modal>
    </div>
  );
}
