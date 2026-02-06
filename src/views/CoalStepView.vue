<template>
  <section class="coal-step-page ui-page ui-page--fixed-bar">
    <header class="ui-header">
      <div>
        <h2>煤化验分步计算</h2>
        <p>卡片 {{ stepNumber }}/4 · {{ currentConfig.name }}</p>
      </div>
      <RouterLink class="ui-back-link" to="/">返回首页</RouterLink>
    </header>

    <ol class="progress-strip">
      <li v-for="item in progressItems" :key="item.key" :class="item.state">
        <span>{{ item.label }}</span>
      </li>
    </ol>

    <article class="step-card ui-panel">
      <header class="step-card__head">
        <h3>{{ currentConfig.name }}</h3>
        <p>{{ currentConfig.formula }}</p>
      </header>

      <div class="ui-ab-grid">
        <article
          v-for="sample in SAMPLE_KEYS"
          :key="sample"
          class="ui-sample-card"
          :class="{ 'ui-sample-card--error': section.sampleResults[sample].error }"
        >
          <header class="ui-sample-head">
            <h4>{{ SAMPLE_LABELS[sample] }}</h4>
            <p>结果 {{ formatPercent(section.sampleResults[sample].valuePct) }}</p>
          </header>

          <label v-for="field in currentConfig.inputFields" :key="field.key" class="ui-field">
            <span>{{ field.label }}</span>
            <div class="ui-input-wrap">
              <input v-model="getInputModel(sample)[field.key]" inputmode="decimal" :placeholder="field.placeholder" />
              <em>{{ field.unit }}</em>
            </div>
          </label>

          <p v-if="stepId === 'mad'" class="ui-subline">
            外水 Mf：{{ formatPercent(section.sampleResults[sample].meta.mfPct ?? null) }}
          </p>
          <p v-if="section.sampleResults[sample].error" class="ui-message ui-message--error">
            {{ section.sampleResults[sample].error }}
          </p>
          <p v-for="warning in section.sampleResults[sample].warnings" :key="warning" class="ui-message ui-message--warn">
            {{ warning }}
          </p>
        </article>
      </div>

      <section class="repeatability">
        <h4>重复性判定</h4>
        <p v-if="section.repeatability.limit === null">完成 A/B 输入后自动判定。</p>
        <p
          v-else
          class="repeatability__detail"
          :class="section.repeatability.state === 'pass' ? 'repeatability__detail--pass' : 'repeatability__detail--fail'"
        >
          差值 {{ formatNumber(section.repeatability.diff) }}% / 允许 {{ formatNumber(section.repeatability.limit) }}% ·
          {{ section.repeatability.state === 'pass' ? '判定通过' : '超差，建议复测' }}
        </p>
      </section>
    </article>
  </section>

  <footer class="ui-bottom-bar ui-bottom-bar--fixed">
    <div>
      <p class="ui-bottom-bar__title">{{ currentConfig.name }} 平均值</p>
      <p class="ui-bottom-bar__value">{{ formatPercent(section.averagePct) }}</p>
      <p class="ui-bottom-bar__meta">{{ statusLabel }}</p>
    </div>
    <div class="ui-bottom-bar__actions">
      <button type="button" class="ui-btn ui-btn--secondary" @click="goPrev">上一步</button>
      <button type="button" class="ui-btn ui-btn--primary" :disabled="!section.ready" @click="goNext">
        {{ stepId === 'vad' ? '进入综合页' : '下一步' }}
      </button>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed, onMounted, watchEffect } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import { ANALYTE_ORDER, ANALYTE_NAMES, SAMPLE_KEYS, SAMPLE_LABELS } from '../domain/coal/config';
import { getAnalyteConfig, getEditableInputs, initCoalWorkflow, useCoalWorkflow } from '../domain/coal/workflow';
import type { EditableAnalyteId, SampleKey } from '../domain/coal/types';

const route = useRoute();
const router = useRouter();

