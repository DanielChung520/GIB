import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface Customer {
  id: number;
  custNo: string;
  custName: string;
  custShort: string;
  taxId: string;
  addr: string;
  tel: string;
  fax: string;
  contact: string;
  currency: string;
  status: string;
}

function genMockData(count: number): Customer[] {
  const companies = [
    { name: "鴻海精密工業股份有限公司", short: "鴻海" },
    { name: "台積電股份有限公司", short: "台積電" },
    { name: "聯發科技股份有限公司", short: "聯發科" },
    { name: "日月光半導體股份有限公司", short: "日月光" },
    { name: "廣達電腦股份有限公司", short: "廣達" },
  ];
  const cities = ["台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市"];
  const districts = ["中正區", "板橋區", "中壢區", "西屯區", "東區", "前鎮區"];
  const contacts = ["張經理", "李課長", "王主任", "陳小姐", "林先生"];
  const currencies = ["TWD", "USD", "EUR", "JPY", "CNY"];
  const statuses = ["啟用", "停用"];
  const data: Customer[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % companies.length;
    const taxIdNum = `${String(10000000 + i * 12345).padStart(8, "0")}`;
    const cityIdx = (i - 1) % cities.length;
    data.push({
      id: i,
      custNo: `C${String(i).padStart(3, "0")}`,
      custName: companies[idx].name,
      custShort: companies[idx].short,
      taxId: taxIdNum,
      addr: `${cities[cityIdx]}${districts[(i + 2) % districts.length]}`,
      tel: `0${2 + (i % 8)}-${String(1000 + i * 111).padStart(4, "0")}-${String(1000 + i * 11).padStart(4, "0")}`,
      fax: `0${2 + (i % 8)}-2268-${String(1000 + i).padStart(4, "0")}`,
      contact: contacts[(i - 1) % contacts.length],
      currency: currencies[(i - 1) % currencies.length],
      status: statuses[i % 5 === 0 ? 1 : 0],
    });
  }
  return data;
}

const mockData = genMockData(30);


export function CustomerPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Customer>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.custNo.toLowerCase().includes(q) ||
        d.custName.toLowerCase().includes(q) ||
        d.custShort.toLowerCase().includes(q) ||
        d.taxId.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "custNo");
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", currency: "TWD" });
    setModalOpen(true);
  };

  const handleEdit = (item: Customer) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save customer:", formData);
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", flexWrap: "wrap", gap: "var(--space-3)" }}>
        <h2 className="section-heading" style={{ marginBottom: 0 }}>客戶列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋客戶代號、名稱、統編..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增客戶</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "custNo"} dir={sortDir} onClick={() => toggleSort("custNo")}>客戶代號</SortableTh>
              <SortableTh active={sortField === "custName"} dir={sortDir} onClick={() => toggleSort("custName")}>客戶名稱</SortableTh>
              <SortableTh active={sortField === "custShort"} dir={sortDir} onClick={() => toggleSort("custShort")}>簡稱</SortableTh>
              <SortableTh active={sortField === "taxId"} dir={sortDir} onClick={() => toggleSort("taxId")}>統一編號</SortableTh>
              <SortableTh active={sortField === "addr"} dir={sortDir} onClick={() => toggleSort("addr")}>地址</SortableTh>
              <SortableTh active={sortField === "contact"} dir={sortDir} onClick={() => toggleSort("contact")}>聯絡人</SortableTh>
              <SortableTh active={sortField === "currency"} dir={sortDir} onClick={() => toggleSort("currency")}>幣別</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.custNo}</td>
                <td>{item.custName}</td>
                <td>{item.custShort}</td>
                <td>{item.taxId}</td>
                <td>{item.addr}</td>
                <td>{item.contact}</td>
                <td>{item.currency}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "啟用" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)", color: item.status === "啟用" ? "var(--success)" : "var(--danger)" }}>
                    {item.status}
                  </span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {filteredData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯客戶" : "新增客戶"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>客戶代號</label><input type="text" className="text-input" value={formData.custNo || ""} onChange={(e) => setFormData({ ...formData, custNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶名稱</label><input type="text" className="text-input" value={formData.custName || ""} onChange={(e) => setFormData({ ...formData, custName: e.target.value })} /></div>
          <div className="form-group"><label>簡稱</label><input type="text" className="text-input" value={formData.custShort || ""} onChange={(e) => setFormData({ ...formData, custShort: e.target.value })} /></div>
          <div className="form-group"><label>統一編號</label><input type="text" className="text-input" value={formData.taxId || ""} onChange={(e) => setFormData({ ...formData, taxId: e.target.value })} /></div>
          <div className="form-group"><label>電話</label><input type="text" className="text-input" value={formData.tel || ""} onChange={(e) => setFormData({ ...formData, tel: e.target.value })} /></div>
          <div className="form-group"><label>傳真</label><input type="text" className="text-input" value={formData.fax || ""} onChange={(e) => setFormData({ ...formData, fax: e.target.value })} /></div>
          <div className="form-group"><label>聯絡人</label><input type="text" className="text-input" value={formData.contact || ""} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} /></div>
          <div className="form-group"><label>幣別</label><select className="select-input" value={formData.currency || "TWD"} onChange={(e) => setFormData({ ...formData, currency: e.target.value })}><option value="TWD">TWD</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="JPY">JPY</option></select></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>地址</label><input type="text" className="text-input" value={formData.addr || ""} onChange={(e) => setFormData({ ...formData, addr: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
