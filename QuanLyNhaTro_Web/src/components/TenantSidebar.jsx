import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, AlertCircle, LogOut, Menu, X, Home, Clipboard } from 'lucide-react';
import { useState } from 'react';
import useAuthStore from '../store/authStore';

const TenantSidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/tenant/dashboard' },
    { icon: Home, label: 'Xem phòng trống', path: '/browse-rooms' },
    { icon: Clipboard, label: 'Hợp đồng của tôi', path: '/tenant/contracts' },
    { icon: FileText, label: 'Hóa đơn', path: '/tenant/invoices' },
    { icon: AlertCircle, label: 'Báo cáo sự cố', path: '/tenant/tickets' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-white rounded-lg shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-white shadow-lg transition-transform duration-300 z-40
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 w-64
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold text-primary" style={{ fontSize: 19 }}>🏠 Quản Lý Nhà Trọ</h1>
            <p className="text-sm text-gray-600 mt-1">Cánh cửa của tôi</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/tenant/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                    isActive
                      ? 'bg-primary text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
                onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* User info */}
          <div className="p-4 border-t">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                {user?.name?.charAt(0) || 'T'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user?.name || 'Tenant'}</p>
                <p className="text-sm text-gray-600 truncate">{user?.email || 'tenant@example.com'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
            >
              <LogOut size={18} />
              <span className="font-medium">Đăng xuất</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default TenantSidebar;
