<template>
  <el-card shadow="never" style="max-width: 600px; margin: 20px auto;">
    <template #header>
      <div style="text-align: center;">
        <h3 style="margin: 0; color: #303133;">Thêm Sách Mới</h3>
      </div>
    </template>
    
    <el-form label-width="120px" :model="book" label-position="left">
      
      <el-form-item label="Mã ISBN">
        <div style="display: flex; gap: 10px; width: 100%;">
          <el-input v-model="book.isbn" placeholder="Ví dụ: 9780140328721 (Nhập xong nhấn Tìm)"></el-input>
          <el-button type="warning" :loading="loadingAPI" @click="fetchBookInfo">
            Tìm qua API
          </el-button>
        </div>
        <div style="font-size: 12px; color: #909399; line-height: 1.2; margin-top: 4px;">
          Dùng Open Library API để tự điền Tên, Tác giả và Ảnh bìa.
        </div>
      </el-form-item>

      <el-form-item label="Mã sách" required>
        <el-input v-model="book.maSach" placeholder="Nhập mã sách"></el-input>
      </el-form-item>

      <el-form-item label="Tên sách" required>
        <el-input v-model="book.tenSach" placeholder="Nhập tên sách"></el-input>
      </el-form-item>

      <el-form-item label="Ảnh bìa">
        <input type="file" accept="image/*" @change="onFileChange" style="width: 100%;" />
        <div v-if="previewUrl" style="margin-top: 10px;">
          <el-image :src="previewUrl" style="width: 80px; height: 110px; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" fit="cover" />
        </div>
      </el-form-item>

      <el-form-item label="Tác giả" required>
        <el-input v-model="book.tacGia" placeholder="Nhập tên tác giả"></el-input>
      </el-form-item>

      <el-form-item label="Số lượng" required>
        <el-input-number v-model="book.soQuyen" :min="1" style="width: 100%;"></el-input-number>
      </el-form-item>

      <el-form-item label="Đơn giá (VNĐ)" required>
        <el-input-number v-model="book.donGia" :min="0" :step="1000" style="width: 100%;"></el-input-number>
      </el-form-item>

      <el-form-item label="Nhà Xuất Bản" required>
        <el-select v-model="book.publisher" placeholder="-- Chọn Nhà Xuất Bản --" style="width: 100%;">
          <el-option v-for="p in publishers" :key="p._id" :label="p.tenNXB" :value="p._id"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="Năm XB">
        <el-input-number v-model="book.namXuatBan" :min="1000" :max="new Date().getFullYear()" style="width: 100%;"></el-input-number>
      </el-form-item>

      <el-form-item style="margin-top: 30px; margin-bottom: 0;">
        <el-button type="primary" @click="save" style="width: 100px;">Lưu</el-button>
        <el-button @click="router.push('/admin/books')" style="width: 100px;">Hủy</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import bookService from '../services/book.service';
import publisherService from '../services/publisher.service';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const router = useRouter();
const fileToUpload = ref(null);
const previewUrl = ref('');
const publishers = ref([]); 
const loadingAPI = ref(false);

const book = ref({ 
  isbn: '',
  maSach: '', 
  tenSach: '', 
  soQuyen: 1, 
  tacGia: '', 
  donGia: 0, 
  publisher: '', 
  namXuatBan: new Date().getFullYear(),
  hinhAnhUrl: ''
});

async function fetchBookInfo() {
  if (!book.value.isbn) {
    ElMessage.error('Vui lòng nhập mã ISBN để tìm!');
    return;
  }

  loadingAPI.value = true;
  try {
    const isbn = book.value.isbn.trim();
    // Gọi API của Open Library
    const res = await axios.get(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
    const data = res.data[`ISBN:${isbn}`];

    if (data) {
      // Tự động điền dữ liệu trả về
      book.value.tenSach = data.title || '';
      if (data.authors && data.authors.length > 0) {
        book.value.tacGia = data.authors[0].name;
      }
      
      // Nếu có ảnh bìa, hiển thị preview và lưu link
      if (data.cover && data.cover.large) {
        previewUrl.value = data.cover.large;
        book.value.hinhAnhUrl = data.cover.large;
      }

      ElMessage.success('Đã tìm thấy thông tin sách!');
    } else {
      ElMessage.warning('Không tìm thấy sách với mã ISBN này.');
    }
  } catch (err) {
    console.error(err);
    ElMessage.error('Lỗi khi gọi API Open Library');
  } finally {
    loadingAPI.value = false;
  }
}

async function loadPublishers() { 
  try {
    const res = await publisherService.getAll();
    publishers.value = res.data;
  } catch(e) {
    console.error("Lỗi tải NXB:", e);
  }
}

function onFileChange(event) {
  const file = event.target.files[0];
  if (file) {
    fileToUpload.value = file;
    previewUrl.value = URL.createObjectURL(file);
  }
}

async function save() { 
  if (!book.value.maSach || !book.value.tenSach || !book.value.tacGia || !book.value.publisher) {
    ElMessage.warning('Vui lòng nhập đầy đủ các trường bắt buộc!');
    return;
  }

  try {
    const formData = new FormData();
    formData.append('maSach', book.value.maSach);
    formData.append('tenSach', book.value.tenSach);
    formData.append('tacGia', book.value.tacGia);
    formData.append('soQuyen', book.value.soQuyen);
    formData.append('donGia', book.value.donGia);
    formData.append('publisher', book.value.publisher);
    if (book.value.namXuatBan) formData.append('namXuatBan', book.value.namXuatBan);

    // Ưu tiên file upload thủ công, nếu không có thì gửi Link ảnh từ API
    if (fileToUpload.value) {
      formData.append('hinhAnh', fileToUpload.value);
    } else if (book.value.hinhAnhUrl) {
      formData.append('hinhAnhUrl', book.value.hinhAnhUrl); // Gửi link ảnh API nếu Backend có hỗ trợ
    }

    await bookService.create(formData); 
    ElMessage.success('Thêm sách thành công!');
    router.push('/admin/books'); 
  } catch (error) {
    console.error("Lỗi save:", error);
    ElMessage.error(error.response?.data?.message || 'Lỗi hệ thống!');
  }
}

onMounted(loadPublishers);
</script>