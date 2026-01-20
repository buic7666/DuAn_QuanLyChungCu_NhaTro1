import { useState, useEffect } from 'react';
import { Download, ChevronDown } from 'lucide-react';
import Badge from '../components/Badge';
import { INVOICE_STATUS } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../services/api';

const TenantInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/invoices');
      if (response.success && response.data) {
        // Format invoices with empty details array (will be filled from backend)
        const formattedInvoices = response.data.map(inv => ({
          ...inv,
          details: [
            { item: 'Tiền phòng', amount: inv.roomRent || 0 },
            { item: 'Tiền điện', amount: inv.electricBill || 0 },
            { item: 'Tiền nước', amount: inv.waterBill || 0 },
            { item: 'Phí dịch vụ', amount: inv.serviceFee || 0 },
          ],
        }));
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

  const currentInvoice = invoices[0];
  const previousInvoices = invoices.slice(1);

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

      {/* Current Month Invoice */}
      {currentInvoice && (
        <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-blue-600 text-white p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm opacity-90">Hóa đơn tháng hiện tại</p>
                <h2 className="text-2xl font-bold">{currentInvoice.month}</h2>
              </div>
              <Badge label={INVOICE_STATUS[currentInvoice.status]?.label} color="bg-white text-primary" />
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="space-y-3">
              {currentInvoice.details.map((detail, idx) => (
                <div key={idx} className="flex justify-between items-center pb-3 border-b last:border-b-0">
                  <span className="text-gray-700">{detail.item}</span>
                  <span className="font-semibold">{formatCurrency(detail.amount)}</span>
                </div>
              ))}
            </div>

            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-900">Tổng cộng</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(currentInvoice.totalAmount)}</span>
              </div>
              <p className="text-sm text-gray-600">
                Hạn thanh toán: {formatDate(currentInvoice.dueDate)}
              </p>
            </div>

            {currentInvoice.status === 'PENDING' && (
              <button className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center justify-center gap-2">
                <span>💳 Thanh toán ngay</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Previous Invoices */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b">
          <h3 className="font-bold text-lg text-gray-900">Lịch sử hóa đơn</h3>
        </div>

        <div className="divide-y">
          {previousInvoices.map((invoice) => (
            <div key={invoice.id} className="p-6">
              <button
                onClick={() => setExpandedId(expandedId === invoice.id ? null : invoice.id)}
                className="w-full flex justify-between items-center hover:bg-gray-50 transition-colors -m-6 p-6"
              >
                <div className="flex items-center gap-4 text-left flex-1">
                  <div>
                    <p className="font-semibold text-gray-900">{invoice.month}</p>
                    <p className="text-sm text-gray-600">{formatDate(invoice.dueDate)}</p>
                  </div>
                  <div className="ml-auto">
                    <p className="font-bold text-lg">{formatCurrency(invoice.totalAmount)}</p>
                  </div>
                  <Badge label={INVOICE_STATUS[invoice.status]?.label} color={INVOICE_STATUS[invoice.status]?.badge} />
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
                    <div className="mt-3 pt-3 border-t border-gray-300 text-xs text-green-600">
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
    </div>
  );
};

export default TenantInvoices;
