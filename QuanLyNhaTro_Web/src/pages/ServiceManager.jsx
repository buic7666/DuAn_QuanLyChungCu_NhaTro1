import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import { SERVICE_TYPE } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const ServiceManager = () => {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'PER_ROOM',
    unitPrice: '',
    description: '',
  });

  // Load services from API
  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/services');
      if (response.success && response.data) {
        setServices(response.data);
      } else {
        setServices([]);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Không thể tải danh sách dịch vụ');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = services.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchType = !typeFilter || s.type === typeFilter;
    return matchSearch && matchType;
  });

  const handleAddService = () => {
    setEditingService(null);
    setFormData({ name: '', type: 'PER_ROOM', unitPrice: '', description: '' });
    setShowForm(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setFormData(service);
    setShowForm(true);
  };

  const handleSaveService = async () => {
    if (!formData.name || !formData.unitPrice) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const payload = {
        name: formData.name,
        type: formData.type,
        unitPrice: parseFloat(formData.unitPrice),
        description: formData.description || '',
      };

      const response = editingService
        ? await api.put(`/services/${editingService.id}`, payload)
        : await api.post('/services', payload);

      if (response.success) {
        toast.success(editingService ? 'Cập nhật dịch vụ thành công' : 'Thêm dịch vụ thành công');
        setShowForm(false);
        fetchServices();
      } else {
        toast.error(response.message || 'Lỗi khi lưu dịch vụ');
      }
    } catch (error) {
      console.error('Error saving service:', error);
      toast.error('Lỗi khi lưu dịch vụ');
    }
  };

  const handleDeleteService = async (service) => {
    if (!confirm(`Bạn chắc chắn muốn xóa dịch vụ ${service.name}?`)) {
      return;
    }

    try {
      const response = await api.delete(`/services/${service.id}`);
      if (response.success) {
        toast.success('Xóa dịch vụ thành công');
        fetchServices();
      } else {
        toast.error(response.message || 'Lỗi khi xóa dịch vụ');
      }
    } catch (error) {
      console.error('Error deleting service:', error);
      toast.error('Lỗi khi xóa dịch vụ');
    }
  };

  const columns = [
    { key: 'name', label: 'Tên Dịch Vụ' },
    {
      key: 'type',
      label: 'Loại Tính Phí',
      render: (value) => <Badge label={SERVICE_TYPE[value]?.label} color="bg-blue-500" />,
    },
    {
      key: 'unitPrice',
      label: 'Đơn Giá',
      render: (value) => formatCurrency(value),
    },
    { key: 'description', label: 'Mô Tả' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Dịch Vụ</h1>
          <p className="text-gray-600 mt-2">Tổng số: {services.length} dịch vụ</p>
        </div>
        <button
          onClick={handleAddService}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={20} />
          <span>Thêm Dịch Vụ</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tìm kiếm dịch vụ</label>
            <div className="flex items-center gap-2">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="Điện, Nước, Internet..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lọc theo loại tính phí</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Tất cả loại</option>
              <option value="METER">Theo chỉ số</option>
              <option value="PER_PERSON">Theo người</option>
              <option value="PER_ROOM">Theo phòng</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow">
        <DataTable
          columns={columns}
          data={filteredServices}
          onEdit={handleEditService}
          onDelete={handleDeleteService}
          loading={loading}
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingService ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ mới'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên Dịch Vụ</label>
                <input
                  type="text"
                  placeholder="Điện"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại Tính Phí</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="METER">Theo chỉ số</option>
                  <option value="PER_PERSON">Theo người</option>
                  <option value="PER_ROOM">Theo phòng</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Đơn Giá (VNĐ)</label>
                <input
                  type="number"
                  placeholder="3500"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô Tả</label>
                <textarea
                  placeholder="Mô tả dịch vụ..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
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
                onClick={handleSaveService}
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

export default ServiceManager;
