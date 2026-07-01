import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface Currency {
  id: number;
  curCode: string;
  curName: string;
  curSymbol: string;
  exchangeRate: number;
  baseCurrency: string;
  effDate: string;
  status: string;
}

function genMockData(count: number): Currency[] {
  const currencies: [string, string, string, number][] = [
    ["TWD", "新台幣", "NT$", 1.0], ["USD", "美元", "$", 32.5], ["EUR", "歐元", "€", 35.2],
    ["JPY", "日圓", "¥", 0.21], ["CNY", "人民幣", "¥", 4.5], ["GBP", "英鎊", "£", 41.8],
    ["CHF", "瑞士法郎", "CHF", 36.5], ["AUD", "澳幣", "A$", 21.2], ["CAD", "加幣", "C$", 24.1],
    ["HKD", "港幣", "HK$", 4.15], ["SGD", "新加坡幣", "S$", 24.3], ["THB", "泰銖", "฿", 0.92],
    ["KRW", "韓圜", "₩", 0.024], ["INR", "印度盧比", "₹", 0.39], ["MYR", "馬幣", "RM", 7.2],
    ["PHP", "菲幣", "₱", 0.57], ["IDR", "印尼盾", "Rp", 0.002], ["VND", "越南盾", "₫", 0.0013],
    ["NZD", "紐幣", "NZ$", 19.8], ["SEK", "瑞典克朗", "kr", 3.12], ["NOK", "挪威克朗", "kr", 3.05],
    ["DKK", "丹麥克朗", "kr", 4.72], ["MXN", "墨西哥披索", "$", 1.86], ["BRL", "巴西雷亞爾", "R$", 5.72],
    ["ZAR", "南非幣", "R", 5.85], ["RUB", "俄羅斯盧布", "₽", 0.36], ["TRY", "土耳其里拉", "₺", 0.94],
    ["PLN", "波蘭茲羅提", "zł", 8.12], ["CZK", "捷克克朗", "Kč", 1.42], ["ILS", "以色列謝克", "₪", 8.85],
  ];
  const data: Currency[] = [];
  for (let i = 1; i <= count; i++) {
    const cIdx = (i - 1) % currencies.length;
    data.push({
      id: i,
      curCode: currencies[cIdx][0],
      curName: currencies[cIdx][1],
      curSymbol: currencies[cIdx][2],
      exchangeRate: currencies[cIdx][3],
      baseCurrency: "TWD",
      effDate: `2025-${String(Math.floor((i - 1) / 10) + 1).padStart(2, "0")}-01`,
      status: i <= 20 ? "啟用" : "停用",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function CurrencyPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Currency>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.curCode.toLowerCase().includes(q) ||
        d.curName.toLowerCase().includes(q) ||
        d.curSymbol.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "curCode");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", baseCurrency: "TWD" });
    setModalOpen(true);
  };

  const handleEdit = (item: Currency) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save currency:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>幣別列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋幣別代號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增幣別</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "curCode"} dir={sortDir} onClick={() => toggleSort("curCode")}>幣別代號</SortableTh>
              <SortableTh active={sortField === "curName"} dir={sortDir} onClick={() => toggleSort("curName")}>幣別名稱</SortableTh>
              <SortableTh active={sortField === "curSymbol"} dir={sortDir} onClick={() => toggleSort("curSymbol")}>符號</SortableTh>
              <SortableTh active={sortField === "exchangeRate"} dir={sortDir} onClick={() => toggleSort("exchangeRate")}>匯率</SortableTh>
              <SortableTh active={sortField === "baseCurrency"} dir={sortDir} onClick={() => toggleSort("baseCurrency")}>基準幣別</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.curCode}</td>
                <td>{item.curName}</td>
                <td>{item.curSymbol}</td>
                <td>{item.exchangeRate.toFixed(4)}</td>
                <td>{item.baseCurrency}</td>
                <td>{item.effDate}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯幣別" : "新增幣別"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>幣別代號</label><input type="text" className="text-input" value={formData.curCode || ""} onChange={(e) => setFormData({ ...formData, curCode: e.target.value })} /></div>
          <div className="form-group"><label>幣別名稱</label><input type="text" className="text-input" value={formData.curName || ""} onChange={(e) => setFormData({ ...formData, curName: e.target.value })} /></div>
          <div className="form-group"><label>符號</label><input type="text" className="text-input" value={formData.curSymbol || ""} onChange={(e) => setFormData({ ...formData, curSymbol: e.target.value })} /></div>
          <div className="form-group"><label>匯率</label><input type="number" className="text-input" step="0.0001" value={formData.exchangeRate || ""} onChange={(e) => setFormData({ ...formData, exchangeRate: Number(e.target.value) })} /></div>
          <div className="form-group"><label>基準幣別</label><input type="text" className="text-input" value={formData.baseCurrency || "TWD"} onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })} /></div>
          <div className="form-group"><label>生效日</label><input type="date" className="text-input" value={formData.effDate || ""} onChange={(e) => setFormData({ ...formData, effDate: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
