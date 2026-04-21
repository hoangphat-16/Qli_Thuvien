<template>
  <el-card shadow="never">
    <div style="margin-bottom: 20px;">
      <h3 style="margin: 0; color: #303133;">Quản lý Yêu cầu mượn</h3>
    </div>

    <el-table :data="loans" border style="width: 100%">
      <el-table-column label="ID" width="100" align="center">
        <template #default="scope">
          #{{ scope.row._id.substring(scope.row._id.length - 8) }}
        </template>
      </el-table-column>

      <el-table-column label="Người mượn" min-width="180">
        <template #default="scope">
          <strong>{{ scope.row.reader?.email || scope.row.reader }}</strong>
        </template>
      </el-table-column>

      <el-table-column label="Chi tiết sách" min-width="250">
        <template #default="scope">
          <div v-for="it in scope.row.items" :key="it.book._id" style="margin-bottom: 4px;">
            - {{ it.book.tenSach }} <strong>(x{{ it.quantity }})</strong>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="Trạng thái" width="120" align="center">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)" effect="dark">
            {{ scope.row.status.toUpperCase() }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="Tiền phạt" width="120" align="right">
        <template #default="scope">
          <span v-if="scope.row.fine" style="color: #F56C6C; font-weight: bold;">
            {{ scope.row.fine.toLocaleString() }} đ
          </span>
          <span v-else style="color: #909399;">-</span>
        </template>
      </el-table-column>

      <el-table-column label="Hành động" width="260" align="center">
        <template #default="scope">
          <el-button v-if="scope.row.status === 'pending'" type="success" size="small" @click="approve(scope.row._id)">Duyệt</el-button>
          <el-button v-if="scope.row.status === 'approved'" type="primary" size="small" @click="markReturn(scope.row._id)">Đã trả</el-button>
          <el-button v-if="scope.row.status !== 'lost' && scope.row.status !== 'returned'" type="danger" size="small" @click="markLost(scope.row._id)">Báo mất</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import loanService from '../services/loan.service';
import { io } from 'socket.io-client';
import { ElMessage } from 'element-plus';

const loans = ref([]);
let socket; 

const getStatusType = (status) => {
  const map = { pending: 'warning', approved: 'primary', returned: 'success', lost: 'danger' };
  return map[status] || 'info';
};

async function load() { 
  try {
    const res = await loanService.adminList(); 
    loans.value = res.data; 
  } catch (e) {
    ElMessage.error('Lỗi khi tải danh sách!');
  }
}

async function approve(id) { 
  try {
    await loanService.approve(id); 
    await load();
    ElMessage.success('Duyệt thành công!');
  } catch (e) {
    ElMessage.error('Lỗi duyệt: ' + (e.response?.data?.message || 'Lỗi server (500)'));
  }
}

async function markReturn(id) { 
  try {
   
    await loanService.ret(id); 
    await load();
    ElMessage.success('Trả sách thành công!');
  } catch (e) {
    ElMessage.error('Lỗi trả sách: ' + (e.response?.data?.message || 'Lỗi server (500)'));
  }
}

async function markLost(id) { 
  try {
    await loanService.lost(id); 
    await load();
    ElMessage.success('Đánh dấu mất sách thành công!');
  } catch (e) {
    ElMessage.error('Lỗi mất sách: ' + (e.response?.data?.message || 'Lỗi server (500)'));
  }
}

onMounted(() => {
  load();

  socket = io('http://localhost:3000');

  socket.on('new_loan', async () => {
    await load(); 
    
    ElMessage({ message: 'Vừa có yêu cầu mượn sách mới!', type: 'info', duration: 5000 });
  });
});

onUnmounted(() => {
  if (socket) socket.disconnect(); 
});
</script>

<style scoped>

</style>