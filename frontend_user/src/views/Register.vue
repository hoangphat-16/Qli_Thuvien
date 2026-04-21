<template>
  <div style="display: flex; justify-content: center; align-items: center; min-height: 80vh; padding: 20px 0;">
    <el-card style="max-width: 500px; width: 100%; border-radius: 12px;" shadow="hover">
      <h2 style="color: #00A651; text-align: center; margin-bottom: 25px;">Đăng ký tài khoản</h2>
      
      <el-form :model="form" :rules="rules" ref="registerForm" @keyup.enter="submitForm">
        
        <el-form-item prop="email">
          <el-input v-model="form.email" placeholder="Email" size="large">
            <template #prefix><el-icon><Message /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="Mật khẩu" size="large" show-password>
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <div style="display: flex; gap: 15px;">
          <el-form-item prop="hoLot" style="flex: 1;">
            <el-input v-model="form.hoLot" placeholder="Họ lót" size="large">
              <template #prefix><el-icon><User /></el-icon></template>
            </el-input>
          </el-form-item>
          <el-form-item prop="ten" style="flex: 1;">
            <el-input v-model="form.ten" placeholder="Tên" size="large" />
          </el-form-item>
        </div>

        <div style="display: flex; gap: 15px;">
          <el-form-item prop="ngaySinh" style="flex: 1;">
            <el-input v-model="form.ngaySinh" type="date" size="large" />
          </el-form-item>
          <el-form-item prop="phai" style="flex: 1;">
            <el-select v-model="form.phai" placeholder="Giới tính" size="large" style="width: 100%;">
              <el-option label="Nam" value="Nam" />
              <el-option label="Nữ" value="Nữ" />
              <el-option label="Khác" value="Khác" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item prop="diaChi">
          <el-input v-model="form.diaChi" placeholder="Địa chỉ (VD: Ninh Kiều, Cần Thơ)" size="large">
            <template #prefix><el-icon><Location /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <el-form-item prop="dienThoai">
          <el-input v-model="form.dienThoai" placeholder="Số điện thoại" size="large">
            <template #prefix><el-icon><Phone /></el-icon></template>
          </el-input>
        </el-form-item>
        
        <el-form-item style="margin-top: 10px; margin-bottom: 0;">
          <el-button type="success" size="large" style="width: 100%; background-color: #00A651; border-color: #00A651;" @click="submitForm">
            Đăng ký ngay
          </el-button>
        </el-form-item>

      </el-form>
      
      <div style="margin-top: 20px; text-align: center; font-size: 14px;">
        Đã có tài khoản? <router-link to="/login" style="color: #00A651; text-decoration: none; font-weight: bold;">Đăng nhập</router-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import authService from '../services/auth.service';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Message, Lock, User, Location, Phone } from '@element-plus/icons-vue';

const router = useRouter();
const registerForm = ref(null);

// Gom chung biến vào form
const form = reactive({
  email: '',
  password: '',
  hoLot: '',
  ten: '',
  ngaySinh: '',
  phai: '',
  diaChi: '',
  dienThoai: ''
});

// Thiết lập bắt lỗi
const rules = reactive({
  email: [
    { required: true, message: 'Vui lòng nhập Email!', trigger: 'blur' },
    { type: 'email', message: 'Email không đúng định dạng!', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Vui lòng nhập mật khẩu!', trigger: 'blur' },
    { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!', trigger: 'blur' }
  ],
  ten: [
    { required: true, message: 'Tên không được bỏ trống!', trigger: 'blur' }
  ],
  dienThoai: [
    { required: true, message: 'Vui lòng nhập số điện thoại!', trigger: 'blur' }
  ]
});

async function submitForm() {
  if (!registerForm.value) return;
  
  await registerForm.value.validate(async (valid) => {
    if (valid) {
      try {
        // Rải dữ liệu form ra để gửi API
        await authService.register({ ...form });
        ElMessage.success('Đăng ký thành công! Vui lòng đăng nhập.');
        setTimeout(() => router.push('/login'), 1500);
      } catch (e) {
        ElMessage.error(e.response?.data?.message || 'Lỗi đăng ký!');
      }
    }
  });
}
</script>

<style scoped>
:deep(.el-form-item.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}
</style>