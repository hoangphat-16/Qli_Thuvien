<template>
  <el-menu active-text-color="#409eff" background-color="#2b2f3a" text-color="#bfcbd9" router
    :default-active="$route.path" style="border-right: none;">

    <el-menu-item index="/admin/books">
      <span>📚 Quản lý Sách</span>
    </el-menu-item>

    <el-menu-item index="/admin/loans">
      <span>📝 Yêu cầu Mượn</span>
    </el-menu-item>

    <el-menu-item index="/admin/publishers">
      <span>🏢 Nhà Xuất Bản</span>
    </el-menu-item>

    <el-menu-item index="/admin/report">
      <span>📊 Báo Cáo</span>
    </el-menu-item>
  </el-menu>
</template>
