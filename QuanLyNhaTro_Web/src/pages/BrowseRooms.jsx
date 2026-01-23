import { useState, useEffect } from 'react';
import { Search, MapPin, Users, DoorOpen, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import RoomRentalModal from '../components/RoomRentalModal';

const BrowseRooms = () => {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showRentalModal, setShowRentalModal] = useState(false);

  useEffect(() => {
    fetchRooms();

    // Auto-refresh khi user quay lại tab/page này
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchRooms();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', fetchRooms);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', fetchRooms);
    };
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await api.get('/rooms/available');
      if (response.success && response.data) {
        setRooms(response.data);
      } else {
        setRooms([]);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast.error('Không thể tải danh sách phòng');
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = rooms.filter(r =>
    r.roomCode?.toLowerCase().includes(search.toLowerCase()) ||
    r.buildingName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRentClick = (room) => {
    if (!user) {
      toast.error('Vui lòng đăng nhập trước');
      return;
    }
    setSelectedRoom(room);
    setShowRentalModal(true);
  };

  const handleRentalSuccess = () => {
    setShowRentalModal(false);
    setSelectedRoom(null);
    fetchRooms();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tìm Phòng Cho Thuê</h1>
          <p className="text-gray-600">Duyệt danh sách phòng có sẵn và thuê phòng yêu thích của bạn</p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center gap-3">
            <Search size={20} className="text-gray-400" />
            <input
              type="text"
              placeholder="Tìm theo mã phòng hoặc tên tòa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Đang tải...</p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="text-center py-12">
            <Home size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Không tìm thấy phòng nào</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div key={room.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-blue-500 h-32 flex items-center justify-center">
                  <DoorOpen size={48} className="text-white" />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{room.roomCode}</h3>
                  <p className="text-sm text-gray-600 mb-4 flex items-center gap-2">
                    <MapPin size={16} />
                    {room.buildingName}
                  </p>

                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-700">
                      <strong>Tầng:</strong> {room.floor}
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Diện tích:</strong> {room.area} m²
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                      <Users size={16} />
                      <strong>Tối đa:</strong> {room.maxPeople} người
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.basePrice)}/tháng
                    </p>
                  </div>

                  <button
                    onClick={() => handleRentClick(room)}
                    className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors font-semibold"
                  >
                    Thuê Phòng
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rental Modal */}
      {showRentalModal && selectedRoom && (
        <RoomRentalModal
          room={selectedRoom}
          user={user}
          onClose={() => setShowRentalModal(false)}
          onSuccess={handleRentalSuccess}
        />
      )}
    </div>
  );
};

export default BrowseRooms;
