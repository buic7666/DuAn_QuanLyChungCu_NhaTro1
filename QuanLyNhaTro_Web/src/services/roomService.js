import api from './api';

export const roomService = {
  // Lấy danh sách phòng
  getRooms: (params) => api.get('/rooms', { params }),
  
  // Lấy chi tiết phòng
  getRoomById: (id) => api.get(`/rooms/${id}`),
  
  // Tạo phòng mới
  createRoom: (data) => api.post('/rooms', data),
  
  // Cập nhật phòng
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data),
  
  // Xóa phòng
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
  
  // Cập nhật trạng thái phòng
  updateRoomStatus: (id, status) => api.patch(`/rooms/${id}/status`, { status }),
};