const editableOrder: EditableAnalyteId[] = ['mt', 'mad', 'aad', 'vad'];

function isEditableStep(raw: unknown): raw is EditableAnalyteId {
  return typeof raw === 'string' && editableOrder.includes(raw as EditableAnalyteId);
}

watchEffect(() => {
  if (!isEditableStep(route.params.step)) {
    router.replace('/coal/mt');
  }
});

const stepId = computed<EditableAnalyteId>(() =>
  isEditableStep(route.params.step) ? route.params.step : 'mt'
);
const stepNumber = computed(() => editableOrder.indexOf(stepId.value) + 1);

const { sections } = useCoalWorkflow();
const section = computed(() => sections.value[stepId.value]);
const currentConfig = computed(() => getAnalyteConfig(stepId.value));

const progressItems = computed(() => {
  const allKeys = [...editableOrder, 'summary'] as const;
  const currentIndex = editableOrder.indexOf(stepId.value);
  return allKeys.map((key, index) => {
    if (key === 'summary') {
      return {
        key,
        label: '综合',
        state: index - 1 < currentIndex ? 'passed' : 'idle'
      };
    }
    const state = sections.value[key].uiState;
    return {
      key,
      label: ANALYTE_NAMES[key],
      state: state === 'warning' || state === 'failed' ? 'warn' : state === 'complete' ? 'passed' : index <= currentIndex ? 'active' : 'idle'
    };
  });
});

const statusLabel = computed(() => {
  const state = section.value.uiState;
  if (state === 'failed') {
    return '输入异常';
  }
  if (state === 'warning') {
    return '超差';
  }
  if (state === 'complete') {
    return '已完成';
  }
  if (state === 'editing') {
    return '录入中';
  }
  return '待开始';
});

function getInputModel(sample: SampleKey): Record<string, string> {
  return getEditableInputs(stepId.value, sample);
}

function formatNumber(value: number | null): string {
  return value === null ? '--' : value.toFixed(2);
}

function formatPercent(value: number | null): string {
  return value === null ? '--' : `${value.toFixed(2)}%`;
}

function goPrev(): void {
  const currentIndex = editableOrder.indexOf(stepId.value);
  if (currentIndex <= 0) {
    router.push('/');
    return;
  }
  router.push(`/coal/${editableOrder[currentIndex - 1]}`);
}

function goNext(): void {
  const currentIndex = editableOrder.indexOf(stepId.value);
  if (currentIndex < editableOrder.length - 1) {
    router.push(`/coal/${editableOrder[currentIndex + 1]}`);
    return;
  }
  router.push('/coal/summary');
}

onMounted(() => {
  initCoalWorkflow();
});
</script>

<style scoped>
.coal-step-page {
  gap: 1rem;
}

.progress-strip {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.35rem;
}

.progress-strip li {
  border: 1px solid #cdd9e7;
  border-radius: 0.45rem;
  padding: 0.3rem 0.25rem;
  text-align: center;
}

.progress-strip li span {
  font-size: 0.66rem;
}

.progress-strip li.active {
  background: #dff0ff;
  border-color: #79aee6;
}

.progress-strip li.passed {
  background: #d8f5e2;
  border-color: #85caa0;
}

.progress-strip li.warn {
  background: #ffe2e2;
  border-color: #e7a0a0;
}

.step-card {
  padding: 0.8rem;
}

.step-card__head h3 {
  margin: 0;
}

.step-card__head p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
  font-size: 0.78rem;
}

.repeatability {
  margin-top: 0.7rem;
}

.repeatability h4 {
  margin: 0;
  font-size: 0.88rem;
}

.repeatability p {
  margin: 0.42rem 0 0;
  font-size: 0.81rem;
  color: var(--muted-text);
}

.repeatability__detail {
  font-weight: 600;
}

.repeatability__detail--pass {
  color: #0e6b3e;
}

.repeatability__detail--fail {
  color: #9a1f1f;
}
</style>
