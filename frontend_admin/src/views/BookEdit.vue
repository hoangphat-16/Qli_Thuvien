<template>
  <el-card shadow="never" style="max-width: 600px; margin: 20px auto;">
    <template #header>
      <div style="text-align: center;">
        <h3 style="margin: 0; color: #303133;">Sửa Thông Tin Sách</h3>
      </div>
    </template>

    <el-form label-width="120px" :model="book" label-position="left">
      <el-form-item label="Mã ISBN">
        <div style="display: flex; gap: 10px; width: 100%;">
          <el-input v-model="book.isbn" placeholder="Nhập mã ISBN để cập nhật nhanh"></el-input>
          <el-button type="warning" :loading="loadingAPI" @click="fetchBookInfo">
            Tìm qua API
          </el-button>
        </div>
      </el-form-item>

      <el-form-item label="Mã sách">
        <el-input v-model="book.maSach" disabled></el-input>
      </el-form-item>

      <el-form-item label="Tên sách" required>
        <el-input v-model="book.tenSach" placeholder="Nhập tên sách"></el-input>
      </el-form-item>

      <el-form-item label="Ảnh bìa">
        <input type="file" accept="image/*" @change="onFileChange" style="width: 100%;" />

        <div v-if="previewUrl || book.hinhAnh" style="margin-top: 10px;">
          <el-image :src="previewUrl || book.hinhAnh"
            style="width: 100px; height: 140px; border-radius: 4px; box-shadow: 0 2px 6px rgba(0,0,0,0.15);"
            fit="cover" />
          <p v-if="previewUrl && fileToUpload" style="font-size: 12px; color: #67C23A; margin: 5px 0 0 0;">✨ Đã chọn ảnh
            mới
            từ máy</p>
        </div>
      </el-form-item>

      <el-form-item label="Tác giả" required>
        <el-input v-model="book.tacGia" placeholder="Nhập tên tác giả"></el-input>
      </el-form-item>

      <el-form-item label="Số lượng" required>
        <el-input-number v-model="book.soQuyen" :min="0" style="width: 100%;"></el-input-number>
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
        <el-input-number v-model="book.namXuatBan" :min="1000" :max="new Date().getFullYear()"
          style="width: 100%;"></el-input-number>
      </el-form-item>

      <el-form-item style="margin-top: 30px; margin-bottom: 0;">
        <el-button type="primary" @click="handleSave" style="width: 100px;">Cập nhật</el-button>
        <el-button @click="router.push('/admin/books')" style="width: 100px;">Hủy</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import bookService from '../services/book.service';
import publisherService from '../services/publisher.service';
import { ElMessage } from 'element-plus';
import axios from 'axios'; // Đã thêm import

const route = useRoute();
const router = useRouter();
const bookId = route.params.id; // Chuyển xuống sau route

const fileToUpload = ref(null);
const previewUrl = ref('');
const loadingAPI = ref(false); // Đã thêm khai báo

const book = ref({
  isbn: '',
  maSach: '',
  tenSach: '',
  hinhAnh: '',
  hinhAnhUrl: '', // Dùng để lưu link từ API
  soQuyen: 0,
  tacGia: '',
  donGia: 0,
  publisher: '',
  namXuatBan: new Date().getFullYear()
});
const publishers = ref([]);

// Tải dữ liệu ban đầu (Gộp load và loadPublishers)
async function fetchInitialData() {
  try {
    const [pubRes, bookRes] = await Promise.all([
      publisherService.getAll(),
      bookService.get(bookId)
    ]);

    publishers.value = pubRes.data;

    // Gán dữ liệu sách và xử lý ID publisher
    book.value = {
      ...bookRes.data,
      isbn: bookRes.data.isbn || '',
      publisher: bookRes.data.publisher?._id || bookRes.data.publisher
    };
  } catch (error) {
    console.error(error);
    ElMessage.error('Lỗi tải thông tin ban đầu!');
  }
}

// Gọi API Open Library
async function fetchBookInfo() {
  const isbnVal = book.value.isbn ? book.value.isbn.trim() : '';
  if (!isbnVal) return ElMessage.warning('Vui lòng nhập ISBN!');

  loadingAPI.value = true;
  try {
    const res = await axios.get(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbnVal}&format=json&jscmd=data`);
    const result = res.data[`ISBN:${isbnVal}`];

    if (result) {
      book.value.tenSach = result.title || book.value.tenSach;
      if (result.authors) book.value.tacGia = result.authors[0].name;

      if (result.cover) {
        previewUrl.value = result.cover.large || result.cover.medium;
        book.value.hinhAnhUrl = result.cover.large || result.cover.medium;
        fileToUpload.value = null; // Ưu tiên ảnh API nếu vừa tìm kiếm
      }
      ElMessage.success('Lấy thông tin từ API thành công!');
    } else {
      ElMessage.warning('Không tìm thấy sách với mã ISBN này.');
    }
  } catch (e) {
    ElMessage.error('Lỗi kết nối API!');
  } finally {
    loadingAPI.value = false;
  }
}

function onFileChange(event) {
  const file = event.target.files[0];
  if (file) {
    fileToUpload.value = file;
    previewUrl.value = URL.createObjectURL(file);
    book.value.hinhAnhUrl = ''; // Nếu chọn file thủ công thì xóa link API
  }
}

async function handleSave() {
  if (!book.value.maSach || !book.value.tenSach || !book.value.tacGia || !book.value.publisher) {
    ElMessage.warning('Vui lòng nhập đầy đủ thông tin bắt buộc!');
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

    // Xử lý ảnh
    if (fileToUpload.value) {
      formData.append('hinhAnh', fileToUpload.value);
    } else if (book.value.hinhAnhUrl) {
      formData.append('hinhAnhUrl', book.value.hinhAnhUrl);
    }

    await bookService.update(bookId, formData);
    ElMessage.success('Cập nhật thành công!');
    router.push('/admin/books');
  } catch (error) {
    console.error(error);
    ElMessage.error(error.response?.data?.message || 'Lỗi khi cập nhật!');
  }
}

onMounted(fetchInitialData);
</script>