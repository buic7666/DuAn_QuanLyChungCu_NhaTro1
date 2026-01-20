import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import { CONTRACT_STATUS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const ContractManager = () => {
    const [contracts, setContracts] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingContract, setEditingContract] = useState(null);
    const [formData, setFormData] = useState({
        contractNumber: '',
        tenantName: '',
        tenantPhone: '',
        roomCode: '',
        startDate: '',
        endDate: '',
        depositAmount: '',
        membersCount: 1,
        status: 'PENDING',
    });

    // Load contracts from API
    useEffect(() => {
        fetchContracts();
    }, []);

    const fetchContracts = async () => {
        setLoading(true);
        try {
            const response = await api.get('/contracts');
            if (response.success && response.data) {
                setContracts(response.data);
            } else {
                setContracts([]);
            }
        } catch (error) {
            console.error('Error fetching contracts:', error);
            toast.error('Không thể tải danh sách hợp đồng');
            setContracts([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredContracts = contracts.filter(c => {
        const q = search.toLowerCase();
        const matchSearch =
            c.contractNumber.toLowerCase().includes(q) ||
            c.tenantName.toLowerCase().includes(q) ||
            c.roomCode.toLowerCase().includes(q);
        const matchStatus = !statusFilter || c.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const handleAdd = () => {
        setEditingContract(null);
        setFormData({
            contractNumber: '',
            tenantName: '',
            tenantPhone: '',
            roomCode: '',
            startDate: '',
            endDate: '',
            depositAmount: '',
            membersCount: 1,
            status: 'PENDING',
        });
        setShowForm(true);
    };

    const handleEdit = (contract) => {
        setEditingContract(contract);
        setFormData(contract);
        setShowForm(true);
    };

    const handleDelete = async (contract) => {
        if (!confirm(`Xóa hợp đồng ${contract.contractNumber}?`)) {
            return;
        }
        
        try {
            const response = await api.delete(`/contracts/${contract.id}`);
            if (response.success) {
                toast.success('Xóa hợp đồng thành công');
                fetchContracts();
            } else {
                toast.error(response.message || 'Lỗi khi xóa hợp đồng');
            }
        } catch (error) {
            console.error('Error deleting contract:', error);
            toast.error('Lỗi khi xóa hợp đồng');
        }
    };

    const handleSave = async () => {
        if (!formData.contractNumber || !formData.tenantName || !formData.roomCode) {
            toast.error('Vui lòng điền đầy đủ thông tin');
            return;
        }

        try {
            const payload = {
                contractNumber: formData.contractNumber,
                tenantName: formData.tenantName,
                tenantPhone: formData.tenantPhone,
                roomCode: formData.roomCode,
                startDate: formData.startDate,
                endDate: formData.endDate,
                depositAmount: parseFloat(formData.depositAmount || 0),
                membersCount: parseInt(formData.membersCount || 1),
                status: formData.status,
            };

            const response = editingContract
                ? await api.put(`/contracts/${editingContract.id}`, payload)
                : await api.post('/contracts', payload);

            if (response.success) {
                toast.success(editingContract ? 'Cập nhật hợp đồng thành công' : 'Thêm hợp đồng thành công');
                setShowForm(false);
                fetchContracts();
            } else {
                toast.error(response.message || 'Lỗi khi lưu hợp đồng');
            }
        } catch (error) {
            console.error('Error saving contract:', error);
            toast.error('Lỗi khi lưu hợp đồng');
        }
    };

    const columns = [
        { key: 'contractNumber', label: 'Số HĐ' },
        { key: 'tenantName', label: 'Khách thuê' },
        { key: 'roomCode', label: 'Phòng' },
        { key: 'membersCount', label: 'Số người' },
        { key: 'depositAmount', label: 'Cọc', render: (v) => formatCurrency(v) },
        { key: 'startDate', label: 'Bắt đầu', render: (v) => formatDate(v) },
        { key: 'endDate', label: 'Kết thúc', render: (v) => formatDate(v) },
        { key: 'status', label: 'Trạng thái', render: (v) => <Badge label={CONTRACT_STATUS[v]?.label} color={CONTRACT_STATUS[v]?.badge} /> },
    ];

    return (
        <div>
            {/* Header */}
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quản lý Hợp đồng</h1>
                    <p className="text-gray-600 mt-2">Tổng số: {contracts.length} hợp đồng</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                    <Plus size={20} />
                    <span>Thêm Hợp đồng</span>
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
                                placeholder="Số HĐ, tên khách, phòng..."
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
                            <option value="">Tất cả</option>
                            <option value="PENDING">Chờ ký</option>
                            <option value="ACTIVE">Hoạt động</option>
                            <option value="ENDED">Kết thúc</option>
                            <option value="CANCELLED">Hủy</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow">
                <DataTable
                    columns={columns}
                    data={filteredContracts}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    loading={loading}
                />
            </div>

            {/* Form modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {editingContract ? 'Chỉnh sửa hợp đồng' : 'Thêm hợp đồng mới'}
                            </h2>
                            <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">✕</button>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Số HĐ</label>
                                <input
                                    type="text"
                                    placeholder="CT-202601-001"
                                    value={formData.contractNumber}
                                    onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Khách thuê</label>
                                <input
                                    type="text"
                                    placeholder="Nguyễn Văn A"
                                    value={formData.tenantName}
                                    onChange={(e) => setFormData({ ...formData, tenantName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
                                <input
                                    type="text"
                                    placeholder="0901234567"
                                    value={formData.tenantPhone}
                                    onChange={(e) => setFormData({ ...formData, tenantPhone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
                                <input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
                                <input
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tiền cọc (VNĐ)</label>
                                <input
                                    type="number"
                                    placeholder="3000000"
                                    value={formData.depositAmount}
                                    onChange={(e) => setFormData({ ...formData, depositAmount: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Số người</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={formData.membersCount}
                                    onChange={(e) => setFormData({ ...formData, membersCount: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                >
                                    <option value="PENDING">Chờ ký</option>
                                    <option value="ACTIVE">Hoạt động</option>
                                    <option value="ENDED">Kết thúc</option>
                                    <option value="CANCELLED">Hủy</option>
                                </select>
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
                                onClick={handleSave}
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

export default ContractManager;