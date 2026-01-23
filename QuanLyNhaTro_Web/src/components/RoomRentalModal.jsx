import { useState, useMemo } from 'react';
import { X, Calendar, Users, Phone, DollarSign, HandCoins, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const RoomRentalModal = ({ room, user, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('RENT'); // RENT | DEPOSIT
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    membersCount: 1,
    tenantPhone: '',
    depositAmount: room.basePrice
  });

  const calculatedDeposit = useMemo(() => {
    if (mode === 'DEPOSIT') {
      return Math.max(1, Math.round(room.basePrice / 2));
    }
    return room.basePrice; // thuê: cọc = 1 tháng tiền phòng
  }, [mode, room.basePrice]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.startDate || !formData.endDate) {
      toast.error('Vui lòng chọn ngày bắt đầu và kết thúc');
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast.error('Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }

    if (formData.membersCount < 1 || formData.membersCount > room.maxPeople) {
      toast.error(`Số người phải từ 1 đến ${room.maxPeople}`);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/rentals/rent-room', {
        roomId: room.id,
        userId: user.id,
        startDate: formData.startDate,
        endDate: formData.endDate,
        membersCount: parseInt(formData.membersCount),
        tenantPhone: formData.tenantPhone,
        depositAmount: calculatedDeposit,
        mode
      });

      if (response.success) {
        toast.success(mode === 'RENT' ? 'Thuê phòng thành công! Hóa đơn đã được tạo.' : 'Đặt cọc thành công!');
        onSuccess();
      } else {
        toast.error(response.message || 'Lỗi khi thuê phòng');
      }
    } catch (error) {
      console.error('Rental error:', error);
      toast.error('Lỗi khi thuê phòng');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Thuê Phòng</h2>
            <p className="text-gray-600 mt-1">{room.roomCode} - {room.buildingName}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Room Info */}
        <div className="p-6 bg-blue-50 border-b">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Diện tích:</span>
              <p className="font-semibold">{room.area} m²</p>
            </div>
            <div>
              <span className="text-gray-600">Tối đa:</span>
              <p className="font-semibold">{room.maxPeople} người</p>
            </div>
            <div>
              <span className="text-gray-600">Tầng:</span>
              <p className="font-semibold">{room.floor}</p>
            </div>
            <div>
              <span className="text-gray-600">Giá phòng:</span>
              <p className="font-semibold text-primary">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.basePrice)}/tháng
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Mode selection */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('RENT')}
              className={`border rounded-lg p-3 flex items-center gap-2 ${mode === 'RENT' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
            >
              <Home size={18} className="text-primary" />
              <div className="text-left">
                <p className="font-semibold">Thuê phòng</p>
                <p className="text-xs text-gray-500">HĐ trạng thái Hoạt động, cọc = 1 tháng</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMode('DEPOSIT')}
              className={`border rounded-lg p-3 flex items-center gap-2 ${mode === 'DEPOSIT' ? 'border-amber-500 bg-amber-50' : 'border-gray-200'}`}
            >
              <HandCoins size={18} className="text-amber-600" />
              <div className="text-left">
                <p className="font-semibold">Đặt cọc</p>
                <p className="text-xs text-gray-500">HĐ trạng thái Chờ ký, cọc = 1/2 tháng</p>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar size={16} className="inline mr-1" />
                Ngày Bắt Đầu
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar size={16} className="inline mr-1" />
                Ngày Kết Thúc
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Users size={16} className="inline mr-1" />
                Số Người
              </label>
              <input
                type="number"
                min={1}
                max={room.maxPeople}
                value={formData.membersCount}
                onChange={(e) => setFormData({ ...formData, membersCount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <DollarSign size={16} className="inline mr-1" />
                Tiền Cọc (tự động)
              </label>
              <input
                type="number"
                value={calculatedDeposit}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
              />
              <p className="text-xs text-gray-500 mt-1">
                {mode === 'DEPOSIT'
                  ? 'Đặt cọc: 1/2 tiền phòng, hợp đồng Chờ ký, phòng sẽ chuyển sang trạng thái Đang cọc'
                  : 'Thuê ngay: cọc = 1 tháng, hợp đồng Hoạt động, phòng chuyển sang Đang ở và tạo hóa đơn tháng đầu'}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Phone size={16} className="inline mr-1" />
              Số Điện Thoại
            </label>
            <input
              type="tel"
              placeholder="0901234567"
              value={formData.tenantPhone}
              onChange={(e) => setFormData({ ...formData, tenantPhone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2"><strong>Tóm tắt:</strong></p>
            <div className="space-y-1 text-sm">
              <p>Tên: <span className="font-semibold">{user.name}</span></p>
              <p>Email: <span className="font-semibold">{user.email}</span></p>
              <p>Hóa đơn tháng đầu sẽ được tạo với số tiền: <span className="font-semibold text-primary">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.basePrice)}
              </span></p>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 disabled:opacity-50"
            >
              {loading
                ? 'Đang xử lý...'
                : mode === 'RENT'
                  ? 'Xác nhận thuê phòng'
                  : 'Xác nhận đặt cọc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomRentalModal;
