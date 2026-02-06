<template>
  <section class="home">
    <div class="feature-grid">
      <RouterLink class="feature-card feature-card--active" to="/process-water-eg">
        <h3>工艺水EG含量</h3>
        <p>(V0 - V) × C × 3.104 / m，支持 A/B 平行样与平均值。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/pta">
        <h3>浆料PTA含量</h3>
        <p>((V0 - V) × C × 8.307) / m，支持 A/B 平行样与平均值。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/deg">
        <h3>DEG 含量</h3>
        <p>按 Ai/As/ms/m/f 公式计算，支持 A/B 平行样与平均值。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/catalyst/sb-content">
        <h3>乙二醇锑中锑含量</h3>
        <p>Sb(%) = (C × V × 0.06088 / m) × 100，支持 A/B 平行样与平均值。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/catalyst/sb2eg3">
        <h3>催化剂</h3>
        <p>Sb2(EG)3 乙二醇锑含量计算，支持 A/B 平行样与平均值。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/acid">
        <h3>酸值计算</h3>
        <p>支持 A/B 平行样、实时校验与平均值计算。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/liquid-alkali">
        <h3>液碱含量</h3>
        <p>NaOH(%) = (C × V × 0.04 / m) × 100，支持 A/B 平行样。</p>
      </RouterLink>

      <RouterLink class="feature-card feature-card--active" to="/coal">
        <h3>煤化验</h3>
        <p>5项核心计算 + A/B 重复性判定。</p>
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<style scoped>
.home {
  display: grid;
  gap: 1rem;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.feature-card {
  min-height: 8.8rem;
  padding: 0.95rem;
  border-radius: 0.9rem;
  border: 1px solid var(--line-color);
  background: linear-gradient(160deg, #f4f9ff 0%, #ffffff 100%);
  color: var(--text-color);
  text-decoration: none;
  display: grid;
  align-content: start;
  gap: 0.5rem;
  animation: riseIn 0.34s ease both;
}

.feature-card h3 {
  margin: 0;
  font-size: 1.08rem;
}

.feature-card p {
  margin: 0;
  color: var(--muted-text);
  font-size: 0.86rem;
}

.feature-card--active {
  border-color: #4d93e7;
  box-shadow: 0 8px 24px rgba(52, 118, 201, 0.22);
}

.feature-card:nth-child(2) {
  animation-delay: 0.04s;
}

.feature-card:nth-child(3) {
  animation-delay: 0.08s;
}

.feature-card:nth-child(4) {
  animation-delay: 0.12s;
}

.feature-card:nth-child(5) {
  animation-delay: 0.16s;
}

.feature-card:nth-child(6) {
  animation-delay: 0.2s;
}

.feature-card:nth-child(7) {
  animation-delay: 0.24s;
}

.feature-card:nth-child(8) {
  animation-delay: 0.28s;
}

@media (max-width: 420px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }
}
</style>
