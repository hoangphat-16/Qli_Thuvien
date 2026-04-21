<template>
  <div style="max-width: 800px; margin: 0 auto;">
    <h2 style="color: #303133; margin-bottom: 25px; border-bottom: 2px solid #f0f2f5; padding-bottom: 15px;">
      Lịch sử mượn sách
    </h2>

    <el-empty v-if="loans.length === 0" description="Bạn chưa có lịch sử mượn sách nào." />

    <div v-else>
      <el-card v-for="l in loans" :key="l._id" shadow="hover" style="margin-bottom: 20px; border-radius: 8px;"
        :style="{ borderLeft: getBorderColor(l.status) }">
        <div
          style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 1px dashed #ebeef5; padding-bottom: 15px;">
          <span style="color: #606266; font-size: 14.5px;">
            📅 Ngày mượn: <strong>{{ new Date(l.ngayMuon).toLocaleString() }}</strong>
          </span>
          <el-tag :type="getTagType(l.status)" effect="dark" round>
            {{ l.status.toUpperCase() }}
          </el-tag>
        </div>

        <div>
          <h4 style="margin: 0 0 10px 0; font-size: 15px; color: #303133;">📚 Chi tiết sách:</h4>
          <div v-for="it in l.items" :key="it.book._id"
            style="display: flex; justify-content: space-between; padding: 8px 12px; background-color: #f8f9fa; border-radius: 6px; margin-bottom: 8px; font-size: 14px;">
            <span style="font-weight: 500; color: #2c3e50;">{{ it.book.tenSach }}</span>
            <span style="font-weight: bold; color: #00A651;">SL: {{ it.quantity }}</span>
          </div>
        </div>

        <div v-if="(l.dueDate && l.status === 'approved') || (l.fine && l.fine > 0)"
          style="display: flex; justify-content: space-between; margin-top: 15px; padding-top: 15px; border-top: 1px solid #ebeef5; font-size: 14px;">
          <div v-if="l.dueDate && l.status === 'approved'" style="color: #E6A23C;">
            ⏳ Hạn trả: <strong>{{ new Date(l.dueDate).toLocaleDateString() }}</strong>
          </div>
          <div v-if="l.fine && l.fine > 0" style="color: #F56C6C;">
            ⚠️ Tiền phạt: <strong>{{ l.fine.toLocaleString() }} VND</strong>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import loanService from '../services/loan.service';
import { io } from 'socket.io-client';

const loans = ref([]);
let socket;

// Hàm hỗ trợ đổi màu Tag của Element Plus
function getTagType(status) {
  const types = { pending: 'warning', approved: 'primary', returned: 'success', lost: 'danger', rejected: 'info' };
  return types[status] || 'info';
}

// Hàm hỗ trợ đổi màu viền trái
function getBorderColor(status) {
  const colors = { pending: '5px solid #E6A23C', approved: '5px solid #409EFF', returned: '5px solid #00A651', lost: '5px solid #F56C6C', rejected: '5px solid #909399' };
  return colors[status] || '5px solid #dcdfe6';
}

async function load() {
  const res = await loanService.my();
  loans.value = res.data;
}

onMounted(() => {
  load();
  socket = io('http://localhost:3000');
  socket.on('loan_status_updated', () => {
    load();
  });
});

onUnmounted(() => {
  if (socket) socket.disconnect();
});
</script>
