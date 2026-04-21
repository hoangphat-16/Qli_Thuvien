<template>
  <div id="app">
    <AppHeader />
    <main class="content-area">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue';
</script>

<style>
body { 
  margin: 0; 
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
  background-color: #f4f7f6;
}

.content-area {
  max-width: 1200px;
  margin: 30px auto;
  padding: 0 20px;
  min-height: 80vh;
}
</style>