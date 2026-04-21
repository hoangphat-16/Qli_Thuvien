import { createRouter, createWebHistory } from 'vue-router';
import BookAdd from './views/BookAdd.vue';
import BookEdit from './views/BookEdit.vue';
import Login from './views/Login.vue';
import AdminLoans from './views/AdminLoans.vue';
import AdminPublishers from './views/AdminPublishers.vue';
import NotFound from './views/NotFound.vue';
import AdminBooks from './views/AdminBooks.vue';
import AdminReport from './views/AdminReport.vue';
const routes = [
  { path: '/', redirect: '/admin/books' },
  { path: '/login', component: Login },
  { path: '/books/add', component: BookAdd, meta: { requiresAuth: true, admin: true } },
  { path: '/books/:id/edit', component: BookEdit, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/loans', component: AdminLoans, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/publishers', component: AdminPublishers, meta: { requiresAuth: true, admin: true } },
  { path: '/:pathMatch(.*)*', component: NotFound },
  { path: '/admin/books', component: AdminBooks, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/report',  name: 'admin.report',  component: AdminReport,  // Nếu bạn có phân quyền thì nhớ giữ lại đoạn meta bảo vệ route, ví dụ:
  // meta: { requiresAuth: true, role: 'admin' } 
}
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (to.path === '/login' && token && user?.role === 'admin') {
    return next('/admin/loans');
  }

  if (to.meta.requiresAuth && !token) return next('/login');

  if (to.meta.admin && user?.role !== 'admin') {
    localStorage.removeItem('token'); 
    localStorage.removeItem('user');
    return next('/login');
  }

  next();
});

export default router;