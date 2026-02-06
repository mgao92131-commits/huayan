<template>
  <section class="pta-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ PTA_TITLE }}</h2>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="formula-card ui-panel ui-panel--soft">
      <h3>{{ PTA_FORMULA }}</h3>
      <p>结果单位：{{ PTA_UNIT }}</p>
      <ul class="ui-list">
        <li>V0：空白消耗 HC 体积（mL）</li>
        <li>V：样品消耗 HC 体积（mL）</li>
        <li>C：HC 浓度（mol/L）</li>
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
          <h3>{{ PTA_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatPtaResult(results[sample]) }} {{ PTA_UNIT }}</p>
        </header>

        <label v-for="field in PTA_FIELDS" :key="field.key" class="ui-field">
          <span>{{ field.label }}</span>
          <div class="ui-input-wrap">
            <input v-model="form[sample][field.key]" inputmode="decimal" :placeholder="field.placeholder" />
            <em>{{ field.unit }}</em>
          </div>
        </label>

        <p v-if="results[sample].error" class="ui-message ui-message--error">{{ results[sample].error }}</p>
        <p v-else-if="results[sample].warning" class="ui-message ui-message--warn">{{ results[sample].warning }}</p>
      </article>
    </section>

    <footer class="ui-bottom-bar ui-bottom-bar--sticky">
      <div>
        <p class="ui-bottom-bar__title">A/B 平均值</p>
        <p class="ui-bottom-bar__value">{{ formatPtaResult(averageResult) }} {{ PTA_UNIT }}</p>
        <p v-if="averageResult.error" class="pta-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { RouterLink } from 'vue-router';

import { calculatePtaAverage, calculatePtaValue, formatPtaResult } from '../domain/pta/calc';
import { EMPTY_PTA_INPUT, PTA_FIELDS, PTA_FORMULA, PTA_SAMPLE_LABELS, PTA_TITLE, PTA_UNIT } from '../domain/pta/config';
import type { PtaFormState, PtaSampleKey } from '../domain/pta/types';

const SAMPLE_KEYS: PtaSampleKey[] = ['a', 'b'];

function createInitialForm(): PtaFormState {
  return {
    a: { ...EMPTY_PTA_INPUT },
    b: { ...EMPTY_PTA_INPUT }
  };
}

const form = reactive<PtaFormState>(createInitialForm());

const results = computed(() => ({
  a: calculatePtaValue(form.a),
  b: calculatePtaValue(form.b)
}));

const averageResult = computed(() => calculatePtaAverage(results.value.a, results.value.b));

function resetForm(): void {
  const initial = createInitialForm();
  form.a = initial.a;
  form.b = initial.b;
}
</script>

<style scoped>
.pta-page {
  gap: 0.9rem;
}

.formula-card {
  padding: 0.95rem;
}

.formula-card h3 {
  margin: 0;
  font-size: 1.03rem;
}

.formula-card p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.pta-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
