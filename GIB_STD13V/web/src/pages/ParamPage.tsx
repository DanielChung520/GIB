import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface Parameter {
  id: number;
  paramCode: string;
  paramName: string;
  paramValue: string;
  paramDesc: string;
  paramType: string;
  effDate: string;
  expDate: string;
  status: string;
}

function genMockData(count: number): Parameter[] {
  const params = [
    { code: "COMPANY_ID", name: "公司代號", value: "10001", type: "系統", desc: "系統預設公司代號" },
    { code: "TAX_RATE", name: "營業稅率", value: "5", type: "財務", desc: "營業稅率 %" },
    { code: "DEF_WH", name: "預設倉庫", value: "WH01", type: "倉儲", desc: "預設倉庫代號" },
    { code: "PAGE_SIZE", name: "每頁筆數", value: "50", type: "系統", desc: "分頁顯示筆數" },
    { code: "BND_FLAG", name: "保稅標記", value: "Y", type: "保稅", desc: "預設保稅標記" },
    { code: "CURRENCY", name: "預設幣別", value: "TWD", type: "財務", desc: "系統預設幣別" },
    { code: "DATE_FORMAT", name: "日期格式", value: "YYYY-MM-DD", type: "系統", desc: "系統日期顯示格式" },
    { code: "DECIMAL_places", name: "小數位數", value: "2", type: "財務", desc: "金額小數位數" },
    { code: "MAX_UPLOAD_SIZE", name: "上傳大小限制", value: "10485760", type: "系統", desc: "檔案上傳大小限制(位元組)" },
    { code: "SESSION_TIMEOUT", name: "SESSION逾時", value: "1800", type: "系統", desc: "SESSION逾時秒數" },
    { code: "PWD_MIN_LEN", name: "密碼最小長度", value: "8", type: "系統", desc: "密碼最短長度" },
    { code: "MAX_LOGIN_FAIL", name: "最大登入失敗", value: "5", type: "系統", desc: "最大登入失敗次數" },
    { code: "WH_TOLERANCE", name: "倉儲容許差", value: "0.05", type: "倉儲", desc: "進耗存容許差比例" },
    { code: "DEF_PRICE_PREC", name: "單價精度", value: "4", type: "財務", desc: "單價小數位數" },
    { code: "AUTO_CLOSE_PRD", name: "自動結帳", value: "N", type: "財務", desc: "期間結束自動結帳" },
    { code: "BND_PERIOD_CNT", name: "保稅期間數", value: "12", type: "保稅", desc: "年度保稅期間數量" },
    { code: "DOC_NO_PREFIX", name: "單據前綴", value: "DOC", type: "系統", desc: "單據編號前綴" },
    { code: "WO_NO_PREFIX", name: "工單前綴", value: "WO", type: "系統", desc: "工單編號前綴" },
    { code: "APPROVAL_FLAG", name: "審核標記", value: "Y", type: "保稅", desc: "出庫需審核" },
    { code: "INV_ADJ_REASON", name: "庫存調整原因", value: "INV_ADJ", type: "倉儲", desc: "庫存調整預設原因" },
    { code: "DEF_LOC", name: "預設庫位", value: "LOC001", type: "倉儲", desc: "預設庫位代碼" },
    { code: "TAX_ID_FORMAT", name: "統編格式", value: "^[0-9]{8}$", type: "系統", desc: "統一編號正規表達式" },
    { code: "CURR_PRECISION", name: "幣別精度", value: "2", type: "財務", desc: "幣別金額精度" },
    { code: "DEF_EXCH_RATE", name: "預設匯率", value: "1.0", type: "財務", desc: "預設匯率值" },
    { code: "BND_START_MONTH", name: "保稅起始月", value: "1", type: "保稅", desc: "保稅年度起始月份" },
    { code: "MAIL_HOST", name: "郵件主機", value: "smtp.company.com", type: "系統", desc: "SMTP郵件主機" },
    { code: "MAIL_FROM", name: "發件人郵箱", value: "noreply@company.com", type: "系統", desc: "系統發送郵箱" },
    { code: "REPORT_PATH", name: "報表路徑", value: "/reports", type: "系統", desc: "報表存放路徑" },
    { code: "BACKUP_PATH", name: "備份路徑", value: "/backup", type: "系統", desc: "資料庫備份路徑" },
    { code: "ARCHIVE_DAYS", name: "歸檔天數", value: "365", type: "系統", desc: "日誌歸檔保留天數" },
  ];
  const data: Parameter[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % params.length;
    const p = params[idx];
    const year = 2024 + Math.floor((i - 1) / 12);
    const month = ((i - 1) % 12) + 1;
    data.push({
      id: i,
      paramCode: p.code,
      paramName: p.name,
      paramValue: p.value,
      paramDesc: p.desc,
      paramType: p.type,
      effDate: `${year}-${String(month).padStart(2, "0")}-01`,
      expDate: i % 4 === 0 ? `${year + 1}-${String(month).padStart(2, "0")}-01` : "",
      status: i % 7 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function ParamPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Parameter>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.paramCode.toLowerCase().includes(q) ||
        d.paramName.toLowerCase().includes(q) ||
        d.paramValue.toLowerCase().includes(q) ||
        d.paramType.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "paramCode");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", effDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: Parameter) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save parameter:", formData);
    setModalOpen(false);
    setFormData({});
  };

  const handleCloseModal = () => {
    setModalOpen(false);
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
            placeholder="搜尋參數代號、名稱、值..."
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
              <SortableTh active={sortField === "paramCode"} dir={sortDir} onClick={() => toggleSort("paramCode")}>參數代號</SortableTh>
              <SortableTh active={sortField === "paramName"} dir={sortDir} onClick={() => toggleSort("paramName")}>參數名稱</SortableTh>
              <SortableTh active={sortField === "paramValue"} dir={sortDir} onClick={() => toggleSort("paramValue")}>參數值</SortableTh>
              <SortableTh active={sortField === "paramDesc"} dir={sortDir} onClick={() => toggleSort("paramDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "paramType"} dir={sortDir} onClick={() => toggleSort("paramType")}>類型</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "expDate"} dir={sortDir} onClick={() => toggleSort("expDate")}>失效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.paramCode}</td>
                <td>{item.paramName}</td>
                <td>{item.paramValue}</td>
                <td>{item.paramDesc}</td>
                <td>{item.paramType}</td>
                <td>{item.effDate}</td>
                <td>{item.expDate || "—"}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background: "rgba(34, 197, 94, 0.15)",
                      color: "var(--success)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>
                  <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作"); }}><TrashIcon /></button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={9}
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
        title={formData.id ? "編輯參數" : "新增參數"}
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
            <label>參數代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.paramCode || ""}
              onChange={(e) => setFormData({ ...formData, paramCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>參數名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.paramName || ""}
              onChange={(e) => setFormData({ ...formData, paramName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>參數值</label>
            <input
              type="text"
              className="text-input"
              value={formData.paramValue || ""}
              onChange={(e) => setFormData({ ...formData, paramValue: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>類型</label>
            <select
              className="select-input"
              value={formData.paramType || "系統"}
              onChange={(e) => setFormData({ ...formData, paramType: e.target.value })}
            >
              <option value="系統">系統</option>
              <option value="財務">財務</option>
              <option value="倉儲">倉儲</option>
              <option value="保稅">保稅</option>
            </select>
          </div>
          <div className="form-group">
            <label>生效日</label>
            <input
              type="date"
              className="text-input"
              value={formData.effDate || ""}
              onChange={(e) => setFormData({ ...formData, effDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>失效日</label>
            <input
              type="date"
              className="text-input"
              value={formData.expDate || ""}
              onChange={(e) => setFormData({ ...formData, expDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>說明</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.paramDesc || ""}
              onChange={(e) => setFormData({ ...formData, paramDesc: e.target.value })}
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
