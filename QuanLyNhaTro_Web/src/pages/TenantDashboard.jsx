import { useState, useEffect } from 'react';
import { Calendar, DollarSign, FileText } from 'lucide-react';
import Card from '../components/Card';
import useAuthStore from '../store/authStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const TenantDashboard = () => {
  const { user } = useAuthStore();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContract();
  }, [user]);

  const fetchContract = async () => {
    setLoading(true);
    try {
      // Get current user's contracts
      const response = await api.get('/contracts');
      if (response.success && response.data && response.data.length > 0) {
        // Get the first active contract or the most recent one
        const activeContract = response.data.find(c => c.status === 'ACTIVE') || response.data[0];
        
        // Calculate days remaining
        const endDate = new Date(activeContract.endDate);
        const today = new Date();
        const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

        setContract({
          ...activeContract,
          daysRemaining: Math.max(0, daysRemaining),
          rules: [
            '⏰ Giờ giới thiệu: 22:00 - 6:00 hôm sau',
            '👥 Tối đa 2 người ở cùng phòng',
            '🚫 Cấm tổ chức tiệc, để nhạc lớn',
            '🔑 Trả chìa khóa trong 24h sau khi hết hạn',
            '💧 Tính phí hủy hợp đồng sớm: 1 tháng tiền phòng',
          ],
        });
      } else {
        toast.error('Không tìm thấy hợp đồng');
        setContract(null);
      }
    } catch (error) {
      console.error('Error fetching contract:', error);
      toast.error('Lỗi khi tải hợp đồng');
      setContract(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Chào mừng, {user?.name}</h1>
      <p className="text-gray-600 mb-8">Xem thông tin hợp đồng và quy định tòa nhà</p>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Đang tải...</div>
        </div>
      ) : contract ? (
        <div className="space-y-6">
          {/* Contract Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card icon={FileText} title="Phòng" value={contract.roomCode} />
            <Card
              icon={Calendar}
              title="Hạn hợp đồng"
              value={`${contract.daysRemaining} ngày`}
              subtitle={`Đến ${formatDate(contract.endDate)}`}
            />
            <Card icon={DollarSign} title="Tiền cọc" value={formatCurrency(contract.depositAmount)} />
          </div>

          {/* Contract Details */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Thông tin Hợp đồng</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Số HĐ</p>
                <p className="font-semibold text-lg">{contract.contractNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Trạng thái</p>
                <span className="inline-block px-3 py-1 bg-green-500 text-white rounded-full text-sm font-medium">
                  Hoạt động
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Ngày bắt đầu</p>
                <p className="font-semibold">{formatDate(contract.startDate)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Ngày kết thúc</p>
                <p className="font-semibold">{formatDate(contract.endDate)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Số thành viên</p>
                <p className="font-semibold">{contract.membersCount} người</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tiền cọc đang giữ</p>
                <p className="font-semibold text-lg">{formatCurrency(contract.depositAmount)}</p>
              </div>
            </div>
          </div>

          {/* Building Rules */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quy định Tòa nhà</h2>
            <div className="space-y-3">
              {contract.rules.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
                  <div className="flex-1">
                    <p className="text-gray-700">{rule}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <p className="text-yellow-800">Không tìm thấy hợp đồng hoạt động</p>
        </div>
      )}
    </div>
  );
};

export default TenantDashboard;
