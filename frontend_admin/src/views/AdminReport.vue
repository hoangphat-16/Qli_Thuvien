<template>
    <div style="padding: 20px;">
        <div class="print-header">
            <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                <div style="text-align: center;">
                    <h4 style="margin: 0;">TRƯỜNG ĐẠI HỌC CẦN THƠ</h4>
                    <h4 style="margin: 5px 0 0 0; text-decoration: underline;">THƯ VIỆN TRUNG TÂM</h4>
                </div>
                <div style="text-align: center;">
                    <h4 style="margin: 0;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h4>
                    <h4 style="margin: 5px 0 0 0; text-decoration: underline;">Độc lập - Tự do - Hạnh phúc</h4>
                </div>
            </div>
            <h2 style="text-align: center; margin-top: 30px;">
                {{ reportTitle.toUpperCase() }}
            </h2>
            <p style="text-align: right; font-style: italic;">
                Cần Thơ, ngày {{ new Date().getDate() }} tháng {{ new Date().getMonth() + 1 }} năm {{ new
                    Date().getFullYear() }}
            </p>
        </div>

        <el-card shadow="never" class="no-print" style="margin-bottom: 20px;">
            <div style="display: flex; gap: 15px; align-items: center;">
                <span style="font-weight: bold;">Loại báo cáo:</span>
                <el-select v-model="reportType" style="width: 250px;" @change="filterData">
                    <el-option label="Sách được mượn trong tháng" value="borrowed_month" />
                    <el-option label="Sách chưa trả / Quá hạn" value="unreturned" />
                    <el-option label="Sách bị mất / Hỏng" value="lost" />
                </el-select>

                <el-button type="info" icon="Printer" plain @click="printReport" :disabled="filteredLoans.length === 0">
                    🖨️ In Báo Cáo
                </el-button>
            </div>
        </el-card>

        <el-card shadow="never" class="admin-card">
            <h3 class="no-print" style="margin-top: 0;">{{ reportTitle }}</h3>

            <el-table :data="filteredLoans" border stripe style="width: 100%">
                <el-table-column type="index" label="STT" width="60" align="center" />
                <el-table-column label="Tên Sách" min-width="200">
                    <template #default="scope">
                        <strong>{{ scope.row.items[0]?.book?.tenSach || 'Không rõ' }}</strong>
                    </template>
                </el-table-column>
                <el-table-column label="Người Mượn" min-width="150">
                    <template #default="scope">
                        {{ scope.row.user?.name || scope.row.user?.email || 'Không rõ' }}
                    </template>
                </el-table-column>
                <el-table-column label="Ngày Mượn" width="120" align="center">
                    <template #default="scope">
                        {{ formatDate(scope.row.createdAt) }}
                    </template>
                </el-table-column>
                <el-table-column label="Trạng thái" width="150" align="center">
                    <template #default="scope">
                        <el-tag :type="getStatusType(scope.row.status)" effect="dark">
                            {{ getStatusText(scope.row.status) }}
                        </el-tag>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import loanService from '../services/loan.service';
import { ElMessage } from 'element-plus';

const allLoans = ref([]); // Chứa toàn bộ dữ liệu gốc
const filteredLoans = ref([]); // Chứa dữ liệu sau khi lọc
const reportType = ref('borrowed_month'); // Mặc định là mượn trong tháng

// Tính toán tiêu đề dựa trên loại báo cáo
const reportTitle = computed(() => {
    if (reportType.value === 'borrowed_month') return `Báo cáo sách mượn trong tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`;
    if (reportType.value === 'unreturned') return 'Danh sách sách chưa trả và quá hạn';
    if (reportType.value === 'lost') return 'Báo cáo sách bị mất hoặc hư hỏng';
    return 'Báo cáo Thư viện';
});

// Tải tất cả phiếu mượn từ backend
async function loadLoans() {
    try {
        const res = await loanService.adminList();
        allLoans.value = res.data;
        filterData(); // Gọi hàm lọc ngay sau khi tải xong
    } catch (error) {
        ElMessage.error('Lỗi khi tải dữ liệu mượn trả!');
    }
}

// Hàm lọc dữ liệu trên Frontend
function filterData() {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    filteredLoans.value = allLoans.value.filter(loan => {
        const loanDate = new Date(loan.createdAt);

        if (reportType.value === 'borrowed_month') {
            // Điều kiện: Tạo trong tháng này
            return loanDate.getMonth() === currentMonth && loanDate.getFullYear() === currentYear;
        }
        else if (reportType.value === 'unreturned') {
            // Điều kiện: Trạng thái đang mượn (VD: 'approved' hoặc 'borrowing')
            return loan.status === 'approved' || loan.status === 'borrowing';
        }
        else if (reportType.value === 'lost') {
            // Điều kiện: Trạng thái mất (VD: 'lost' hoặc 'damaged')
            return loan.status === 'lost' || loan.status === 'damaged';
        }
        return true;
    });
}

// Các hàm tiện ích
const printReport = () => window.print();

const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN');
};

const getStatusText = (status) => {
    const map = { pending: 'Chờ duyệt', approved: 'Đang mượn', returned: 'Đã trả', rejected: 'Từ chối', lost: 'Mất sách' };
    return map[status] || status;
};

const getStatusType = (status) => {
    const map = { pending: 'warning', approved: 'primary', returned: 'success', rejected: 'info', lost: 'danger' };
    return map[status] || 'info';
};

onMounted(() => {
    loadLoans();
});
</script>

<style scoped>
.print-header {
    display: none;
}

@media print {
    .print-header {
        display: block !important;
    }

    .no-print,
    .el-aside,
    .el-header,
    .el-menu {
        display: none !important;
    }

    .el-main {
        padding: 0 !important;
        margin: 0 !important;
        overflow: visible !important;
    }

    .admin-card {
        border: none !important;
        box-shadow: none !important;
    }

    :deep(.el-card__body) {
        padding: 0 !important;
    }

    :deep(.el-table) {
        border: 1px solid #000 !important;
    }

    :deep(.el-table th),
    :deep(.el-table td) {
        border-bottom: 1px solid #000 !important;
        border-right: 1px solid #000 !important;
        color: #000 !important;
        padding: 8px 0 !important;
    }
}
</style>
<style>
@media print {

    /* 1. Ẩn menu bên trái và header phía trên của Layout cha */
    .el-aside,
    .el-header,
    .el-menu {
        display: none !important;
    }

    /* 2. Ép phần nội dung chính giãn ra 100% trang giấy */
    .el-main,
    .el-container {
        padding: 0 !important;
        margin: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        display: block !important;
    }

    /* 3. Ẩn mấy chữ thừa thãi của hệ thống như "Hệ thống quản lý" */
    header {
        display: none !important;
    }
}
</style>