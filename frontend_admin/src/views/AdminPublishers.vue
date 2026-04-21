<template>
  <el-card shadow="never">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h3 style="margin: 0; color: #303133;">Quản lý Nhà Xuất Bản</h3>
      <el-button type="primary" @click="openAddDialog">+ Thêm NXB Mới</el-button>
    </div>

    <el-table :data="publishers" border style="width: 100%">
      <el-table-column prop="maNXB" label="Mã NXB" width="120" align="center" />
      <el-table-column prop="tenNXB" label="Tên Nhà Xuất Bản" min-width="200" />
      <el-table-column prop="diaChi" label="Địa chỉ" min-width="250" />
      
      <el-table-column label="Hành động" width="180" align="center">
        <template #default="scope">
          <el-button size="small" @click="openEditDialog(scope.row)">Sửa</el-button>
          <el-button size="small" type="danger" @click="removePublisher(scope.row._id)">Xóa</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? 'Sửa Nhà Xuất Bản' : 'Thêm Nhà Xuất Bản Mới'"
      width="450px"
    >
      <el-form label-position="top">
        <el-form-item label="Mã NXB" required>
          <el-input v-model="currentPublisher.maNXB" placeholder="VD: NXB01" :disabled="isEditing"></el-input>
        </el-form-item>
        <el-form-item label="Tên NXB" required>
          <el-input v-model="currentPublisher.tenNXB" placeholder="Nhập tên nhà xuất bản"></el-input>
        </el-form-item>
        <el-form-item label="Địa chỉ" required>
          <el-input v-model="currentPublisher.diaChi" placeholder="Nhập địa chỉ"></el-input>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">Hủy bỏ</el-button>
          <el-button type="primary" @click="savePublisher">Lưu thông tin</el-button>
        </span>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import publisherService from '../services/publisher.service';
import { ElMessage, ElMessageBox } from 'element-plus';

const publishers = ref([]);
const dialogVisible = ref(false); // Biến điều khiển ẩn/hiện popup
const isEditing = ref(false);
const currentPublisher = ref({ maNXB: '', tenNXB: '', diaChi: '' });

async function loadPublishers() {
  try {
    const res = await publisherService.getAll();
    publishers.value = res.data;
  } catch(e) {
    ElMessage.error('Lỗi tải danh sách!');
  }
}

// Mở popup Thêm mới
function openAddDialog() {
  currentPublisher.value = { maNXB: '', tenNXB: '', diaChi: '' };
  isEditing.value = false;
  dialogVisible.value = true;
}

// Mở popup Sửa
function openEditDialog(p) {
  currentPublisher.value = { ...p };
  isEditing.value = true;
  dialogVisible.value = true;
}

async function savePublisher() {
  if (!currentPublisher.value.maNXB || !currentPublisher.value.tenNXB) {
    ElMessage.warning('Vui lòng nhập đủ Mã và Tên NXB!');
    return;
  }

  try {
    if (isEditing.value) {
      await publisherService.update(currentPublisher.value._id, currentPublisher.value);
      ElMessage.success('Cập nhật thành công!');
    } else {
      await publisherService.create(currentPublisher.value);
      ElMessage.success('Thêm mới thành công!');
    }
    dialogVisible.value = false; // Đóng popup khi lưu xong
    loadPublishers();
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Lỗi lưu dữ liệu!');
  }
}

async function removePublisher(id) {
  try {
    await ElMessageBox.confirm('Bạn có chắc chắn muốn xóa NXB này?', 'Cảnh báo', { type: 'warning' });
    await publisherService.remove(id);
    ElMessage.success('Đã xóa thành công!');
    loadPublishers();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Lỗi khi xóa!');
  }
}

onMounted(loadPublishers);
</script>

<style scoped>
/* Code sạch sẽ, không cần css thừa */
</style>