// Room Status
export const ROOM_STATUS = {
  AVAILABLE: { value: 'AVAILABLE', label: 'Trống', color: 'bg-green-100 text-green-800', badge: 'bg-green-500' },
  OCCUPIED: { value: 'OCCUPIED', label: 'Đang ở', color: 'bg-blue-100 text-blue-800', badge: 'bg-blue-500' },
  RESERVED: { value: 'RESERVED', label: 'Đang cọc', color: 'bg-yellow-100 text-yellow-800', badge: 'bg-yellow-500' },
  MAINTENANCE: { value: 'MAINTENANCE', label: 'Bảo trì', color: 'bg-red-100 text-red-800', badge: 'bg-red-500' },
};

// Service Type
export const SERVICE_TYPE = {
  METER: { value: 'METER', label: 'Theo chỉ số' },
  PER_PERSON: { value: 'PER_PERSON', label: 'Theo người' },
  PER_ROOM: { value: 'PER_ROOM', label: 'Theo phòng' },
};

// Contract Status
export const CONTRACT_STATUS = {
  PENDING: { value: 'PENDING', label: 'Chờ ký', badge: 'bg-yellow-500' },
  ACTIVE: { value: 'ACTIVE', label: 'Hoạt động', badge: 'bg-green-500' },
  ENDED: { value: 'ENDED', label: 'Kết thúc', badge: 'bg-gray-500' },
  CANCELLED: { value: 'CANCELLED', label: 'Hủy', badge: 'bg-red-500' },
};

// Invoice Status
export const INVOICE_STATUS = {
  PENDING: { value: 'PENDING', label: 'Chưa thanh toán', badge: 'bg-yellow-500' },
  PROCESSING: { value: 'PROCESSING', label: 'Đang xử lý', badge: 'bg-blue-500' },
  PAID: { value: 'PAID', label: 'Đã thanh toán', badge: 'bg-green-500' },
  OVERDUE: { value: 'OVERDUE', label: 'Quá hạn', badge: 'bg-red-500' },
};
