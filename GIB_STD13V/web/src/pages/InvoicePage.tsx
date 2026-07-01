import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface Invoice {
  id: number;
  invNo: string;
  appNo: string;
  poNo: string;
  rlsNo: string;
  shipTo: string;
  shipToName: string;
  shipToAdd: string;
  billTo: string;
  billToName: string;
  billToAdd: string;
  attn: string;
  tel: string;
  fax: string;
  shipBy: string;
  paymentTerm: string;
  tradeTerm: string;
  currency: string;
  etaDate: string;
  keyinDate: string;
  status: string;
  bndFlag: string;
  numSum: number;
  remark: string;
}

function genMockData(): Invoice[] {
  const shipTos = [
    { code: "WH01", name: "保稅倉一", add: "桃園市龜山區" },
    { code: "WH02", name: "保稅倉二", add: "台中市西屯區" },
    { code: "WH03", name: "保稅倉三", add: "新竹市東區" },
    { code: "CUST01", name: "瑞儀光電", add: "台北市中正區" },
    { code: "CUST03", name: "台揚科技", add: "新竹市東區" },
    { code: "CUST06", name: "友達光電", add: "台南市南區" },
  ];
  const billTos = [
    { code: "SUP01", name: "康寧玻璃", add: "美國紐約州" },
    { code: "SUP02", name: "默克光電", add: "德國達姆施塔特" },
    { code: "SUP03", name: "晶電股份", add: "新竹市東區" },
    { code: "SUP04", name: "日東電工", add: "日本大阪" },
    { code: "SUP05", name: "三星電機", add: "韓國水原市" },
    { code: "CUST01", name: "瑞儀光電", add: "台北市中正區" },
  ];
  const attns = ["王小明", "李小華", "張大山", "陳小美", "林大明"];
  const shipBys = ["海運", "空運", "快遞", "陸運"];
  const paymentTerms = ["T/T 60天", "L/C 90天", "T/T 30天", "O/A 120天"];
  const tradeTerms = ["FOB", "CIF", "EXW", "DDP"];
  const currencies = ["USD", "USD", "USD", "EUR", "JPY"];
  const statuses = ["已開立", "待確認", "已作廢"];
  const bndFlags = ["Y", "Y", "Y", "N"];
  const remarks = ["", "緊急採購", "LED 晶片大量採購", "長約分批出貨", "新品開發"];
  return Array.from({ length: 30 }, (_, i) => {
    const year = 2024 + Math.floor(i / 15);
    const month = (i % 12) + 1;
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    const etaDate = `${year}-${String(month).padStart(2, "0")}-${day}`;
    const keyinDay = String(Math.floor(Math.random() * 5) + 1).padStart(2, "0");
    const keyinDate = `${year}-${String(month).padStart(2, "0")}-${keyinDay}`;
    const shipTo = shipTos[i % shipTos.length];
    const billTo = billTos[i % billTos.length];
    return {
      id: i + 1,
      invNo: `INV-${String.fromCharCode(65 + (i % 3))}${String(i + 1).padStart(3, "0")}`,
      appNo: `${i % 2 === 0 ? "EXP" : "IMP"}${year}${String(month).padStart(2, "0")}${String(i + 1).padStart(3, "0")}`,
      poNo: `PO-${year}-${String(i + 1).padStart(3, "0")}`,
      rlsNo: i % 4 === 0 ? `RLS${String(i + 1).padStart(3, "0")}` : "",
      shipTo: shipTo.code,
      shipToName: shipTo.name,
      shipToAdd: shipTo.add,
      billTo: billTo.code,
      billToName: billTo.name,
      billToAdd: billTo.add,
      attn: attns[i % attns.length],
      tel: `02-${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
      fax: `02-${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
      shipBy: shipBys[i % shipBys.length],
      paymentTerm: paymentTerms[i % paymentTerms.length],
      tradeTerm: tradeTerms[i % tradeTerms.length],
      currency: currencies[i % currencies.length],
      etaDate,
      keyinDate,
      status: statuses[i % statuses.length],
      bndFlag: bndFlags[i % bndFlags.length],
      numSum: Math.floor(Math.random() * 20) + 1,
      remark: remarks[i % remarks.length],
    };
  });
}

const mockData = genMockData();


export function InvoicePage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Invoice>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.invNo.toLowerCase().includes(q) ||
        d.appNo.toLowerCase().includes(q) ||
        d.poNo.toLowerCase().includes(q) ||
        d.shipToName.toLowerCase().includes(q) ||
        d.billToName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "invNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待確認", keyinDate: new Date().toISOString().split("T")[0], currency: "USD", bndFlag: "Y" });
    setModalOpen(true);
  };

  const handleEdit = (item: Invoice) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save invoice:", formData);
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
          發票列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋發票號、申請號、PO、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增發票
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "poNo"} dir={sortDir} onClick={() => toggleSort("poNo")}>PO 號</SortableTh>
              <SortableTh active={sortField === "rlsNo"} dir={sortDir} onClick={() => toggleSort("rlsNo")}>放行號</SortableTh>
              <SortableTh active={sortField === "shipToName"} dir={sortDir} onClick={() => toggleSort("shipToName")}>收貨人</SortableTh>
              <SortableTh active={sortField === "billToName"} dir={sortDir} onClick={() => toggleSort("billToName")}>付款人</SortableTh>
              <SortableTh active={sortField === "currency"} dir={sortDir} onClick={() => toggleSort("currency")}>幣別</SortableTh>
              <SortableTh active={sortField === "tradeTerm"} dir={sortDir} onClick={() => toggleSort("tradeTerm")}>貿易條件</SortableTh>
              <SortableTh active={sortField === "etaDate"} dir={sortDir} onClick={() => toggleSort("etaDate")}>預計到港</SortableTh>
              <SortableTh active={sortField === "numSum"} dir={sortDir} onClick={() => toggleSort("numSum")}>件數</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.invNo}</td>
                <td>{item.appNo}</td>
                <td>{item.poNo}</td>
                <td>{item.rlsNo || "—"}</td>
                <td>{item.shipToName}</td>
                <td>{item.billToName}</td>
                <td>{item.currency}</td>
                <td>{item.tradeTerm}</td>
                <td>{item.etaDate}</td>
                <td>{item.numSum}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已開立"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已開立"
                          ? "var(--success)"
                          : "var(--warning)",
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
                  colSpan={12}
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
              共 {filteredData.length} 筆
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
        title={formData.id ? "編輯發票" : "新增發票"}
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
            <label>發票號</label>
            <input
              type="text"
              className="text-input"
              value={formData.invNo || ""}
              onChange={(e) => setFormData({ ...formData, invNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>申請號</label>
            <input
              type="text"
              className="text-input"
              value={formData.appNo || ""}
              onChange={(e) => setFormData({ ...formData, appNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>PO 號</label>
            <input
              type="text"
              className="text-input"
              value={formData.poNo || ""}
              onChange={(e) => setFormData({ ...formData, poNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>放行號</label>
            <input
              type="text"
              className="text-input"
              value={formData.rlsNo || ""}
              onChange={(e) => setFormData({ ...formData, rlsNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>收貨人代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.shipTo || ""}
              onChange={(e) => setFormData({ ...formData, shipTo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>收貨人名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.shipToName || ""}
              onChange={(e) => setFormData({ ...formData, shipToName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>付款人代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.billTo || ""}
              onChange={(e) => setFormData({ ...formData, billTo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>付款人名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.billToName || ""}
              onChange={(e) => setFormData({ ...formData, billToName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>聯絡人</label>
            <input
              type="text"
              className="text-input"
              value={formData.attn || ""}
              onChange={(e) => setFormData({ ...formData, attn: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>幣別</label>
            <select
              className="select-input"
              value={formData.currency || "USD"}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="JPY">JPY</option>
              <option value="TWD">TWD</option>
            </select>
          </div>
          <div className="form-group">
            <label>貿易條件</label>
            <select
              className="select-input"
              value={formData.tradeTerm || "FOB"}
              onChange={(e) => setFormData({ ...formData, tradeTerm: e.target.value })}
            >
              <option value="FOB">FOB</option>
              <option value="CIF">CIF</option>
              <option value="EXW">EXW</option>
              <option value="DDP">DDP</option>
            </select>
          </div>
          <div className="form-group">
            <label>運輸方式</label>
            <select
              className="select-input"
              value={formData.shipBy || "海運"}
              onChange={(e) => setFormData({ ...formData, shipBy: e.target.value })}
            >
              <option value="海運">海運</option>
              <option value="空運">空運</option>
              <option value="陸運">陸運</option>
              <option value="快遞">快遞</option>
            </select>
          </div>
          <div className="form-group">
            <label>預計到港日</label>
            <input
              type="date"
              className="text-input"
              value={formData.etaDate || ""}
              onChange={(e) => setFormData({ ...formData, etaDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待確認"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待確認">待確認</option>
              <option value="已開立">已開立</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>備註</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.remark || ""}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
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
