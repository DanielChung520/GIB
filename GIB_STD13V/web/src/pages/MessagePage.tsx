import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface Message {
  id: number;
  msgId: string;
  msgType: string;
  msgTitle: string;
  msgContent: string;
  sender: string;
  receiver: string;
  sendDate: string;
  readDate: string;
  priority: string;
  status: string;
}

function genMockData(count: number): Message[] {
  const msgTypes = ["系統", "業務", "一般"];
  const priorities = ["高", "中", "低"];
  const statuses = ["未讀", "已讀"];
  const senders = ["系統管理員", "財務部", "倉管部", "總經理室", "IT部", "業務部", "採購部", "人資部"];
  const receivers = ["全體使用者", "業務部", "採購部", "各部門主管", "IT部", "倉管部", "財務部"];
  const titles = ["系統維護通知", "月結提醒", "版本更新", "庫存警示", "會議通知", "備份完成", "資料同步通知", "帳號異動通知", "異常作業警示", "法規遵循通知"];
  const contents = [
    "系統將於 {date} 02:00-04:00 進行維護",
    "請於 {date} 前完成月結作業",
    "系統已更新至 V2.1.0，請重新登入",
    "PRD001 庫存低於安全存量，請儘速補貨",
    "週一例會改至 10:00 舉行",
    "每日資料備份已成功完成",
    "與 ERP 系統的資料同步已完成",
    "帳號 {user} 已被停用",
    "檢測到異常登入行為，請確認",
    "本年度保稅年報已可下載",
  ];
  const data: Message[] = [];
  for (let i = 1; i <= count; i++) {
    const month = String(((i * 7) % 12) + 1).padStart(2, "0");
    const day = String(((i * 13) % 28) + 1).padStart(2, "0");
    const sendDt = `2025-${month}-${day} ${String((i * 3) % 24).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00`;
    const readDt = i % 3 !== 0 ? sendDt.replace(":00", ":30") : "";
    const titleIdx = (i - 1) % titles.length;
    data.push({
      id: i,
      msgId: `MSG2025${String(month).padStart(2, "0")}${String(i).padStart(3, "0")}`,
      msgType: msgTypes[(i - 1) % msgTypes.length],
      msgTitle: titles[titleIdx],
      msgContent: contents[titleIdx].replace("{date}", `2025/${month}/${day}`).replace("{user}", senders[(i - 1) % senders.length]),
      sender: senders[(i * 3) % senders.length],
      receiver: receivers[(i * 5) % receivers.length],
      sendDate: sendDt,
      readDate: readDt,
      priority: priorities[(i * 2) % priorities.length],
      status: statuses[(i * 3) % statuses.length],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function MessagePage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Message>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.msgId.toLowerCase().includes(q) ||
        d.msgTitle.toLowerCase().includes(q) ||
        d.sender.toLowerCase().includes(q) ||
        d.receiver.toLowerCase().includes(q) ||
        d.msgType.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "msgId");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "未讀", priority: "中", msgType: "一般", sendDate: new Date().toISOString().replace("T", " ").slice(0, 19) });
    setModalOpen(true);
  };

  const handleEdit = (item: Message) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save message:", formData);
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
          訊息列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋訊息代號、主旨、發送人..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增訊息
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "msgId"} dir={sortDir} onClick={() => toggleSort("msgId")}>訊息代號</SortableTh>
              <SortableTh active={sortField === "msgType"} dir={sortDir} onClick={() => toggleSort("msgType")}>類型</SortableTh>
              <SortableTh active={sortField === "msgTitle"} dir={sortDir} onClick={() => toggleSort("msgTitle")}>主旨</SortableTh>
              <SortableTh active={sortField === "sender"} dir={sortDir} onClick={() => toggleSort("sender")}>發送人</SortableTh>
              <SortableTh active={sortField === "receiver"} dir={sortDir} onClick={() => toggleSort("receiver")}>接收人</SortableTh>
              <SortableTh active={sortField === "sendDate"} dir={sortDir} onClick={() => toggleSort("sendDate")}>發送時間</SortableTh>
              <SortableTh active={sortField === "readDate"} dir={sortDir} onClick={() => toggleSort("readDate")}>讀取時間</SortableTh>
              <SortableTh active={sortField === "priority"} dir={sortDir} onClick={() => toggleSort("priority")}>優先級</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.msgId}</td>
                <td>{item.msgType}</td>
                <td>{item.msgTitle}</td>
                <td>{item.sender}</td>
                <td>{item.receiver}</td>
                <td>{item.sendDate}</td>
                <td>{item.readDate || "—"}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.priority === "高"
                          ? "rgba(239, 68, 68, 0.15)"
                          : item.priority === "中"
                          ? "rgba(245, 158, 11, 0.15)"
                          : "rgba(34, 197, 94, 0.15)",
                      color:
                        item.priority === "高"
                          ? "var(--error)"
                          : item.priority === "中"
                          ? "var(--warning)"
                          : "var(--success)",
                    }}
                  >
                    {item.priority}
                  </span>
                </td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已讀"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(99, 102, 241, 0.15)",
                      color:
                        item.status === "已讀"
                          ? "var(--success)"
                          : "var(--accent)",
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
                  colSpan={10}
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
        title={formData.id ? "編輯訊息" : "新增訊息"}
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
            <label>訊息代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.msgId || ""}
              onChange={(e) => setFormData({ ...formData, msgId: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>訊息類型</label>
            <select
              className="select-input"
              value={formData.msgType || "一般"}
              onChange={(e) => setFormData({ ...formData, msgType: e.target.value })}
            >
              <option value="一般">一般</option>
              <option value="系統">系統</option>
              <option value="業務">業務</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>主旨</label>
            <input
              type="text"
              className="text-input"
              value={formData.msgTitle || ""}
              onChange={(e) => setFormData({ ...formData, msgTitle: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>內容</label>
            <textarea
              className="text-input"
              rows={3}
              value={formData.msgContent || ""}
              onChange={(e) => setFormData({ ...formData, msgContent: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>發送人</label>
            <input
              type="text"
              className="text-input"
              value={formData.sender || ""}
              onChange={(e) => setFormData({ ...formData, sender: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>接收人</label>
            <input
              type="text"
              className="text-input"
              value={formData.receiver || ""}
              onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>優先級</label>
            <select
              className="select-input"
              value={formData.priority || "中"}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              <option value="高">高</option>
              <option value="中">中</option>
              <option value="低">低</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "未讀"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="未讀">未讀</option>
              <option value="已讀">已讀</option>
            </select>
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
