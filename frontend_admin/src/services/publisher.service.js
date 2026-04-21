import api from './api.service';
export default {
  getAll(){ return api.get('/publishers'); },
  get(id){ return api.get('/publishers/' + id); },
  create(data){ return api.post('/publishers', data); },
  update(id,data){ return api.put('/publishers/' + id, data); },
  remove(id){ return api.delete('/publishers/' + id); },
};