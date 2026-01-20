import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import { ROOM_STATUS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const RoomManager = () => {
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomCode: '',
    floor: '',
    area: '',
    basePrice: '',
    maxPeople: '',
    status: 'AVAILABLE',
    buildingId: '',
  });

  // Load rooms from API
  useEffect(() => {
    fetchRooms();
    fetchBuildings();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await api.get('/rooms');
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

  const fetchBuildings = async () => {
    try {
      const response = await api.get('/buildings');
      if (response.success && response.data) {
        setBuildings(response.data);
      } else {
        setBuildings([]);
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);
      toast.error('Không thể tải danh sách tòa nhà');
      setBuildings([]);
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchSearch = room.roomCode.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || room.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAddRoom = () => {
    setEditingRoom(null);
    const defaultBuildingId = buildings[0]?.id || '';
    setFormData({ roomCode: '', floor: '', area: '', basePrice: '', maxPeople: '', status: 'AVAILABLE', buildingId: defaultBuildingId });
    setShowForm(true);
  };

  const handleEditRoom = (room) => {
    setEditingRoom(room);
    setFormData(room);
    setShowForm(true);
  };

  const handleSaveRoom = async () => {
    try {
      // Validate required fields
      if (!formData.roomCode || !formData.floor || !formData.area || !formData.basePrice || !formData.maxPeople) {
        toast.error('Vui lòng điền đầy đủ thông tin phòng');
        return;
      }
      if (!formData.buildingId) {
        toast.error('Vui lòng chọn tòa nhà');
        return;
      }

      const payload = {
        roomCode: formData.roomCode,
        floor: Number(formData.floor),
        area: Number(formData.area),
        basePrice: Number(formData.basePrice),
        maxPeople: Number(formData.maxPeople),
        status: formData.status,
        buildingId: Number(formData.buildingId),
      };

      console.log('Payload:', payload); // Debug
      
      if (editingRoom) {
        const response = await api.put(`/rooms/${editingRoom.id}`, payload);
        if (response.success) {
          toast.success('Cập nhật phòng thành công');
          fetchRooms();
          setShowForm(false);
        } else {
          toast.error(response.message || 'Lỗi khi cập nhật phòng');
        }
      } else {
        const response = await api.post('/rooms', payload);
        if (response.success) {
          toast.success('Thêm phòng thành công');
          fetchRooms();
          setShowForm(false);
        } else {
          toast.error(response.message || 'Lỗi khi thêm phòng');
        }
      }
    } catch (error) {
      console.error('Error saving room:', error);
      toast.error(error.response?.data?.message || (editingRoom ? 'Lỗi khi cập nhật phòng' : 'Lỗi khi thêm phòng'));
    }
  };

  const handleDeleteRoom = async (room) => {
    if (confirm(`Bạn chắc chắn muốn xóa phòng ${room.roomCode}?`)) {
      try {
        const response = await api.delete(`/rooms/${room.id}`);
        if (response.success) {
          toast.success('Xóa phòng thành công');
          fetchRooms();
        }
      } catch (error) {
        console.error('Error deleting room:', error);
        toast.error('Lỗi khi xóa phòng');
      }
    }
  };

  const columns = [
    { key: 'roomCode', label: 'Mã Phòng' },
    { key: 'floor', label: 'Tầng' },
    {
      key: 'area',
      label: 'Diện tích (m²)',
      render: (value) => value + ' m²',
    },
    {
      key: 'basePrice',
      label: 'Giá cơ bản',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'maxPeople',
      label: 'Số người tối đa',
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (value) => <Badge label={ROOM_STATUS[value]?.label} color={ROOM_STATUS[value]?.badge} />,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Phòng</h1>
          <p className="text-gray-600 mt-2">Tổng số: {rooms.length} phòng</p>
        </div>
        <button
          onClick={handleAddRoom}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={20} />
          <span>Thêm Phòng</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tìm kiếm mã phòng</label>
            <div className="flex items-center gap-2">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="P101, P102..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo trạng thái</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="AVAILABLE">Trống</option>
              <option value="OCCUPIED">Đang ở</option>
              <option value="RESERVED">Đang cọc</option>
              <option value="MAINTENANCE">Bảo trì</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow">
        <DataTable
          columns={columns}
          data={filteredRooms}
          onEdit={handleEditRoom}
          onDelete={handleDeleteRoom}
          loading={loading}
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingRoom ? 'Chỉnh sửa phòng' : 'Thêm phòng mới'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mã Phòng</label>
                  <input
                    type="text"
                    placeholder="P101"
                    value={formData.roomCode}
                    onChange={(e) => setFormData({ ...formData, roomCode: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tầng</label>
                  <input
                    type="number"
                    placeholder="1"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diện tích (m²)</label>
                  <input
                    type="number"
                    placeholder="30"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giá cơ bản (VNĐ)</label>
                  <input
                    type="number"
                    placeholder="3000000"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số người tối đa</label>
                  <input
                    type="number"
                    placeholder="2"
                    value={formData.maxPeople}
                    onChange={(e) => setFormData({ ...formData, maxPeople: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="AVAILABLE">Trống</option>
                    <option value="OCCUPIED">Đang ở</option>
                    <option value="RESERVED">Đang cọc</option>
                    <option value="MAINTENANCE">Bảo trì</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tòa nhà</label>
                  <select
                    value={formData.buildingId}
                    onChange={(e) => setFormData({ ...formData, buildingId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Chọn tòa nhà</option>
                    {buildings.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Bắt buộc chọn để tạo phòng</p>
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
                onClick={handleSaveRoom}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomManager;