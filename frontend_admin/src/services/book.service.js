import api from './api.service';

export default {
  // 1. Cập nhật getAll để nhận thêm tham số publisherId
  getAll(q = '', publisherId = '') { 
    return api.get('/books', { 
      params: { 
        tenSach: q,         // Khớp với req.query.tenSach ở Backend
        publisher: publisherId // Khớp với req.query.publisher ở Backend
      } 
    }); 
  },

  get(id){ return api.get('/books/' + id); },

  create(data){ 
    return api.post('/books', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }); 
  },

  // 2. Cập nhật hàm update để hỗ trợ gửi file (FormData) giống create
  update(id, data) { 
    return api.put('/books/' + id, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }); 
  },

  remove(id){ return api.delete('/books/' + id); },
};