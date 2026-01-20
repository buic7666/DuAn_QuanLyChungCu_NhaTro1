import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  // Demo accounts: admin@example.com / admin123, user@example.com / user123
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Vui lòng nhập email và mật khẩu!');
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      let user = null;
      if (formData.email === 'admin@example.com' && formData.password === 'admin123') {
        user = { id: 1, email: formData.email, name: 'Admin', role: 'ADMIN' };
      } else if (formData.email === 'user@example.com' && formData.password === 'user123') {
        user = { id: 2, email: formData.email, name: 'Nguyễn Văn A', role: 'USER' };
      } else if (formData.email === 'tenant@example.com' && formData.password === 'tenant123') {
        user = { id: 3, email: formData.email, name: 'Trần Thị B', role: 'USER' };
      } else {
        toast.error('Email hoặc mật khẩu không đúng!');
        setLoading(false);
        return;
      }

      const token = `token_${Date.now()}`;
      login(user, token);
      toast.success('Đăng nhập thành công!');

      if (user.role === 'ADMIN') {
        navigate('/');
      } else {
        navigate('/tenant/dashboard');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-blue-400 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
            <span className="text-3xl">🏠</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">QuanLyNhaTro</h1>
          <p className="text-gray-600 mt-2">Hệ thống quản lý nhà trọ</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="admin@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Demo: admin@example.com hoặc user@example.com</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Demo: admin123 hoặc user123</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors disabled:opacity-50"
          >
            <LogIn size={20} />
            {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
          </button>
        </form>

        {/* Demo accounts info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-sm text-gray-900 mb-2">Tài khoản Demo:</h3>
          <ul className="text-xs text-gray-700 space-y-1">
            <li>👨‍💼 Admin: <code className="bg-gray-200 px-1">admin@example.com</code> / <code className="bg-gray-200 px-1">admin123</code></li>
            <li>👤 User 1: <code className="bg-gray-200 px-1">user@example.com</code> / <code className="bg-gray-200 px-1">user123</code></li>
            <li>👤 User 2: <code className="bg-gray-200 px-1">tenant@example.com</code> / <code className="bg-gray-200 px-1">tenant123</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
