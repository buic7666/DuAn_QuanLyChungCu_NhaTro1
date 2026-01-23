import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";
import AdminLayout from "./components/AdminLayout";
import TenantLayout from "./components/TenantLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BrowseRooms from "./pages/BrowseRooms";
import RoomManager from "./pages/RoomManager";
import BuildingManager from "./pages/BuildingManager";
import ServiceManager from "./pages/ServiceManager";
import ContractManager from "./pages/ContractManager";
import MeterReadingManager from "./pages/MeterReadingManager";
import InvoiceManager from "./pages/InvoiceManager";
import TenantDashboard from "./pages/TenantDashboard";
import TenantInvoices from "./pages/TenantInvoices";
import TenantTickets from "./pages/TenantTickets";
import TenantContracts from "./pages/TenantContracts";
import AdminTickets from "./pages/AdminTickets";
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
        <Route path="/register" element={<Register />} />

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
          <Route path="/tickets" element={<AdminTickets />} />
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
          <Route path="/tenant/contracts" element={<TenantContracts />} />
          <Route path="/tenant/invoices" element={<TenantInvoices />} />
          <Route path="/tenant/tickets" element={<TenantTickets />} />
          <Route path="/browse-rooms" element={<BrowseRooms />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;