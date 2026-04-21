import { createRouter, createWebHistory } from 'vue-router';
import BookPage from './views/BookPage.vue';
import LoanPage from './views/LoanPage.vue';
import Login from './views/Login.vue';
import Register from './views/Register.vue';
import NotFound from './views/NotFound.vue';

const routes = [
  { path: '/', redirect: '/books' },
  { path: '/login', component: Login },
  { path: '/register', component: Register },
  { path: '/books', component: BookPage },
  { path: '/loans', component: LoanPage, meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', component: NotFound }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  if ((to.path === '/login' || to.path === '/register') && token) {
    return next('/books');
  }

  if (to.meta.requiresAuth && !token) return next('/login');
  
  next();
});

export default router;