<template>
  <nav class="nav">
    <div class="nav-container">
      
      <div class="logo" @click="$router.push('/')" style="cursor: pointer;">
        📚 THƯ VIỆN
      </div>

      <div class="nav-links">
        <router-link to="/books">Sách</router-link>
        <router-link v-if="isAuth" to="/loans">Lịch sử</router-link>
        <router-link v-if="isAdmin" to="/admin/loans">Quản lý mượn</router-link>
        <router-link v-if="isAdmin" to="/admin/publishers">Quản lý NXB</router-link> 
      </div>
      
      <div class="user-actions">
        <span v-if="user" class="user-info">{{ user.email }}</span>
        <button v-if="!isAuth" @click="$router.push('/login')" class="btn-login">Đăng nhập</button>
        <button v-if="isAuth" @click="logout" class="btn-logout">Đăng xuất</button>
      </div>

    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();

const token = computed(() => localStorage.getItem('token'));
const userState = computed(() => JSON.parse(localStorage.getItem('user') || 'null'));

const user = computed(() => userState.value);
const isAuth = computed(() => !!token.value);
const isAdmin = computed(() => userState.value?.role === 'admin');

function logout(){
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login').then(() => {
    window.location.reload(); 
  });
}
</script>

<style scoped>
.nav { 
  background: #00A651; 
  color: white; 
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  width: 100%;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
}

/* Style cho cái Logo mới thêm */
.logo {
  font-weight: 800;
  font-size: 18px;
  letter-spacing: 1px;
  margin-right: 20px;
}

.nav-links {
  display: flex;
  gap: 25px;
  flex: 1; /* Đẩy các phần tử còn lại ra xa */
}

.nav-links a { 
  color: white; 
  text-decoration: none; 
  font-weight: 600;
  font-size: 16px;
  position: relative;
  padding: 5px 0;
}

.nav-links a::after {
  content: '';
  position: absolute;
  width: 100%;
  transform: scaleX(0);
  height: 2px;
  bottom: 0;
  left: 0;
  background-color: #ffc107; 
  transform-origin: bottom right;
  transition: transform 0.3s ease-out;
}

.nav-links a:hover::after, 
.nav-links a.router-link-active::after {
  transform: scaleX(1);
  transform-origin: bottom left;
}

.user-actions {
  display: flex; 
  align-items: center; 
  gap: 15px;
}

.user-info {
  color: #e8f5e9;
  font-weight: 500;
}

button {
  padding: 8px 20px;
  border-radius: 20px; 
  font-weight: bold;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-login {
  background-color: white; 
  color: #00A651;
}

.btn-logout {
  background-color: #ff4d4f; 
  color: white;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}
</style>