<template>
  <section class="sb-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ SB_TITLE }}</h2>
        <p>按文档公式计算：{{ SB_FORMULA }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="ui-panel ui-panel--soft">
      <h3>{{ SB_FORMULA }}</h3>
      <p>结果单位：{{ SB_UNIT }}</p>
      <ul class="ui-list">
        <li>V：滴定消耗 KMnO4 体积（mL）</li>
        <li>C：KMnO4 浓度（mol/L）</li>
        <li>m：试样重（g）</li>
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
          <h3>{{ SB_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatSbResult(results[sample]) }} {{ SB_UNIT }}</p>
        </header>

        <label v-for="field in SB_FIELDS" :key="field.key" class="ui-field">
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
        <p class="ui-bottom-bar__value">{{ formatSbResult(averageResult) }} {{ SB_UNIT }}</p>
        <p v-if="averageResult.error" class="sb-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { RouterLink } from 'vue-router';

import { calculateSbAverage, calculateSbValue, formatSbResult } from '../domain/sb/calc';
import { EMPTY_SB_INPUT, SB_FIELDS, SB_FORMULA, SB_SAMPLE_LABELS, SB_TITLE, SB_UNIT } from '../domain/sb/config';
import { loadLastSbConcentration, saveLastSbConcentration } from '../domain/sb/storage';
import type { SbFormState, SbInput, SbSampleKey } from '../domain/sb/types';

const SAMPLE_KEYS: SbSampleKey[] = ['a', 'b'];

function createSample(defaultC: string): SbInput {
  return {
    ...EMPTY_SB_INPUT,
    c: defaultC
  };
}

function createInitialForm(defaultC: string): SbFormState {
  return {
    a: createSample(defaultC),
    b: createSample(defaultC)
  };
}

const form = reactive<SbFormState>(createInitialForm(''));

const results = computed(() => ({
  a: calculateSbValue(form.a),
  b: calculateSbValue(form.b)
}));

const averageResult = computed(() => calculateSbAverage(results.value.a, results.value.b));

function applyDefaultConcentration(): void {
  const savedC = loadLastSbConcentration();
  if (!savedC) {
    return;
  }
  form.a.c = savedC;
  form.b.c = savedC;
}

function persistConcentrationIfValid(value: string): void {
  const trimmed = value.trim();
  if (!trimmed) {
    return;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return;
  }
  saveLastSbConcentration(trimmed);
}

function resetForm(): void {
  const savedC = loadLastSbConcentration() ?? '';
  const initial = createInitialForm(savedC);
  form.a = initial.a;
  form.b = initial.b;
}

watch(
  () => form.a.c,
  (value) => {
    persistConcentrationIfValid(value);
  }
);

watch(
  () => form.b.c,
  (value) => {
    persistConcentrationIfValid(value);
  }
);

onMounted(() => {
  applyDefaultConcentration();
});
</script>

<style scoped>
.sb-page {
  gap: 0.9rem;
}

.sb-page h3 {
  margin: 0;
  font-size: 1.03rem;
}

.sb-page .ui-panel > p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.sb-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
