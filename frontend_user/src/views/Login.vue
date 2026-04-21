<template>
  <div style="display: flex; justify-content: center; align-items: center; min-height: 70vh;">
    <el-card style="max-width: 400px; width: 100%; border-radius: 12px;" shadow="hover">
      <h2 style="color: #00A651; text-align: center; margin-bottom: 25px;">Đăng nhập</h2>
      
      <el-form :model="form" :rules="rules" ref="loginForm" @keyup.enter="submitForm">
        
        <el-form-item prop="email">
          <el-input v-model="form.email" placeholder="Nhập Email" size="large">
            <template #prefix><el-icon><Message /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <el-form-item prop="password" style="margin-top: 20px;">
          <el-input v-model="form.password" type="password" placeholder="Nhập Mật khẩu" size="large" show-password>
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <el-form-item style="margin-top: 25px; margin-bottom: 0;">
          <el-button type="success" size="large" style="width: 100%; background-color: #00A651; border-color: #00A651;" @click="submitForm">
            Đăng Nhập
          </el-button>
        </el-form-item>

      </el-form>
      
      <div style="text-align: center; margin-top: 20px; font-size: 14px;">
        Chưa có tài khoản? <router-link to="/register" style="color: #00A651; text-decoration: none; font-weight: bold;">Đăng ký ngay</router-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import authService from '../services/auth.service';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Message, Lock } from '@element-plus/icons-vue'; // Thêm icon siêu đẹp

const router = useRouter();
const loginForm = ref(null);

// Gom dữ liệu vào 1 object form
const form = reactive({
  email: '',
  password: ''
});

// Thiết lập luật kiểm tra (Validation)
const rules = reactive({
  email: [
    { required: true, message: 'Vui lòng nhập email!', trigger: 'blur' },
    { type: 'email', message: 'Email không đúng định dạng!', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Vui lòng nhập mật khẩu!', trigger: 'blur' }
  ]
});

async function submitForm() {
  if (!loginForm.value) return;
  
  // Kiểm tra lỗi trước khi gọi API
  await loginForm.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await authService.login({ email: form.email, password: form.password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        ElMessage.success('Đăng nhập thành công!');
        router.push('/books').then(() => {
            window.location.reload(); 
        });
      } catch (e) {
        ElMessage.error(e.response?.data?.message || 'Sai email hoặc mật khẩu!');
      }
    }
  });
}
</script>

<style scoped>
/* Ẩn viền xanh mặc định của form item nếu không thích */
:deep(.el-form-item.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}
</style>