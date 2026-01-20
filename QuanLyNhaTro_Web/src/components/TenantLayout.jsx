import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import TenantSidebar from './TenantSidebar';

const TenantLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      <TenantSidebar />
      <main className="flex-1 lg:ml-64">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default TenantLayout;
