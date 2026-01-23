import { useState, useEffect } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import Badge from '../components/Badge';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const TICKET_STATUS = {
  NEW: { label: 'Mới', badge: 'bg-blue-500' },
  IN_PROGRESS: { label: 'Đang xử lý', badge: 'bg-yellow-500' },
  COMPLETED: { label: 'Đã xong', badge: 'bg-green-500' },
  REJECTED: { label: 'Từ chối', badge: 'bg-red-500' },
};

const TenantTickets = () => {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'REPAIR',
    priority: 'NORMAL',
  });

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tickets');
      if (response.success && response.data) {
        // Add updates array if not present from backend
        const formattedTickets = response.data.map(ticket => ({
          ...ticket,
          updates: ticket.updates || [
            { date: ticket.createdDate, message: 'Admin đã tiếp nhận yêu cầu', type: 'received' }
          ],
        }));
        setTickets(formattedTickets);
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

  const handleSubmitTicket = async () => {
    if (!formData.title || !formData.description) {
      toast.error('Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        status: 'NEW',
        tenantId: user?.id, // Add tenant ID from auth store
      };

      const response = await api.post('/tickets', payload);

      if (response.success) {
        toast.success('Gửi yêu cầu thành công!');
        setFormData({ title: '', description: '', category: 'REPAIR', priority: 'NORMAL' });
        setShowForm(false);
        fetchTickets();
      } else {
        toast.error(response.message || 'Lỗi khi gửi yêu cầu');
      }
    } catch (error) {
      console.error('Error submitting ticket:', error);
      toast.error('Lỗi khi gửi yêu cầu');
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
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Báo cáo Sự cố</h1>
          <p className="text-gray-600">Gửi yêu cầu sửa chữa và theo dõi tiến trình xử lý</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600"
        >
          <Plus size={20} />
          <span>Gửi Yêu cầu</span>
        </button>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-8 text-center">
            <MessageCircle size={48} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Chưa có yêu cầu nào</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow overflow-hidden">
              <button
                onClick={() => setExpandedId(expandedId === ticket.id ? null : ticket.id)}
                className="w-full text-left p-6 flex justify-between items-start gap-4 hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-gray-900 text-lg">{ticket.title}</h3>
                    <Badge label={TICKET_STATUS[ticket.status]?.label} color={TICKET_STATUS[ticket.status]?.badge} />
                  </div>
                  <p className="text-sm text-gray-600">{ticket.description}</p>
                  <div className="flex gap-4 mt-2 text-xs">
                    <span className="text-gray-500">📅 {ticket.createdDate}</span>
                    <span className="text-gray-500">🏷️ {ticket.category}</span>
                    {ticket.priority === 'HIGH' && <span className="text-red-600 font-semibold">🔴 Ưu tiên cao</span>}
                  </div>
                </div>
              </button>

              {expandedId === ticket.id && (
                <div className="border-t bg-gray-50 p-6">
                  {/* Timeline */}
                  <h4 className="font-semibold text-gray-900 mb-4">Tiến trình xử lý:</h4>
                  <div className="space-y-4">
                    {ticket.updates.map((update, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${
                            update.type === 'completed' ? 'bg-green-500' :
                            update.type === 'in_progress' ? 'bg-yellow-500' :
                            'bg-blue-500'
                          }`} />
                          {idx < ticket.updates.length - 1 && (
                            <div className="w-0.5 h-12 bg-gray-300 my-2" />
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="font-medium text-gray-900">{update.message}</p>
                          <p className="text-sm text-gray-600">{update.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {ticket.status === 'IN_PROGRESS' && (
                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        ⏳ Đội thợ sẽ liên hệ với bạn trong vòng 24 giờ để xác nhận thời gian sửa chữa.
                      </p>
                    </div>
                  )}

                  {ticket.status === 'COMPLETED' && (
                    <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800">
                        ✓ Sự cố đã được xử lý xong. Cảm ơn bạn đã liên hệ!
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Gửi Yêu cầu Sửa chữa</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="VD: Vòi nước bị rò rỉ"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả vấn đề chi tiết..."
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="REPAIR">Sửa chữa</option>
                    <option value="CLEANING">Vệ sinh</option>
                    <option value="MAINTENANCE">Bảo trì</option>
                    <option value="OTHER">Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ ưu tiên</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="LOW">Thấp</option>
                    <option value="NORMAL">Bình thường</option>
                    <option value="HIGH">Cao</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">📸 Thêm Ảnh (tùy chọn)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary hover:bg-blue-50 transition">
                  <p className="text-gray-600">Nhấp để chụp ảnh hoặc chọn từ thiết bị</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmitTicket}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600"
              >
                Gửi Yêu cầu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantTickets;
