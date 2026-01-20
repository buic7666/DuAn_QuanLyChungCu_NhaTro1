import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import { formatDate, formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const MeterReadingManager = () => {
  const [readings, setReadings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [formData, setFormData] = useState({
    roomCode: '',
    meterType: 'ELECTRICITY',
    previousReading: '',
    currentReading: '',
    readingDate: '',
  });

  // Load readings from API
  useEffect(() => {
    fetchReadings();
  }, []);

  const fetchReadings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/meter-readings');
      if (response.success && response.data) {
        setReadings(response.data);
      } else {
        setReadings([]);
      }
    } catch (error) {
      console.error('Error fetching readings:', error);
      toast.error('Không thể tải danh sách chỉ số đồng hồ');
      setReadings([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredReadings = readings.filter(r =>
    r.roomCode?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddReading = () => {
    setEditingReading(null);
    setFormData({
      roomCode: '',
      meterType: 'ELECTRICITY',
      previousReading: '',
      currentReading: '',
      readingDate: '',
    });
    setShowForm(true);
  };

  const handleEditReading = (reading) => {
    setEditingReading(reading);
    setFormData(reading);
    setShowForm(true);
  };

  const handleSaveReading = async () => {
    if (!formData.roomCode || !formData.currentReading) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const payload = {
        roomCode: formData.roomCode,
        meterType: formData.meterType,
        previousReading: parseInt(formData.previousReading || 0),
        currentReading: parseInt(formData.currentReading),
        readingDate: formData.readingDate,
      };

      const response = editingReading
        ? await api.put(`/meter-readings/${editingReading.id}`, payload)
        : await api.post('/meter-readings', payload);

      if (response.success) {
        toast.success(editingReading ? 'Cập nhật chỉ số thành công' : 'Thêm chỉ số thành công');
        setShowForm(false);
        fetchReadings();
      } else {
        toast.error(response.message || 'Lỗi khi lưu chỉ số');
      }
    } catch (error) {
      console.error('Error saving reading:', error);
      toast.error('Lỗi khi lưu chỉ số');
    }
  };

  const handleDeleteReading = async (reading) => {
    if (!confirm(`Bạn chắc chắn muốn xóa chỉ số này?`)) {
      return;
    }

    try {
      const response = await api.delete(`/meter-readings/${reading.id}`);
      if (response.success) {
        toast.success('Xóa chỉ số thành công');
        fetchReadings();
      } else {
        toast.error(response.message || 'Lỗi khi xóa chỉ số');
      }
    } catch (error) {
      console.error('Error deleting reading:', error);
      toast.error('Lỗi khi xóa chỉ số');
    }
  };

  const columns = [
    { key: 'roomCode', label: 'Phòng' },
    {
      key: 'meterType',
      label: 'Loại Chỉ Số',
      render: (value) => value === 'ELECTRICITY' ? 'Điện' : 'Nước',
    },
    { key: 'previousReading', label: 'Chỉ Số Cũ' },
    { key: 'currentReading', label: 'Chỉ Số Mới' },
    {
      key: 'consumption',
      label: 'Lượng Tiêu Thụ',
      render: (value, row) => (row.currentReading - row.previousReading),
    },
    {
      key: 'readingDate',
      label: 'Ngày Chốt',
      render: (value) => formatDate(value),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Chỉ số Điện/Nước</h1>
          <p className="text-gray-600 mt-2">Tổng số: {readings.length} chỉ số</p>
        </div>
        <button
          onClick={handleAddReading}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={20} />
          <span>Thêm Chỉ Số</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center gap-2">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm phòng..."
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
          data={filteredReadings}
          onEdit={handleEditReading}
          onDelete={handleDeleteReading}
          loading={loading}
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingReading ? 'Chỉnh sửa chỉ số' : 'Thêm chỉ số mới'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phòng</label>
                <input
                  type="text"
                  placeholder="P101"
                  value={formData.roomCode}
                  onChange={(e) => setFormData({ ...formData, roomCode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại Chỉ Số</label>
                <select
                  value={formData.meterType}
                  onChange={(e) => setFormData({ ...formData, meterType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="ELECTRICITY">Điện</option>
                  <option value="WATER">Nước</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chỉ Số Cũ</label>
                <input
                  type="number"
                  placeholder="1000"
                  value={formData.previousReading}
                  onChange={(e) => setFormData({ ...formData, previousReading: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chỉ Số Mới</label>
                <input
                  type="number"
                  placeholder="1150"
                  value={formData.currentReading}
                  onChange={(e) => setFormData({ ...formData, currentReading: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày Chốt</label>
                <input
                  type="date"
                  value={formData.readingDate}
                  onChange={(e) => setFormData({ ...formData, readingDate: e.target.value })}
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
                onClick={handleSaveReading}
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

export default MeterReadingManager;
