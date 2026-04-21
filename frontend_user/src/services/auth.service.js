import api from './api.service';

export default {
  register(payload){ return api.post('/auth/register', payload); },
  login(payload){ return api.post('/auth/login', payload); },
  logout(){ localStorage.removeItem('token'); localStorage.removeItem('user'); }
};
