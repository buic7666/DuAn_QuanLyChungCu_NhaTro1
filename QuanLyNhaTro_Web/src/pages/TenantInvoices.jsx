import { useState, useEffect } from 'react';
import { Download, ChevronDown, AlertCircle } from 'lucide-react';
import Badge from '../components/Badge';
import { INVOICE_STATUS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const TenantInvoices = () => {
  const { user } = useAuthStore();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      // Pass tenantId to filter invoices for current user
      const response = await api.get('/invoices', { 
        params: user ? { tenantId: user.id } : {} 
      });
      if (response.success && response.data) {
        // Format invoices with details array
        const formattedInvoices = response.data.map(inv => ({
          ...inv,
          details: [
            { item: 'Tiền phòng', amount: inv.roomRent || 0 },
            { item: 'Tiền điện', amount: inv.electricBill || 0 },
            { item: 'Tiền nước', amount: inv.waterBill || 0 },
            { item: 'Phí dịch vụ', amount: inv.serviceFee || 0 },
          ],
        }));
        
        // Sort: unpaid first, then by date
        formattedInvoices.sort((a, b) => {
          if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
          if (a.status !== 'PENDING' && b.status === 'PENDING') return 1;
          return new Date(b.month) - new Date(a.month);
        });
        
        setInvoices(formattedInvoices);
      } else {
        setInvoices([]);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error('Lỗi khi tải danh sách hóa đơn');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayment = async (invoiceId) => {
    try {
      const response = await api.post(`/invoices/${invoiceId}/request-payment`);
      if (response.success) {
        toast.success('Đã gửi yêu cầu thanh toán. Vui lòng đợi admin xác nhận.');
        fetchInvoices(); // Reload to see updated status
      } else {
        toast.error(response.message || 'Không thể gửi yêu cầu thanh toán');
      }
    } catch (error) {
      console.error('Error requesting payment:', error);
      toast.error('Lỗi khi gửi yêu cầu thanh toán');
    }
  };

  // Calculate unpaid invoices and total
  const unpaidInvoices = invoices.filter(inv => inv.status === 'PENDING');
  const processingInvoices = invoices.filter(inv => inv.status === 'PROCESSING');
  const totalUnpaid = unpaidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const paidInvoices = invoices.filter(inv => inv.status === 'PAID');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Tra cứu Hóa đơn</h1>
      <p className="text-gray-600 mb-8">Xem chi tiết hóa đơn và lịch sử thanh toán</p>

      {/* Unpaid Invoice Summary */}
      {unpaidInvoices.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-4">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-red-900 mb-2">⚠️ Hóa đơn chưa thanh toán</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-red-700">Số lượng hóa đơn</p>
                  <p className="text-2xl font-bold text-red-600">{unpaidInvoices.length}</p>
                </div>
                <div>
                  <p className="text-sm text-red-700">Tổng tiền chưa thanh toán</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(totalUnpaid)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                  💳 Thanh toán ngay
                </button>
                <button 
                  onClick={() => document.getElementById('unpaid-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Invoices */}
      {invoices.length > 0 ? (
        <>
          {/* Unpaid Invoices Section */}
          {unpaidInvoices.length > 0 && (
            <div id="unpaid-section" className="bg-white rounded-lg shadow mb-6 overflow-hidden">
              <div className="bg-orange-50 px-6 py-4 border-b border-orange-200">
                <h3 className="font-bold text-lg text-orange-900 flex items-center gap-2">
                  <AlertCircle size={20} />
                  Hóa đơn chưa thanh toán ({unpaidInvoices.length})
                </h3>
              </div>
              <div className="divide-y">
                {unpaidInvoices.map((invoice) => (
                  <div key={invoice.id} className="p-6">
                    <button
                      onClick={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
                      className="w-full flex justify-between items-center hover:bg-gray-50 transition-colors -m-6 p-6"
                    >
                      <div className="flex items-center gap-4 text-left flex-1">
                        <div>
                          <p className="font-semibold text-gray-900">{invoice.month}</p>
                          <p className="text-sm text-gray-600">Hạn: {formatDate(invoice.dueDate)}</p>
                        </div>
                        <div className="ml-auto">
                          <p className="font-bold text-lg text-red-600">{formatCurrency(invoice.totalAmount)}</p>
                        </div>
                        <Badge label="Chưa thanh toán" color="bg-red-500" />
                      </div>
                      <ChevronDown
                        size={20}
                        className={`text-gray-400 transition-transform ml-2 ${expandedId === invoice.id ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {expandedId === invoice.id && (
                      <div className="bg-gray-50 p-4 mt-4 rounded-lg space-y-2">
                        {invoice.details.map((detail, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700">{detail.item}</span>
                            <span className="font-medium">{formatCurrency(detail.amount)}</span>
                          </div>
                        ))}
                        <div className="mt-3 pt-3 border-t border-gray-300">
                          <button 
                            onClick={() => handleRequestPayment(invoice.id)}
                            className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                          >
                            💳 Thanh toán
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Processing Invoices Section */}
          {processingInvoices.length > 0 && (
            <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
              <div className="bg-yellow-50 px-6 py-4 border-b border-yellow-200">
                <h3 className="font-bold text-lg text-yellow-900 flex items-center gap-2">
                  ⏳ Hóa đơn đang xử lý ({processingInvoices.length})
                </h3>
              </div>
              <div className="divide-y">
                {processingInvoices.map((invoice) => (
                  <div key={invoice.id} className="p-6">
                    <button
                      onClick={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
                      className="w-full flex justify-between items-center hover:bg-gray-50 transition-colors -m-6 p-6"
                    >
                      <div className="flex items-center gap-4 text-left flex-1">
                        <div>
                          <p className="font-semibold text-gray-900">{invoice.month}</p>
                          <p className="text-sm text-gray-600">Chờ admin xác nhận</p>
                        </div>
                        <div className="ml-auto">
                          <p className="font-bold text-lg text-yellow-600">{formatCurrency(invoice.totalAmount)}</p>
                        </div>
                        <Badge label="Đang xử lý" color="bg-yellow-500" />
                      </div>
                      <ChevronDown
                        size={20}
                        className={`text-gray-400 transition-transform ml-2 ${expandedId === invoice.id ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {expandedId === invoice.id && (
                      <div className="bg-gray-50 p-4 mt-4 rounded-lg space-y-2">
                        {invoice.details.map((detail, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700">{detail.item}</span>
                            <span className="font-medium">{formatCurrency(detail.amount)}</span>
                          </div>
                        ))}
                        <div className="mt-3 pt-3 border-t border-gray-300 text-sm text-yellow-600 font-medium">
                          ⏳ Đang chờ admin xác nhận thanh toán...
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Paid Invoices Section */}
          {paidInvoices.length > 0 && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="bg-green-50 px-6 py-4 border-b border-green-200">
                <h3 className="font-bold text-lg text-green-900">✓ Lịch sử hóa đơn đã thanh toán ({paidInvoices.length})</h3>
              </div>

              <div className="divide-y">
                {paidInvoices.map((invoice) => (
                  <div key={invoice.id} className="p-6">
                    <button
                      onClick={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
                      className="w-full flex justify-between items-center hover:bg-gray-50 transition-colors -m-6 p-6"
                    >
                      <div className="flex items-center gap-4 text-left flex-1">
                        <div>
                          <p className="font-semibold text-gray-900">{invoice.month}</p>
                          <p className="text-sm text-gray-600">Ngày thanh toán: {formatDate(invoice.paidDate)}</p>
                        </div>
                        <div className="ml-auto">
                          <p className="font-bold text-lg text-gray-900">{formatCurrency(invoice.totalAmount)}</p>
                        </div>
                        <Badge label="Đã thanh toán" color="bg-green-500" />
                      </div>
                      <ChevronDown
                        size={20}
                        className={`text-gray-400 transition-transform ml-2 ${expandedId === invoice.id ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {expandedId === invoice.id && (
                      <div className="bg-gray-50 p-4 mt-4 rounded-lg space-y-2">
                        {invoice.details.map((detail, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700">{detail.item}</span>
                            <span className="font-medium">{formatCurrency(detail.amount)}</span>
                          </div>
                        ))}
                        {invoice.paidDate && (
                          <div className="mt-3 pt-3 border-t border-gray-300 text-xs text-green-600 font-medium">
                            ✓ Đã thanh toán ngày {formatDate(invoice.paidDate)}
                          </div>
                        )}
                        <button className="w-full mt-3 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 flex items-center justify-center gap-2 text-sm">
                          <Download size={16} />
                          Tải PDF
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">Chưa có hóa đơn nào</p>
        </div>
      )}
    </div>
  );
};

export default TenantInvoices;
