<template>
  <section class="acid-page ui-page">
    <header class="ui-header">
      <div>
        <h2>酸值计算</h2>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="formula-card ui-panel ui-panel--soft">
      <h3>{{ ACID_FORMULA }}</h3>
      <p>结果单位：{{ ACID_UNIT }}</p>
      <ul class="ui-list">
        <li>V：样品滴定消耗 KOH 体积（mL）</li>
        <li>V0：空白滴定消耗 KOH 体积（mL）</li>
        <li>C：KOH 浓度（mol/L）</li>
        <li>m：样品质量（g）</li>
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
          <h3>{{ ACID_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatAcidResult(results[sample]) }} {{ ACID_UNIT }}</p>
        </header>

        <label v-for="field in ACID_FIELDS" :key="field.key" class="ui-field">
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
        <p class="ui-bottom-bar__value">{{ formatAcidResult(averageResult) }} {{ ACID_UNIT }}</p>
        <p v-if="averageResult.error" class="acid-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { RouterLink } from 'vue-router';

import { calculateAcidAverage, calculateAcidValue, formatAcidResult } from '../domain/acid/calc';
import { ACID_FIELDS, ACID_FORMULA, ACID_SAMPLE_LABELS, ACID_UNIT, DEFAULT_ACID_INPUT } from '../domain/acid/config';
import type { AcidFormState, AcidSampleKey } from '../domain/acid/types';

const SAMPLE_KEYS: AcidSampleKey[] = ['a', 'b'];

function createInitialForm(): AcidFormState {
  return {
    a: { ...DEFAULT_ACID_INPUT },
    b: { ...DEFAULT_ACID_INPUT }
  };
}

const form = reactive<AcidFormState>(createInitialForm());

const results = computed(() => ({
  a: calculateAcidValue(form.a),
  b: calculateAcidValue(form.b)
}));

const averageResult = computed(() => calculateAcidAverage(results.value.a, results.value.b));

function resetForm(): void {
  const initial = createInitialForm();
  form.a = initial.a;
  form.b = initial.b;
}
</script>

<style scoped>
.acid-page {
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

.acid-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
