import api from './api';

export const buildingService = {
  // Lấy danh sách tòa nhà
  getBuildings: (params) => api.get('/buildings', { params }),
  
  // Lấy chi tiết tòa nhà
  getBuildingById: (id) => api.get(`/buildings/${id}`),
  
  // Tạo tòa nhà mới
  createBuilding: (data) => api.post('/buildings', data),
  
  // Cập nhật tòa nhà
  updateBuilding: (id, data) => api.put(`/buildings/${id}`, data),
  
  // Xóa tòa nhà
  deleteBuilding: (id) => api.delete(`/buildings/${id}`),
};
