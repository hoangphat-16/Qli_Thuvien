<template>
  <div class="not-found-container">
    <h1 class="error-code">404</h1>
    <h3>Trang không tìm thấy</h3>
    <p>Xin lỗi, trang bạn đang tìm kiếm không tồn tại.</p>
    <router-link to="/books" class="button back-home-btn">Quay về trang sách</router-link>
  </div>
</template>

<style scoped>
.not-found-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  height: 60vh; 
  padding: 40px;
}

.error-code {
  font-size: 8em;
  color: var(--color-danger);
  margin-bottom: 0;
  line-height: 1.1;
  font-weight: 700;
}

h3 {
  font-size: 2em;
  color: var(--color-text);
  margin-top: 5px;
  border-bottom: none;
}

p {
  font-size: 1.1em;
  color: var(--color-secondary);
  margin-bottom: 25px;
}

.back-home-btn {
  background-color: var(--color-primary);
  color: white;
  text-decoration: none;
  padding: 12px 25px;
  border-radius: var(--border-radius);
  transition: background-color 0.2s;
}

.back-home-btn:hover {
  background-color: #0056b3;
}
</style>