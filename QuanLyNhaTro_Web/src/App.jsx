import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";
import AdminLayout from "./components/AdminLayout";
import TenantLayout from "./components/TenantLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import RoomManager from "./pages/RoomManager";
import BuildingManager from "./pages/BuildingManager";
import ServiceManager from "./pages/ServiceManager";
import ContractManager from "./pages/ContractManager";
import MeterReadingManager from "./pages/MeterReadingManager";
import InvoiceManager from "./pages/InvoiceManager";
import TenantDashboard from "./pages/TenantDashboard";
import TenantInvoices from "./pages/TenantInvoices";
import TenantTickets from "./pages/TenantTickets";
import "./index.css";

// Route Guards
const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const ProtectedTenantRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || user?.role !== 'USER') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/buildings" element={<BuildingManager />} />
          <Route path="/rooms" element={<RoomManager />} />
          <Route path="/services" element={<ServiceManager />} />
          <Route path="/contracts" element={<ContractManager />} />
          <Route path="/meter-readings" element={<MeterReadingManager />} />
          <Route path="/invoices" element={<InvoiceManager />} />
        </Route>

        {/* Tenant Routes */}
        <Route
          element={
            <ProtectedTenantRoute>
              <TenantLayout />
            </ProtectedTenantRoute>
          }
        >
          <Route path="/tenant/dashboard" element={<TenantDashboard />} />
          <Route path="/tenant/invoices" element={<TenantInvoices />} />
          <Route path="/tenant/tickets" element={<TenantTickets />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;