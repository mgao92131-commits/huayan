<template>
  <section class="deg-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ DEG_TITLE }}</h2>
        <p>按图示公式计算：{{ DEG_FORMULA }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="ui-panel ui-panel--soft">
      <h3>{{ DEG_FORMULA }}</h3>
      <p>结果单位：{{ DEG_UNIT }}</p>
      <ul class="ui-list">
        <li>Ai：样品峰面积</li>
        <li>As：内标峰面积</li>
        <li>ms：内标重</li>
        <li>m：样重</li>
        <li>f：因子</li>
      </ul>
    </article>

    <section class="ui-ab-grid">
      <article
        v-for="sample in SAMPLE_KEYS"
        :key="sample"
        class="ui-sample-card"
        :class="{ 'ui-sample-card--error': results[sample].error }"
      >
        <header class="ui-sample-head">
          <h3>{{ DEG_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatDegResult(results[sample]) }} {{ DEG_UNIT }}</p>
        </header>

        <label v-for="field in DEG_FIELDS" :key="field.key" class="ui-field">
          <span>{{ field.label }}</span>
          <div class="ui-input-wrap">
            <input v-model="form[sample][field.key]" inputmode="decimal" :placeholder="field.placeholder" />
            <em>{{ field.unit }}</em>
          </div>
        </label>

        <p v-if="results[sample].error" class="ui-message ui-message--error">{{ results[sample].error }}</p>
      </article>
    </section>

    <footer class="ui-bottom-bar ui-bottom-bar--sticky">
      <div>
        <p class="ui-bottom-bar__title">A/B 平均值</p>
        <p class="ui-bottom-bar__value">{{ formatDegResult(averageResult) }} {{ DEG_UNIT }}</p>
        <p class="ui-bottom-bar__meta">A-B 差值 {{ formatDegResult(diffResult) }} {{ DEG_UNIT }}</p>
        <p v-if="averageResult.error" class="deg-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { RouterLink } from 'vue-router';

import { calculateDegAverage, calculateDegDiff, calculateDegValue, formatDegResult } from '../domain/deg/calc';
import { DEG_FIELDS, DEG_FORMULA, DEG_SAMPLE_LABELS, DEG_TITLE, DEG_UNIT, EMPTY_DEG_INPUT } from '../domain/deg/config';
import { loadLastDegFactor, saveLastDegFactor } from '../domain/deg/storage';
import type { DegFormState, DegInput, DegSampleKey } from '../domain/deg/types';

const SAMPLE_KEYS: DegSampleKey[] = ['a', 'b'];

function createSample(defaultFactor: string): DegInput {
  return {
    ...EMPTY_DEG_INPUT,
    f: defaultFactor
  };
}

function createInitialForm(defaultFactor: string): DegFormState {
  return {
    a: createSample(defaultFactor),
    b: createSample(defaultFactor)
  };
}

const form = reactive<DegFormState>(createInitialForm(''));

const results = computed(() => ({
  a: calculateDegValue(form.a),
  b: calculateDegValue(form.b)
}));

const averageResult = computed(() => calculateDegAverage(results.value.a, results.value.b));
const diffResult = computed(() => calculateDegDiff(results.value.a, results.value.b));

function applyDefaultFactor(): void {
  const saved = loadLastDegFactor();
  if (!saved) {
    return;
  }
  form.a.f = saved;
  form.b.f = saved;
}

function persistFactorIfValid(value: string): void {
  const trimmed = value.trim();
  if (!trimmed) {
    return;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return;
  }
  saveLastDegFactor(trimmed);
}

function resetForm(): void {
  const saved = loadLastDegFactor() ?? '';
  const initial = createInitialForm(saved);
  form.a = initial.a;
  form.b = initial.b;
}

watch(
  () => form.a.f,
  (value) => {
    persistFactorIfValid(value);
  }
);

watch(
  () => form.b.f,
  (value) => {
    persistFactorIfValid(value);
  }
);

onMounted(() => {
  applyDefaultFactor();
});
</script>

<style scoped>
.deg-page {
  gap: 0.9rem;
}

.deg-page h3 {
  margin: 0;
  font-size: 1.03rem;
}

.deg-page .ui-panel > p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.deg-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
