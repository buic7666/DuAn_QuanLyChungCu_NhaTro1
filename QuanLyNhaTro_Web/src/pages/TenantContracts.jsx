import { useEffect, useState } from 'react';
import { FileText, Calendar, DollarSign, Users, Home, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Badge from '../components/Badge';
import { CONTRACT_STATUS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const TenantContracts = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    if (user?.id) {
      fetchMyContracts();
    }
  }, [user]);

  const fetchMyContracts = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/contracts/user/${user.id}`);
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

  const handleCancelDeposit = async (contractId, contractStatus) => {
    const isCancellingRent = contractStatus === 'ACTIVE';
    const confirmMsg = isCancellingRent 
      ? 'Bạn có chắc muốn hủy hợp đồng thuê phòng? Phòng sẽ trở lại trạng thái trống.'
      : 'Bạn có chắc muốn hủy đặt cọc? Tiền cọc sẽ không được hoàn lại.';

    if (!confirm(confirmMsg)) {
      return;
    }

    try {
      const response = await api.put(`/contracts/${contractId}/cancel`);
      
      if (response.success) {
        toast.success(isCancellingRent ? 'Đã hủy hợp đồng thuê phòng' : 'Đã hủy đặt cọc');
        fetchMyContracts();
      } else {
        toast.error(response.message || 'Lỗi khi hủy hợp đồng');
      }
    } catch (error) {
      console.error('Error canceling contract:', error);
      toast.error('Lỗi khi hủy hợp đồng');
    }
  };

  const activeContracts = contracts.filter(c => c.status === 'ACTIVE');
  const pendingContracts = contracts.filter(c => c.status === 'PENDING');
  const endedContracts = contracts.filter(c => c.status === 'ENDED');
  const cancelledContracts = contracts.filter(c => c.status === 'CANCELLED');

  const ContractCard = ({ contract }) => {
    const isActive = contract.status === 'ACTIVE';
    const isPending = contract.status === 'PENDING';
    const isEnded = contract.status === 'ENDED';
    const isCancelled = contract.status === 'CANCELLED';
    
    return (
      <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${
        isActive ? 'border-green-500' : isPending ? 'border-amber-500' : isEnded ? 'border-gray-400' : 'border-red-400'
      }`}>
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-lg ${
              isActive ? 'bg-green-100' : isPending ? 'bg-amber-100' : isEnded ? 'bg-gray-100' : 'bg-red-100'
            }`}>
              <Home size={24} className={
                isActive ? 'text-green-600' : isPending ? 'text-amber-600' : isEnded ? 'text-gray-600' : 'text-red-600'
              } />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{contract.roomCode}</h3>
              <p className="text-sm text-gray-600">Hợp đồng #{contract.contractNumber}</p>
            </div>
          </div>
          <Badge 
            label={CONTRACT_STATUS[contract.status]?.label} 
            color={CONTRACT_STATUS[contract.status]?.badge} 
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-gray-400" />
            <div>
              <p className="text-gray-600">Bắt đầu</p>
              <p className="font-semibold">{formatDate(contract.startDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-gray-400" />
            <div>
              <p className="text-gray-600">Kết thúc</p>
              <p className="font-semibold">{formatDate(contract.endDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign size={16} className="text-gray-400" />
            <div>
              <p className="text-gray-600">Tiền cọc</p>
              <p className="font-semibold text-primary">{formatCurrency(contract.depositAmount)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users size={16} className="text-gray-400" />
            <div>
              <p className="text-gray-600">Số người</p>
              <p className="font-semibold">{contract.membersCount} người</p>
            </div>
          </div>
        </div>

        {isPending && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <button
              onClick={() => handleCancelDeposit(contract.id, contract.status)}
              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm flex items-center justify-center gap-2"
            >
              <XCircle size={16} />
              Hủy đặt cọc
            </button>
          </div>
        )}

        {isActive && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            <button
              onClick={() => handleCancelDeposit(contract.id, contract.status)}
              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm flex items-center justify-center gap-2"
            >
              <XCircle size={16} />
              Hủy hợp đồng
            </button>
            <div className="flex-1 px-4 py-2 text-sm text-gray-600 flex items-center justify-center">
              ⚠️ Phòng sẽ trở lại trạng thái trống
            </div>
          </div>
        )}

        {!isPending && !isActive && (
          <div className="mt-4 pt-4 border-t">
            {isEnded && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle size={16} />
                <span>Hợp đồng đã kết thúc</span>
              </div>
            )}
            {isCancelled && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <XCircle size={16} />
                <span>Hợp đồng bị hủy</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Hợp Đồng Của Tôi</h1>
        <p className="text-gray-600 mt-2">
          Quản lý các phòng đang thuê và đặt cọc
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Home size={24} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Đang thuê</p>
              <p className="text-2xl font-bold text-gray-900">{activeContracts.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-lg">
              <AlertCircle size={24} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Đang cọc</p>
              <p className="text-2xl font-bold text-gray-900">{pendingContracts.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gray-100 rounded-lg">
              <FileText size={24} className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Tổng hợp đồng</p>
              <p className="text-2xl font-bold text-gray-900">{contracts.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Phòng đang thuê */}
      {activeContracts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-green-600" />
            Phòng Đang Thuê
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeContracts.map(contract => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        </div>
      )}

      {/* Phòng đang cọc */}
      {pendingContracts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle size={20} className="text-amber-600" />
            Phòng Đang Đặt Cọc
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingContracts.map(contract => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        </div>
      )}

      {/* Hợp đồng đã kết thúc */}
      {endedContracts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-gray-600" />
            Hợp Đồng Đã Kết Thúc
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {endedContracts.map(contract => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        </div>
      )}

      {/* Hợp đồng bị hủy */}
      {cancelledContracts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <XCircle size={20} className="text-red-600" />
            Hợp Đồng Bị Hủy
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cancelledContracts.map(contract => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {contracts.length === 0 && (
        <div className="text-center py-12">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Chưa có hợp đồng nào
          </h3>
          <p className="text-gray-600">
            Hãy tìm và thuê phòng để bắt đầu!
          </p>
        </div>
      )}
    </div>
  );
};

export default TenantContracts;
