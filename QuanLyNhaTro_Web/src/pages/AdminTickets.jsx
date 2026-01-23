import { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle } from 'lucide-react';
import Badge from '../components/Badge';
import toast from 'react-hot-toast';
import api from '../services/api';

const TICKET_STATUS = {
  NEW: { label: 'Mới', color: 'bg-blue-500' },
  IN_PROGRESS: { label: 'Đang xử lý', color: 'bg-yellow-500' },
  COMPLETED: { label: 'Đã xong', color: 'bg-green-500' },
  REJECTED: { label: 'Từ chối', color: 'bg-red-500' },
};

const TICKET_PRIORITY = {
  LOW: { label: 'Thấp', color: 'bg-gray-500' },
  NORMAL: { label: 'Bình thường', color: 'bg-blue-500' },
  HIGH: { label: 'Cao', color: 'bg-orange-500' },
  URGENT: { label: 'Khẩn cấp', color: 'bg-red-500' },
};

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tickets');
      if (response.success && response.data) {
        setTickets(response.data);
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('Lỗi khi tải danh sách yêu cầu');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (ticket) => {
    setSelectedTicket(ticket);
    setAdminResponse(ticket.adminResponse || '');
    setShowDetailModal(true);
  };

  const handleUpdateStatus = async (ticketId, newStatus) => {
    try {
      const response = await api.put(`/tickets/${ticketId}`, {
        status: newStatus,
        adminResponse: adminResponse || undefined,
      });

      if (response.success) {
        toast.success('Cập nhật trạng thái thành công!');
        setShowDetailModal(false);
        fetchTickets();
      } else {
        toast.error(response.message || 'Lỗi khi cập nhật');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast.error('Lỗi khi cập nhật yêu cầu');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Báo cáo Sự cố</h1>
        <p className="text-gray-600">Xem và xử lý yêu cầu sửa chữa từ khách thuê</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {tickets.filter(t => t.status === 'NEW').length}
          </div>
          <div className="text-sm text-gray-600">Yêu cầu mới</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-yellow-600">
            {tickets.filter(t => t.status === 'IN_PROGRESS').length}
          </div>
          <div className="text-sm text-gray-600">Đang xử lý</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {tickets.filter(t => t.status === 'COMPLETED').length}
          </div>
          <div className="text-sm text-gray-600">Đã hoàn thành</div>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-gray-600">{tickets.length}</div>
          <div className="text-sm text-gray-600">Tổng số yêu cầu</div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Tiêu đề</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Khách thuê</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Loại</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Mức độ</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Trạng thái</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Ngày tạo</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                  Chưa có yêu cầu nào
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{ticket.title}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{ticket.tenantName || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{ticket.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={TICKET_PRIORITY[ticket.priority]?.color || 'bg-gray-500'}>
                      {TICKET_PRIORITY[ticket.priority]?.label || ticket.priority}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={TICKET_STATUS[ticket.status]?.color || 'bg-gray-500'}>
                      {TICKET_STATUS[ticket.status]?.label || ticket.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {ticket.createdDate || 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleViewDetail(ticket)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Xem chi tiết"
                      >
                        <Eye size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Chi tiết yêu cầu</h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
                <div className="text-gray-900 font-medium">{selectedTicket.title}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <div className="text-gray-600 whitespace-pre-wrap">{selectedTicket.description}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Khách thuê</label>
                  <div className="text-gray-900">{selectedTicket.tenantName || 'N/A'}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày tạo</label>
                  <div className="text-gray-900">{selectedTicket.createdDate}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                  <div className="text-gray-900">{selectedTicket.category}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ ưu tiên</label>
                  <Badge className={TICKET_PRIORITY[selectedTicket.priority]?.color}>
                    {TICKET_PRIORITY[selectedTicket.priority]?.label}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phản hồi từ Admin
                </label>
                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Nhập phản hồi cho khách thuê..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cập nhật trạng thái
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'IN_PROGRESS')}
                    className="flex-1 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                  >
                    Đang xử lý
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'COMPLETED')}
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    Hoàn thành
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'REJECTED')}
                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle size={18} />
                    Từ chối
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTickets;
