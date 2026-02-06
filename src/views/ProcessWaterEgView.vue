<template>
  <section class="process-water-eg-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ PROCESS_WATER_EG_TITLE }}</h2>
        <p>按图示公式计算：{{ PROCESS_WATER_EG_FORMULA }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="ui-panel ui-panel--soft">
      <h3>{{ PROCESS_WATER_EG_FORMULA }}</h3>
      <p>结果单位：{{ PROCESS_WATER_EG_UNIT }}</p>
      <ul class="ui-list">
        <li>V0：空白 Na2S2O3 体积（mL）</li>
        <li>V：样品消耗 Na2S2O3 体积（mL）</li>
        <li>C：Na2S2O3 浓度（mol/L）</li>
        <li>m：样重（g）</li>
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
          <h3>{{ PROCESS_WATER_EG_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatProcessWaterEgResult(results[sample]) }} {{ PROCESS_WATER_EG_UNIT }}</p>
        </header>

        <label v-for="field in PROCESS_WATER_EG_FIELDS" :key="field.key" class="ui-field">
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
        <p class="ui-bottom-bar__value">{{ formatProcessWaterEgResult(averageResult) }} {{ PROCESS_WATER_EG_UNIT }}</p>
        <p class="ui-bottom-bar__meta">
          A-B 差值 {{ formatProcessWaterEgResult(diffResult) }} {{ PROCESS_WATER_EG_UNIT }}
        </p>
        <p v-if="averageResult.error" class="process-water-eg-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { RouterLink } from 'vue-router';

import {
  calculateProcessWaterEgAverage,
  calculateProcessWaterEgDiff,
  calculateProcessWaterEgValue,
  formatProcessWaterEgResult
} from '../domain/process-water-eg/calc';
import {
  EMPTY_PROCESS_WATER_EG_INPUT,
  PROCESS_WATER_EG_FIELDS,
  PROCESS_WATER_EG_FORMULA,
  PROCESS_WATER_EG_SAMPLE_LABELS,
  PROCESS_WATER_EG_TITLE,
  PROCESS_WATER_EG_UNIT
} from '../domain/process-water-eg/config';
import {
  clearLastProcessWaterEgForm,
  loadLastProcessWaterEgForm,
  saveLastProcessWaterEgForm
} from '../domain/process-water-eg/storage';
import type { ProcessWaterEgFormState, ProcessWaterEgInput, ProcessWaterEgSampleKey } from '../domain/process-water-eg/types';

const SAMPLE_KEYS: ProcessWaterEgSampleKey[] = ['a', 'b'];

function createSample(): ProcessWaterEgInput {
  return {
    ...EMPTY_PROCESS_WATER_EG_INPUT
  };
}

function createInitialForm(saved?: ProcessWaterEgFormState | null): ProcessWaterEgFormState {
  if (saved) {
    return saved;
  }
  return {
    a: createSample(),
    b: createSample()
  };
}

function hasAnyInput(state: ProcessWaterEgFormState): boolean {
  return SAMPLE_KEYS.some((sample) =>
    Object.values(state[sample]).some((value) => value.trim().length > 0)
  );
}

const form = reactive<ProcessWaterEgFormState>(createInitialForm());

const results = computed(() => ({
  a: calculateProcessWaterEgValue(form.a),
  b: calculateProcessWaterEgValue(form.b)
}));

const averageResult = computed(() => calculateProcessWaterEgAverage(results.value.a, results.value.b));
const diffResult = computed(() => calculateProcessWaterEgDiff(results.value.a, results.value.b));

function resetForm(): void {
  const initial = createInitialForm();
  form.a = initial.a;
  form.b = initial.b;
  clearLastProcessWaterEgForm();
}

watch(
  form,
  (value) => {
    if (!hasAnyInput(value)) {
      clearLastProcessWaterEgForm();
      return;
    }
    saveLastProcessWaterEgForm({
      a: { ...value.a },
      b: { ...value.b }
    });
  },
  { deep: true }
);

onMounted(() => {
  const saved = loadLastProcessWaterEgForm();
  if (!saved) {
    return;
  }
  form.a = { ...saved.a };
  form.b = { ...saved.b };
});
</script>

<style scoped>
.process-water-eg-page {
  gap: 0.9rem;
}

.process-water-eg-page h3 {
  margin: 0;
  font-size: 1.03rem;
}

.process-water-eg-page .ui-panel > p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.process-water-eg-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
