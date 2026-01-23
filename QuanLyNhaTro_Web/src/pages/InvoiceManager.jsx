import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Download, CheckCircle, XCircle } from 'lucide-react';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import { INVOICE_STATUS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const InvoiceManager = () => {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [formData, setFormData] = useState({
    roomCode: '',
    invoiceNumber: '',
    month: '',
    totalAmount: '',
    status: 'PENDING',
    dueDate: '',
  });

  // Load invoices from API
  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/invoices');
      if (response.success && response.data) {
        setInvoices(response.data);
      } else {
        setInvoices([]);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error('Không thể tải danh sách hóa đơn');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchSearch =
      inv.roomCode.toLowerCase().includes(search.toLowerCase()) ||
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAddInvoice = () => {
    setEditingInvoice(null);
    setFormData({
      roomCode: '',
      invoiceNumber: '',
      month: '',
      totalAmount: '',
      status: 'PENDING',
      dueDate: '',
    });
    setShowForm(true);
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setFormData(invoice);
    setShowForm(true);
  };

  const handleSaveInvoice = async () => {
    if (!formData.invoiceNumber || !formData.roomCode || !formData.totalAmount) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const payload = {
        invoiceNumber: formData.invoiceNumber,
        roomCode: formData.roomCode,
        month: formData.month,
        totalAmount: parseFloat(formData.totalAmount),
        status: formData.status,
        dueDate: formData.dueDate,
      };

      const response = editingInvoice
        ? await api.put(`/invoices/${editingInvoice.id}`, payload)
        : await api.post('/invoices', payload);

      if (response.success) {
        toast.success(editingInvoice ? 'Cập nhật hóa đơn thành công' : 'Thêm hóa đơn thành công');
        setShowForm(false);
        fetchInvoices();
      } else {
        toast.error(response.message || 'Lỗi khi lưu hóa đơn');
      }
    } catch (error) {
      console.error('Error saving invoice:', error);
      toast.error('Lỗi khi lưu hóa đơn');
    }
  };

  const handleDeleteInvoice = async (invoice) => {
    if (!confirm(`Bạn chắc chắn muốn xóa hóa đơn này?`)) {
      return;
    }

    try {
      const response = await api.delete(`/invoices/${invoice.id}`);
      if (response.success) {
        toast.success('Xóa hóa đơn thành công');
        fetchInvoices();
      } else {
        toast.error(response.message || 'Lỗi khi xóa hóa đơn');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      toast.error('Lỗi khi xóa hóa đơn');
    }
  };

  const handleDownloadPDF = (invoice) => {
    alert(`Tải PDF hóa đơn: ${invoice.invoiceNumber}`);
  };

  const handleConfirmPayment = async (invoiceId) => {
    try {
      const response = await api.post(`/invoices/${invoiceId}/confirm-payment`);
      if (response.success) {
        toast.success('Đã xác nhận thanh toán');
        fetchInvoices();
      } else {
        toast.error(response.message || 'Không thể xác nhận thanh toán');
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      toast.error('Lỗi khi xác nhận thanh toán');
    }
  };

  const handleRejectPayment = async (invoiceId) => {
    try {
      const response = await api.post(`/invoices/${invoiceId}/reject-payment`);
      if (response.success) {
        toast.success('Đã từ chối thanh toán');
        fetchInvoices();
      } else {
        toast.error(response.message || 'Không thể từ chối thanh toán');
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error('Lỗi khi từ chối thanh toán');
    }
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Số HĐ' },
    { key: 'roomCode', label: 'Phòng' },
    { key: 'month', label: 'Kỳ' },
    {
      key: 'totalAmount',
      label: 'Tổng Tiền',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'status',
      label: 'Trạng Thái',
      render: (value) => <Badge label={INVOICE_STATUS[value]?.label} color={INVOICE_STATUS[value]?.badge} />,
    },
    {
      key: 'dueDate',
      label: 'Hạn Thanh Toán',
      render: (value) => formatDate(value),
    },
    {
      key: 'actions',
      label: 'Thao Tác',
      render: (_, invoice) => (
        <div className="flex gap-2">
          {invoice.status === 'PROCESSING' && (
            <>
              <button
                onClick={() => handleConfirmPayment(invoice.id)}
                className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                title="Xác nhận thanh toán"
              >
                <CheckCircle size={18} />
              </button>
              <button
                onClick={() => handleRejectPayment(invoice.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Từ chối thanh toán"
              >
                <XCircle size={18} />
              </button>
            </>
          )}
          <button
            onClick={() => handleEditInvoice(invoice)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Sửa"
          >
            <Edit2 size={18} />
          </button>
          <button
            onClick={() => handleDeleteInvoice(invoice.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Xóa"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Hóa Đơn</h1>
          <p className="text-gray-600 mt-2">Tổng số: {invoices.length} hóa đơn</p>
        </div>
        <button
          onClick={handleAddInvoice}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus size={20} />
          <span>Tạo Hóa Đơn</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tìm kiếm</label>
            <div className="flex items-center gap-2">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="Số HĐ hoặc phòng..."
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
              <option value="PENDING">Chưa thanh toán</option>
              <option value="PAID">Đã thanh toán</option>
              <option value="OVERDUE">Quá hạn</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow">
        <DataTable
          columns={columns}
          data={filteredInvoices}
          onEdit={handleEditInvoice}
          onDelete={handleDeleteInvoice}
          loading={loading}
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingInvoice ? 'Chỉnh sửa hóa đơn' : 'Tạo hóa đơn mới'}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Số HĐ</label>
                <input
                  type="text"
                  placeholder="INV-202601-001"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kỳ (YYYY-MM)</label>
                <input
                  type="text"
                  placeholder="2026-01"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tổng Tiền (VNĐ)</label>
                <input
                  type="number"
                  placeholder="3875000"
                  value={formData.totalAmount}
                  onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trạng Thái</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="PENDING">Chưa thanh toán</option>
                  <option value="PAID">Đã thanh toán</option>
                  <option value="OVERDUE">Quá hạn</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hạn Thanh Toán</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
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
                onClick={handleSaveInvoice}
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

export default InvoiceManager;
