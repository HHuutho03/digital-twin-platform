"use client";

import React, { useState, useEffect } from 'react';
import { AlertTriangle, User, Calendar, Wrench, ShieldAlert, Plus, CheckCircle } from 'lucide-react';

export default function TicketManager({ backendUrl, onTicketUpdated }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    asset_id: '1',
    ticket_type: 'BREAKDOWN',
    priority: 'MEDIUM',
    description: ''
  });
  const [resolutionNote, setResolutionNote] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Fetch tickets
  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${backendUrl}/api/tickets`, { headers });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setTickets(json.data);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [backendUrl]);

  // Handle submit ticket creation
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${backendUrl}/api/tickets`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...newTicket,
          asset_id: parseInt(newTicket.asset_id),
          created_by: 3 // Mocked Operator user ID from init.sql
        })
      });
      if (res.ok) {
        setShowCreateModal(false);
        setNewTicket({ asset_id: '1', ticket_type: 'BREAKDOWN', priority: 'MEDIUM', description: '' });
        await fetchTickets();
        if (onTicketUpdated) onTicketUpdated();
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
    }
  };

  // Handle taking a ticket (Technician accepts the task)
  const handleAcceptTicket = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${backendUrl}/api/tickets/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          status: 'IN_PROGRESS',
          resolution_note: 'Kỹ thuật viên đã nhận bàn giao thiết bị và đang kiểm tra lỗi.'
        })
      });
      if (res.ok) {
        await fetchTickets();
        if (onTicketUpdated) onTicketUpdated();
      }
    } catch (err) {
      console.error('Error accepting ticket:', err);
    }
  };

  // Handle completing/resolving ticket
  const handleResolveTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicketId) return;

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${backendUrl}/api/tickets/${selectedTicketId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          status: 'RESOLVED',
          resolution_note: resolutionNote || 'Đã kiểm tra, thay phụ tùng hỏng và căn chỉnh lại thiết bị. Máy chạy ổn định.'
        })
      });
      if (res.ok) {
        setSelectedTicketId(null);
        setResolutionNote('');
        await fetchTickets();
        if (onTicketUpdated) onTicketUpdated();
      }
    } catch (err) {
      console.error('Error resolving ticket:', err);
    }
  };

  const getPriorityColor = (prio) => {
    if (prio === 'CRITICAL') return 'text-red-400 bg-red-950/40 border-red-800';
    if (prio === 'HIGH') return 'text-orange-400 bg-orange-950/40 border-orange-900';
    if (prio === 'MEDIUM') return 'text-yellow-400 bg-yellow-950/40 border-yellow-900';
    return 'text-slate-400 bg-slate-800/40 border-slate-700';
  };

  const getStatusBadge = (status) => {
    if (status === 'OPEN') return <span className="status-badge status-error">Yêu Cầu Mới</span>;
    if (status === 'IN_PROGRESS') return <span className="status-badge status-maintenance">Đang Xử Lý</span>;
    if (status === 'RESOLVED') return <span className="status-badge status-running">Đã Sửa</span>;
    return <span className="status-badge status-stopped">Đã Đóng</span>;
  };

  return (
    <div className="w-full flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg text-teal-400 flex items-center gap-2">
          <Wrench className="w-5 h-5" /> Quy trình Bảo trì & Sự cố (O&M)
        </h3>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-teal-500 hover:bg-teal-400 text-slate-900 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Báo cáo Sự Cố
        </button>
      </div>

      {/* List tickets */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {loading ? (
          <div className="shimmer h-12 rounded-lg" />
        ) : tickets.length === 0 ? (
          <div className="text-slate-500 text-xs text-center py-6">Chưa có ticket sự cố nào phát sinh.</div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-white/5 bg-slate-900/50 hover:bg-slate-900/80 transition-colors duration-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`text-[10px] px-2 py-0.5 border rounded-full font-bold uppercase ${getPriorityColor(t.priority)}`}>
                    {t.priority}
                  </span>
                  <h4 className="font-bold text-sm text-slate-200 mt-2">{t.asset_name}</h4>
                </div>
                {getStatusBadge(t.status)}
              </div>

              <p className="text-xs text-slate-400 mt-2 leading-relaxed bg-black/20 p-2.5 rounded-lg border border-white/5">
                {t.description}
              </p>

              {t.resolution_note && (
                <div className="text-[11px] text-teal-400 mt-2 bg-teal-950/20 border border-teal-900/50 p-2.5 rounded-lg">
                  <span className="font-bold">Nhật ký xử lý:</span> {t.resolution_note}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between gap-4 mt-3 pt-3 border-t border-white/5 text-[11px] text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Báo bởi: {t.reporter}</span>
                  {t.assignee && <span className="flex items-center gap-1"><Wrench className="w-3.5 h-3.5" /> Thợ: {t.assignee}</span>}
                </div>
                
                {t.status === 'OPEN' && (
                  <button 
                    onClick={() => handleAcceptTicket(t.id)}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-2.5 py-1 rounded font-bold transition-colors cursor-pointer"
                  >
                    Nhận sửa chữa
                  </button>
                )}

                {t.status === 'IN_PROGRESS' && (
                  <button 
                    onClick={() => setSelectedTicketId(t.id)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-2.5 py-1 rounded font-bold transition-colors cursor-pointer"
                  >
                    Cập nhật Hoàn thành
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal báo cáo sự cố (Operator) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-red-500" /> Báo cáo Sự cố Thiết bị
            </h3>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">Chọn Máy Gặp Sự Cố</label>
                <select 
                  value={newTicket.asset_id}
                  onChange={(e) => setNewTicket({ ...newTicket, asset_id: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-500"
                >
                  <option value="1">Máy Phay CNC Haas VF-2</option>
                  <option value="2">Cánh tay Robot Fanuc M-20iB</option>
                  <option value="3">Băng chuyền Đóng gói Conveyor X1</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">Loại Bảo Trì</label>
                  <select 
                    value={newTicket.ticket_type}
                    onChange={(e) => setNewTicket({ ...newTicket, ticket_type: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-500"
                  >
                    <option value="BREAKDOWN">Sự cố máy hỏng (Breakdown)</option>
                    <option value="PREVENTIVE">Bảo trì phòng ngừa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">Mức Ưu Tiên</label>
                  <select 
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-500"
                  >
                    <option value="LOW">Thấp (Low)</option>
                    <option value="MEDIUM">Vừa (Medium)</option>
                    <option value="HIGH">Cao (High)</option>
                    <option value="CRITICAL">Khẩn cấp (Critical)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">Mô Tả Hiện Trạng Lỗi</label>
                <textarea 
                  required
                  rows="3"
                  placeholder="Ví dụ: Động cơ kêu to bất thường, máy rung lắc mạnh, hoặc dừng đột ngột..."
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-300 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-red-500 hover:bg-red-400 rounded-lg text-xs font-bold text-white transition-colors"
                >
                  Gửi Báo Cáo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal hoàn thành ticket (Technician) */}
      {selectedTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-100 flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> Báo cáo Kết quả Nghiệm thu
            </h3>
            <form onSubmit={handleResolveTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">Ghi Chú Nghiệm Thu & Khắc Phục</label>
                <textarea 
                  required
                  rows="4"
                  placeholder="Mô tả cụ thể những gì đã sửa chữa: thay khớp bi động cơ, chêm lại đệm giảm chấn, khởi động máy chạy kiểm thử thành công..."
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setSelectedTicketId(null)}
                  className="px-4 py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-300 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 rounded-lg text-xs font-bold text-slate-950 transition-colors"
                >
                  Xác Nhận Hoàn Thành
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
