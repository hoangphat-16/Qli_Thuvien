<template>
  <el-card shadow="never">
    <template #header>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0; color: #303133;">Quản lý Sách</h3>
        <el-button type="primary" @click="router.push('/books/add')">
          + Thêm sách mới
        </el-button>
      </div>
    </template>

    <el-table :data="books" border stripe style="width: 100%">
      <el-table-column label="Bìa" width="100" align="center">
        <template #default="scope">
          <el-image v-if="scope.row.hinhAnh" :src="scope.row.hinhAnh" :preview-src-list="[scope.row.hinhAnh]"
            preview-teleported fit="cover"
            style="width: 50px; height: 70px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); cursor: pointer;">
            <template #error>
              <div
                style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: #f5f7fa; color: #909399; font-size: 12px;">
                Lỗi
              </div>
            </template>
          </el-image>

          <div v-else
            style="width: 50px; height: 70px; background-color: #f0f2f5; display: flex; align-items: center; justify-content: center; border-radius: 4px; margin: 0 auto; color: #c0c4cc;">
            <i class="el-icon-picture" style="font-size: 20px;"></i>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="maSach" label="Mã Sách" width="110" align="center" />

      <el-table-column label="Tên Sách" min-width="220">
        <template #default="scope">
          <strong style="color: #409EFF;">{{ scope.row.tenSach }}</strong>
        </template>
      </el-table-column>

      <el-table-column prop="tacGia" label="Tác Giả" min-width="160" />

      <el-table-column label="Trạng thái kho" width="140" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.soQuyen > 0 ? 'success' : 'danger'" effect="dark" round>
            {{ scope.row.soQuyen > 0 ? `Còn ${scope.row.soQuyen} cuốn` : 'Hết sách' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="Đơn Giá" width="150" align="right">
        <template #default="scope">
          <span style="color: #f56c6c; font-weight: bold;">
            {{ scope.row.donGia.toLocaleString() }} đ
          </span>
        </template>
      </el-table-column>

      <el-table-column label="Hành động" width="180" align="center">
        <template #default="scope">
          <el-button size="small" type="primary" plain
            @click="router.push(`/books/${scope.row._id}/edit`)">Sửa</el-button>
          <el-button size="small" type="danger" plain @click="removeBook(scope.row._id)">Xóa</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import bookService from '../services/book.service';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const books = ref([]);

async function loadBooks() {
  try {
    const res = await bookService.getAll();
    books.value = res.data;
  } catch (error) {
    ElMessage.error('Lỗi khi tải danh sách sách!');
  }
}

async function removeBook(id) {
  try {
    await ElMessageBox.confirm('Bạn có chắc muốn xóa cuốn sách này?', 'Cảnh báo', {
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      type: 'warning',
    });

    // Lưu ý: Nếu backend của bạn hàm xóa tên là 'remove' thì đổi chữ 'delete' bên dưới thành 'remove' nhé
    await bookService.remove(id);
    ElMessage.success('Xóa sách thành công!');
    loadBooks();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Lỗi khi xóa!');
  }
}

onMounted(loadBooks);
</script>

<style scoped>
/* Không cần code CSS cũ rườm rà nữa */
</style>