<template>
  <div class="auth-container">
    <div class="auth-card card">
      <h3>Đăng nhập</h3>
      <input v-model="email" placeholder="Email" type="email" />
      <input v-model="password" type="password" placeholder="Password" />
      <button @click="doLogin" class="success-btn">Login</button>
      <p>Hoặc <router-link to="/register">Đăng ký</router-link></p>
      <p v-if="err" class="error-msg">{{ err }}</p>
    </div>
  </div>
</template>

<style>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.auth-card {
  max-width: 400px;
  width: 100%;
  padding: 30px;
  text-align: center;
}

.auth-card h3 {
  margin-bottom: 20px;
  border-bottom: none;
}

.auth-card input {
  margin-bottom: 10px;
}

.auth-card button {
  width: 100%;
  margin-top: 15px;
}

.error-msg {
  color: var(--color-danger);
  margin-top: 15px;
  font-weight: bold;
}
</style>

<script setup>
import { ref } from 'vue';
import authService from '../services/auth.service';
import { useRouter } from 'vue-router';
const router = useRouter();
const email = ref('');
const password = ref('');
const err = ref('');


async function doLogin(){
  try {
    const res = await authService.login({ email: email.value, password: password.value });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
  
    router.push('/books').then(() => {
        window.location.reload(); 
    });

  } catch (e) {
    err.value = e.response?.data?.message || e.message;
  }
}

</script>
