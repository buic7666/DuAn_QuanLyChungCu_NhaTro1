import api from './api';

export const serviceService = {
  // Lấy danh sách dịch vụ
  getServices: (params) => api.get('/services', { params }),
  
  // Lấy chi tiết dịch vụ
  getServiceById: (id) => api.get(`/services/${id}`),
  
  // Tạo dịch vụ mới
  createService: (data) => api.post('/services', data),
  
  // Cập nhật dịch vụ
  updateService: (id, data) => api.put(`/services/${id}`, data),
  
  // Xóa dịch vụ
  deleteService: (id) => api.delete(`/services/${id}`),
};
