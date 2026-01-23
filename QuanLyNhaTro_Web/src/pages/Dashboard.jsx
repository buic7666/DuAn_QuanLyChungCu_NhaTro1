import { useState, useEffect } from 'react';
import { Building2, DoorOpen, Users, Receipt } from 'lucide-react';
import Card from '../components/Card';
import toast from 'react-hot-toast';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBuildings: 0,
    totalRooms: 0,
    occupiedRooms: 0,
    reservedRooms: 0,
    totalTenants: 0,
    monthlyRevenue: 0,
    pendingInvoices: 0,
    overduePaid: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch all necessary data in parallel
      const [buildingsRes, roomsRes, contractsRes, invoicesRes] = await Promise.all([
        api.get('/buildings'),
        api.get('/rooms'),
        api.get('/contracts'),
        api.get('/invoices'),
      ]);

      let totalBuildings = 0;
      let totalRooms = 0;
      let occupiedRooms = 0;
      let reservedRooms = 0;
      let totalTenants = 0;
      let monthlyRevenue = 0;
      let pendingInvoices = 0;
      let overduePaid = 0;

      // Process buildings
      if (buildingsRes.success && buildingsRes.data) {
        totalBuildings = buildingsRes.data.length;
      }

      // Process rooms
      if (roomsRes.success && roomsRes.data) {
        totalRooms = roomsRes.data.length;
        occupiedRooms = roomsRes.data.filter(r => r.status === 'OCCUPIED').length;
      }

      // Process contracts (to count unique tenants & rooms đang cọc)
      if (contractsRes.success && contractsRes.data) {
        // Chỉ đếm số người thuê unique (không trùng lặp) từ hợp đồng ACTIVE
        const activeTenantIds = contractsRes.data
          .filter(c => c.status === 'ACTIVE')
          .map(c => c.tenantId)
          .filter(id => id != null); // loại bỏ null/undefined
        
        // Đếm số tenant unique bằng Set
        totalTenants = new Set(activeTenantIds).size;

        // Đếm số phòng đang ở trạng thái "cọc" dựa trên hợp đồng PENDING
        const pendingRoomCodes = contractsRes.data
          .filter(c => c.status === 'PENDING')
          .map(c => c.roomCode)
          .filter(code => code); // loại bỏ null/empty
        reservedRooms = new Set(pendingRoomCodes).size;
      }

      // Process invoices
      if (invoicesRes.success && invoicesRes.data) {
        pendingInvoices = invoicesRes.data.filter(inv => inv.status === 'PENDING').length;
        monthlyRevenue = invoicesRes.data
          .filter(inv => inv.status === 'PAID')
          .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
      }

      setStats({
        totalBuildings,
        totalRooms,
        occupiedRooms,
        reservedRooms,
        totalTenants,
        monthlyRevenue,
        pendingInvoices,
        overduePaid,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Lỗi khi tải thống kê');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">TRANG CHỦ</h1>
        <p className="text-gray-600 mt-2">Chào mừng trở lại ADMIN chở lại</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card
          icon={Building2}
          title="Tòa nhà"
          value={stats.totalBuildings}
          subtitle="Tổng số tòa nhà"
        />
        <Card
          icon={DoorOpen}
          title="Phòng"
          value={`${stats.occupiedRooms}/${stats.totalRooms}`}
          subtitle="Phòng đang sử dụng"
        />
        <Card
          icon={Users}
          title="Khách thuê"
          value={stats.totalTenants}
          subtitle="Tổng khách hiện tại"
        />
        <Card
          icon={Receipt}
          title="Doanh thu tháng này"
          value={stats.monthlyRevenue.toLocaleString('vi-VN')}
          subtitle="VNĐ"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Room Status Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Trạng thái phòng</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Trống</span>
                <span className="text-sm font-bold text-gray-900">{stats.totalRooms - stats.occupiedRooms - stats.reservedRooms}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{width: '30%'}}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Đang ở</span>
                <span className="text-sm font-bold text-gray-900">{stats.occupiedRooms}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{width: '70%'}}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Đang cọc</span>
                <span className="text-sm font-bold text-gray-900">{stats.reservedRooms}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{width: '10%'}}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Hoạt động gần đây</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Hợp đồng mới ký</p>
                <p className="text-xs text-gray-500">Phòng 101 - Hôm nay</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Hóa đơn được tạo</p>
                <p className="text-xs text-gray-500">Tháng 1/2026 - Hôm qua</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Thanh toán quá hạn</p>
                <p className="text-xs text-gray-500">Phòng 205 - 5 ngày trước</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
