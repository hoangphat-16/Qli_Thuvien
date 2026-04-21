import api from './api.service';

export default {
  // 1. Thêm tham số publisherId vào hàm getAll
  getAll(q = '', publisherId = '') { 
    return api.get('/books', { 
      params: { 
        q, 
        publisher: publisherId // Gửi ID NXB lên với key là 'publisher'
      } 
    }); 
  },

  get(id) { return api.get('/books/' + id); },

  create(data) { 
    return api.post('/books', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }); 
  },

  update(id, data) { 
    return api.put('/books/' + id, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }); 
  },

  remove(id) { return api.delete('/books/' + id); },
};