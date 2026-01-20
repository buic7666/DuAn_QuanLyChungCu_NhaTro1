import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';
import api from '../services/api';

const BuildingManager = () => {
  const [buildings, setBuildings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    floors: '',
  });

  // Load buildings from API
  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/buildings');
      // Response structure: { success: true, data: [...], message: "..." }
      if (response.success && response.data) {
        setBuildings(response.data);
      } else {
        setBuildings([]);
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);
      toast.error('Không thể tải danh sách tòa nhà');
      setBuildings([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredBuildings = buildings.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddBuilding = () => {
    setEditingBuilding(null);
    setFormData({ name: '', address: '', floors: '' });
    setShowForm(true);
  };

  const handleEditBuilding = (building) => {
    setEditingBuilding(building);
    setFormData(building);
    setShowForm(true);
  };

  const handleSaveBuilding = async () => {
    try {
      if (editingBuilding) {
        // Update existing building
        const response = await api.put(`/buildings/${editingBuilding.id}`, formData);
        if (response.success) {
          toast.success('Cập nhật tòa nhà thành công');
          fetchBuildings();
        }
      } else {
        // Create new building
        const response = await api.post('/buildings', formData);
        if (response.success) {
          toast.success('Thêm tòa nhà thành công');
          fetchBuildings();
        }
      }
      setShowForm(false);
    } catch (error) {
      console.error('Error saving building:', error);
      toast.error(editingBuilding ? 'Lỗi khi cập nhật tòa nhà' : 'Lỗi khi thêm tòa nhà');
    }
  };

  const handleDeleteBuilding = async (building) => {
    if (confirm(`Bạn chắc chắn muốn xóa ${building.name}?`)) {
      try {
        const response = await api.delete(`/buildings/${building.id}`);
        if (response.success) {
          toast.success('Xóa tòa nhà thành công');
          fetchBuildings();
        }
      } catch (error) {
        console.error('Error deleting building:', error);
        toast.error('Lỗi khi xóa tòa nhà');
      }
    }
  };

  const columns = [
    { key: 'name', label: 'Tên Tòa Nhà' },
    { key: 'address', label: 'Địa chỉ' },
    { key: 'floors', label: 'Số Tầng' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Tòa Nhà</h1>
          <p className="text-gray-600 mt-2">Tổng số: {buildings.length} tòa nhà</p>
        </div>
        <button
          onClick={handleAddBuilding}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={20} />
          <span>Thêm Tòa Nhà</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center gap-2">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm tòa nhà..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow">
        <DataTable
          columns={columns}
          data={filteredBuildings}
          onEdit={handleEditBuilding}
          onDelete={handleDeleteBuilding}
          loading={loading}
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingBuilding ? 'Chỉnh sửa tòa nhà' : 'Thêm tòa nhà mới'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên Tòa Nhà</label>
                <input
                  type="text"
                  placeholder="Tòa nhà A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa Chỉ</label>
                <textarea
                  placeholder="123 Đường Lê Lợi..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số Tầng</label>
                <input
                  type="number"
                  placeholder="5"
                  value={formData.floors}
                  onChange={(e) => setFormData({ ...formData, floors: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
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
                onClick={handleSaveBuilding}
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

export default BuildingManager;
