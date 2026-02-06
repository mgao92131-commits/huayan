<template>
  <section class="liquid-alkali-page ui-page">
    <header class="ui-header">
      <div>
        <h2>{{ LIQUID_ALKALI_TITLE }}</h2>
        <p>按图片公式计算：{{ LIQUID_ALKALI_FORMULA }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <article class="ui-panel ui-panel--soft">
      <h3>{{ LIQUID_ALKALI_FORMULA }}</h3>
      <p>结果单位：{{ LIQUID_ALKALI_UNIT }}</p>
      <ul class="ui-list">
        <li>V：消耗 HCl 体积（mL）</li>
        <li>C：HCl 浓度（mol/L）</li>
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
          <h3>{{ LIQUID_ALKALI_SAMPLE_LABELS[sample] }}</h3>
          <p>结果：{{ formatLiquidAlkaliResult(results[sample]) }} {{ LIQUID_ALKALI_UNIT }}</p>
        </header>

        <label v-for="field in LIQUID_ALKALI_FIELDS" :key="field.key" class="ui-field">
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
        <p class="ui-bottom-bar__value">{{ formatLiquidAlkaliResult(averageResult) }} {{ LIQUID_ALKALI_UNIT }}</p>
        <p class="ui-bottom-bar__meta">A-B 差值：{{ formatLiquidAlkaliResult(diffResult) }} {{ LIQUID_ALKALI_UNIT }}</p>
        <p v-if="averageResult.error" class="liquid-alkali-hint">{{ averageResult.error }}</p>
      </div>
      <button type="button" class="ui-btn ui-btn--primary" @click="resetForm">清空</button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { RouterLink } from 'vue-router';

import {
  calculateLiquidAlkaliAverage,
  calculateLiquidAlkaliDiff,
  calculateLiquidAlkaliValue,
  formatLiquidAlkaliResult
} from '../domain/liquid-alkali/calc';
import {
  EMPTY_LIQUID_ALKALI_INPUT,
  LIQUID_ALKALI_FIELDS,
  LIQUID_ALKALI_FORMULA,
  LIQUID_ALKALI_SAMPLE_LABELS,
  LIQUID_ALKALI_TITLE,
  LIQUID_ALKALI_UNIT
} from '../domain/liquid-alkali/config';
import {
  clearLastLiquidAlkaliForm,
  loadLastLiquidAlkaliForm,
  saveLastLiquidAlkaliForm
} from '../domain/liquid-alkali/storage';
import type { LiquidAlkaliFormState, LiquidAlkaliInput, LiquidAlkaliSampleKey } from '../domain/liquid-alkali/types';

const SAMPLE_KEYS: LiquidAlkaliSampleKey[] = ['a', 'b'];

function createSample(): LiquidAlkaliInput {
  return {
    ...EMPTY_LIQUID_ALKALI_INPUT
  };
}

function createInitialForm(saved?: LiquidAlkaliFormState | null): LiquidAlkaliFormState {
  if (saved) {
    return saved;
  }
  return {
    a: createSample(),
    b: createSample()
  };
}

function hasAnyInput(state: LiquidAlkaliFormState): boolean {
  return SAMPLE_KEYS.some((sample) =>
    Object.values(state[sample]).some((value) => value.trim().length > 0)
  );
}

const form = reactive<LiquidAlkaliFormState>(createInitialForm());

const results = computed(() => ({
  a: calculateLiquidAlkaliValue(form.a),
  b: calculateLiquidAlkaliValue(form.b)
}));

const averageResult = computed(() => calculateLiquidAlkaliAverage(results.value.a, results.value.b));
const diffResult = computed(() => calculateLiquidAlkaliDiff(results.value.a, results.value.b));

function resetForm(): void {
  const initial = createInitialForm();
  form.a = initial.a;
  form.b = initial.b;
  clearLastLiquidAlkaliForm();
}

watch(
  form,
  (value) => {
    if (!hasAnyInput(value)) {
      clearLastLiquidAlkaliForm();
      return;
    }
    saveLastLiquidAlkaliForm({
      a: { ...value.a },
      b: { ...value.b }
    });
  },
  { deep: true }
);

onMounted(() => {
  const saved = loadLastLiquidAlkaliForm();
  if (!saved) {
    return;
  }
  form.a = { ...saved.a };
  form.b = { ...saved.b };
});
</script>

<style scoped>
.liquid-alkali-page {
  gap: 0.9rem;
}

.liquid-alkali-page h3 {
  margin: 0;
  font-size: 1.03rem;
}

.liquid-alkali-page .ui-panel > p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.liquid-alkali-hint {
  margin: 0.2rem 0 0;
  color: #a75437;
  font-size: 0.78rem;
}
</style>
