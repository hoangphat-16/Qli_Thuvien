import api from './api.service';
export default {
  create(payload){ return api.post('/loans', payload); },
  my(){ return api.get('/loans/mine'); },
  adminList(){ return api.get('/loans'); },
  approve(id){ return api.put('/loans/' + id + '/approve'); },
  ret(id){ return api.put('/loans/' + id + '/return'); },
  lost(id){ return api.put('/loans/' + id + '/lost'); }
};
