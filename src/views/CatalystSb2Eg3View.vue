<template>
  <section class="catalyst-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ SB2EG3_TITLE }}</h2>
        <p>按文档公式计算：{{ SB2EG3_FORMULA }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="ui-panel ui-panel--soft">
      <h3>{{ SB2EG3_FORMULA }}</h3>
      <p>结果单位：{{ SB2EG3_UNIT }}</p>
      <ul class="ui-list">
        <li>V：消耗 KBrO3 体积（mL）</li>
        <li>C：KBrO3 浓度（mol/L）</li>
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
          <h3>{{ SB2EG3_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatSb2Eg3Result(results[sample]) }} {{ SB2EG3_UNIT }}</p>
        </header>

        <label v-for="field in SB2EG3_FIELDS" :key="field.key" class="ui-field">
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
        <p class="ui-bottom-bar__value">{{ formatSb2Eg3Result(averageResult) }} {{ SB2EG3_UNIT }}</p>
        <p v-if="averageResult.error" class="catalyst-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { RouterLink } from 'vue-router';

import { calculateSb2Eg3Average, calculateSb2Eg3Value, formatSb2Eg3Result } from '../domain/catalyst/calc';
import {
  EMPTY_SB2EG3_INPUT,
  SB2EG3_FIELDS,
  SB2EG3_FORMULA,
  SB2EG3_SAMPLE_LABELS,
  SB2EG3_TITLE,
  SB2EG3_UNIT
} from '../domain/catalyst/config';
import type { CatalystSampleKey, Sb2Eg3FormState } from '../domain/catalyst/types';

const SAMPLE_KEYS: CatalystSampleKey[] = ['a', 'b'];

function createInitialForm(): Sb2Eg3FormState {
  return {
    a: { ...EMPTY_SB2EG3_INPUT },
    b: { ...EMPTY_SB2EG3_INPUT }
  };
}

const form = reactive<Sb2Eg3FormState>(createInitialForm());

const results = computed(() => ({
  a: calculateSb2Eg3Value(form.a),
  b: calculateSb2Eg3Value(form.b)
}));

const averageResult = computed(() => calculateSb2Eg3Average(results.value.a, results.value.b));

function resetForm(): void {
  const initial = createInitialForm();
  form.a = initial.a;
  form.b = initial.b;
}
</script>

<style scoped>
.catalyst-page {
  gap: 0.9rem;
}

.catalyst-page h3 {
  margin: 0;
  font-size: 1.03rem;
}

.catalyst-page .ui-panel > p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.catalyst-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
