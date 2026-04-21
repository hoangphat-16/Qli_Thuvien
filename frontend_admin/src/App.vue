<template>
  <el-container style="height: 100vh;">
    <el-aside width="250px" style="background-color: #2b2f3a;">
      <div style="height: 60px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px;">
        QUẢN TRỊ THƯ VIỆN
      </div>
      <AdminNav />
    </el-aside>
    
    <el-container>
      <el-header style="background-color: white; box-shadow: 0 1px 4px rgba(0,21,41,.08); padding-top: 15px;">
        <h3 style="margin: 0;">Hệ thống quản lý</h3>
      </el-header>
      
      <el-main style="background-color: #f0f2f5;">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import AdminNav from './components/AdminNav.vue';
</script>

<style>
body { margin: 0; font-family: sans-serif; }
</style>