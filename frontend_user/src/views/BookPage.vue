<template>
  <div style="padding: 20px;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
      <h2 style="margin: 0; color: #303133;">📚 Khám phá Kho Sách</h2>
      <el-button v-if="isAdmin" type="warning" @click="$router.push('/admin/books/add')">
        + Thêm sách mới
      </el-button>
    </div>

    <div v-if="featuredBooks.length > 0">
      <el-carousel :interval="5000" height="380px" class="hero-carousel">
        <el-carousel-item v-for="item in featuredBooks" :key="item._id">
          <div class="hero-slide" @click="goToDetail(item._id)">
            <div class="slide-content">
              <h1 class="slide-title">{{ item.tenSach }}</h1>
              <h3 class="slide-author">{{ item.tacGia || 'Không rõ tác giả' }}</h3>
              <p class="slide-desc">
                Một tác phẩm nổi bật trong thư viện. Nhấn để xem chi tiết và mượn sách ngay hôm nay để khám phá những
                kiến thức thú vị.
              </p>
              <el-button type="success" round class="slide-btn" @click.stop="openBorrow(item)">
                Mượn Ngay
              </el-button>
            </div>
            <div class="slide-image-wrapper">
              <img :src="item.hinhAnh" class="slide-img" />
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <div class="search-filter-container" style="display: flex; gap: 15px; margin-bottom: 30px;">
      <el-input v-model="q" placeholder="Tìm tên sách, tác giả..." clearable @input="handleFilter"
        style="width: 400px;">
        <template #prefix>🔍</template>
      </el-input>

      <el-select v-model="selectedPublisher" placeholder="Lọc theo Nhà xuất bản" clearable @change="handleFilter">
        <el-option v-for="p in publishers" :key="p._id" :label="p.tenNXB" :value="p._id" />
      </el-select>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="b in books" :key="b._id" style="margin-bottom: 25px;">
        <el-card shadow="hover" class="book-card">
          <div class="image-container">
            <el-image :src="b.hinhAnh" fit="contain" class="book-image" lazy>
              <template #error>
                <div class="image-placeholder">
                  <span style="font-size: 30px;">📖</span>
                  <p style="font-size: 10px; color: #999;">Không có ảnh</p>
                </div>
              </template>
            </el-image>
          </div>

          <div class="book-info">
            <el-tooltip :content="b.tenSach" placement="top" effect="dark" :show-after="200">
              <h3 class="book-title">{{ b.tenSach }}</h3>
            </el-tooltip>
            <p class="book-detail">👤 <strong>{{ b.tacGia || 'Không rõ' }}</strong></p>
            <p class="book-detail">🏢 <strong>{{ b.publisher?.tenNXB || 'Không rõ' }}</strong></p>

            <div style="margin: 10px 0;">
              <el-tag :type="b.available > 0 ? 'success' : 'danger'" size="small" effect="light" round>
                {{ b.available > 0 ? `Còn: ${b.available}` : 'Hết sách' }}
              </el-tag>
            </div>

            <div class="card-footer">
              <el-button v-if="isAuth" type="success" size="small" @click="openBorrow(b)" :disabled="b.available <= 0">
                Mượn
              </el-button>
              <el-button v-if="isAdmin" type="info" plain size="small"
                @click="$router.push(`/admin/books/${b._id}/edit`)">
                Sửa
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="Yêu cầu mượn sách" width="400px" center>
      <div v-if="borrowBook" style="text-align: center;">
        <h3 style="color: #00A651; margin-bottom: 20px;">📖 {{ borrowBook.tenSach }}</h3>
        <div style="margin-bottom: 10px; font-weight: 500;">Số lượng muốn mượn:</div>
        <el-input-number v-model="qty" :min="1" :max="borrowBook.available" style="width: 100%;" size="large" />
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">Hủy</el-button>
        <el-button type="success" @click="borrow">Gửi yêu cầu</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import bookService from '../services/book.service';
import publisherService from '../services/publisher.service';
import loanService from '../services/loan.service';
import { ElMessage } from 'element-plus';

const router = useRouter();
const books = ref([]);
const q = ref('');
const selectedPublisher = ref('');
const publishers = ref([]);
const borrowBook = ref(null);
const qty = ref(1);
const dialogVisible = ref(false);

const user = JSON.parse(localStorage.getItem('user') || 'null');
const isAuth = !!localStorage.getItem('token');
const isAdmin = user?.role === 'admin';

const featuredBooks = computed(() => {
  return [...books.value].reverse().slice(0, 5);
});

const goToDetail = (id) => {
  router.push(`/books/${id}`);
};

async function loadPublishers() {
  try {
    const res = await publisherService.getAll();
    publishers.value = res.data;
  } catch (e) { console.error(e); }
}

async function load() {
  const res = await bookService.getAll();
  books.value = res.data;
}

async function handleFilter() {
  const res = await bookService.getAll(q.value, selectedPublisher.value);
  books.value = res.data;
}

function openBorrow(b) {
  borrowBook.value = b;
  qty.value = 1;
  dialogVisible.value = true;
}

async function borrow() {
  try {
    await loanService.create({ items: [{ book: borrowBook.value._id, quantity: qty.value }] });
    ElMessage.success('Yêu cầu đã gửi (chờ duyệt)');
    dialogVisible.value = false;
    handleFilter();
  } catch (e) {
    ElMessage.error(e.response?.data?.message || e.message);
  }
}

onMounted(() => {
  load();
  loadPublishers();
});
</script>

<style scoped></style>