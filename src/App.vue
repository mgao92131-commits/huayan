<template>
  <div class="app-shell">
    <header class="app-header">
      <h1 class="app-header__title">化验计算工作台</h1>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>
