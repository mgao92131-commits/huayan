<template>
  <section class="coal-page">
    <header class="coal-page__header">
      <div>
        <h2>煤化验核心计算</h2>
        <p>单页分段流程，按依赖顺序完成 A/B 平行样计算。</p>
      </div>
      <RouterLink class="back-link" to="/">返回首页</RouterLink>
    </header>

    <article v-if="recentRecord" class="recent-record">
      <header>
        <h3>最近一次完成记录</h3>
        <time>{{ formatTime(recentRecord.timestamp) }}</time>
      </header>
      <div class="recent-record__chips">
        <span v-for="item in recentRecord.sections" :key="item.analyteId">
          {{ ANALYTE_NAMES[item.analyteId] }}: {{ formatPercent(item.averagePct) }}
        </span>
      </div>
    </article>

    <article v-for="section in sections" :key="section.id" class="section-card" :class="`section-card--${section.uiState}`">
      <button class="section-card__head" type="button" @click="openSection(section.id)">
        <div>
          <p class="section-card__order">{{ section.config.index }}/5</p>
          <h3>{{ section.config.name }}</h3>
          <p class="section-card__formula">{{ section.config.formula }}</p>
        </div>
        <div class="section-card__summary">
          <strong>{{ formatPercent(section.averagePct) }}</strong>
          <span class="status-badge" :class="`status-badge--${section.uiState}`">
            {{ stateLabel(section.uiState) }}
          </span>
        </div>
      </button>

      <div v-if="activeAnalyteId === section.id" class="section-card__body">
        <div v-if="section.config.inputFields.length" class="sample-grid">
          <article v-for="sample in SAMPLE_KEYS" :key="sample" class="sample-panel">
            <header>
              <h4>{{ SAMPLE_LABELS[sample] }}</h4>
              <p>结果 {{ formatPercent(section.sampleResults[sample].valuePct) }}</p>
            </header>

            <label v-for="field in section.config.inputFields" :key="field.key" class="field-row">
              <span>{{ field.label }}</span>
              <div class="field-row__input">
                <input
                  v-model="getEditableInputs(section.id, sample)[field.key]"
                  inputmode="decimal"
                  :placeholder="field.placeholder"
                />
                <em>{{ field.unit }}</em>
              </div>
            </label>

            <p v-if="section.id === 'mad'" class="sample-panel__extra">
              外水 Mf：{{ formatPercent(section.sampleResults[sample].meta.mfPct ?? null) }}
            </p>
            <p v-if="section.sampleResults[sample].error" class="message message--error">
              {{ section.sampleResults[sample].error }}
            </p>
            <p v-for="warning in section.sampleResults[sample].warnings" :key="warning" class="message message--warn">
              {{ warning }}
            </p>
          </article>
        </div>

        <div v-else class="fcad-panel">
          <p>FCad 自动带入 Mad/Aad/Vad 结果，无需新增录入。</p>
          <p v-for="sample in SAMPLE_KEYS" :key="sample" class="fcad-panel__line">
            {{ SAMPLE_LABELS[sample] }}：{{ formatFcadExpression(sample) }}
          </p>
        </div>

        <section class="repeatability">
          <h4>重复性判定</h4>
          <p v-if="section.repeatability.limit === null">
            {{ section.id === 'fcad' ? 'FCad 一期未设置重复性阈值。' : '完成 A/B 输入后自动判定。' }}
          </p>
          <p
            v-else
            class="repeatability__detail"
            :class="section.repeatability.state === 'pass' ? 'repeatability__detail--pass' : 'repeatability__detail--fail'"
          >
            差值 {{ formatNumber(section.repeatability.diff) }}% / 允许 {{ formatNumber(section.repeatability.limit) }}% ·
            {{ section.repeatability.state === 'pass' ? '判定通过' : '超差，建议复测' }}
          </p>
        </section>
      </div>
    </article>
  </section>

  <footer class="result-bar">
    <div>
      <p class="result-bar__title">{{ currentSection.config.name }} 平均值</p>
      <p class="result-bar__value">{{ formatPercent(currentSection.averagePct) }}</p>
      <p class="result-bar__state">{{ stateLabel(currentSection.uiState) }}</p>
    </div>
    <button type="button" :disabled="!currentSection.ready" @click="handlePrimaryAction">
      {{ isLastSection ? '完成并保存最近记录' : '下一步' }}
    </button>
  </footer>
  <p v-if="saveNotice" class="save-notice">{{ saveNotice }}</p>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

import {
  ANALYTE_CONFIG,
  ANALYTE_NAMES,
  ANALYTE_ORDER,
  SAMPLE_KEYS,
  SAMPLE_LABELS,
  isEditableAnalyteId
} from '../domain/coal/config';
import {
  calculateAad,
  calculateFcad,
  calculateMad,
  calculateMt,
  calculateVad,
  evaluateRepeatability,
  type CalcResult
} from '../domain/coal/calc';
import { clearSessionDraft, loadLastRecord, loadSessionDraft, saveLastRecord, saveSessionDraft } from '../domain/coal/storage';
import type {
  AnalyteId,
  CoalFormState,
  EditableAnalyteId,
  LastRecord,
  RepeatabilitySummary,
  SampleKey,
  SessionDraft
} from '../domain/coal/types';

type UiState = 'idle' | 'editing' | 'complete' | 'warning' | 'failed';
type ResultMap = Record<AnalyteId, CalcResult>;

interface SectionVm {
  id: AnalyteId;
  config: (typeof ANALYTE_CONFIG)[AnalyteId];
  sampleResults: Record<SampleKey, CalcResult>;
  averagePct: number | null;
  repeatability: RepeatabilitySummary;
  ready: boolean;
  uiState: UiState;
}

function createEmptyForm(): CoalFormState {
  return {
    mt: {
      a: { m: '', mLoss: '' },
      b: { m: '', mLoss: '' }
    },
    mad: {
      a: { outerBefore: '', outerAfter: '', innerBefore: '', innerAfter: '' },
      b: { outerBefore: '', outerAfter: '', innerBefore: '', innerAfter: '' }
    },
    aad: {
      a: { m: '', residue: '' },
      b: { m: '', residue: '' }
    },
    vad: {
      a: { m: '', mLoss: '' },
      b: { m: '', mLoss: '' }
    }
  };
}

const form = reactive<CoalFormState>(createEmptyForm());
const activeAnalyteId = ref<AnalyteId>('mt');
const saveNotice = ref('');
const recentRecord = ref<LastRecord | null>(null);
const hydrating = ref(true);

function buildSampleResults(sample: SampleKey): ResultMap {
  const mt = calculateMt(form.mt[sample]);
  const mad = calculateMad(form.mad[sample]);
  const aad = calculateAad(form.aad[sample]);
  const vad = calculateVad(form.vad[sample], mad.valueDecimal);
  const fcad = calculateFcad(mad.valuePct, aad.valuePct, vad.valuePct);
  return { mt, mad, aad, vad, fcad };
}

const sampleResults = computed<Record<SampleKey, ResultMap>>(() => ({
  a: buildSampleResults('a'),
  b: buildSampleResults('b')
}));

function hasInputForEditable(analyteId: EditableAnalyteId): boolean {
  return SAMPLE_KEYS.some((sample) =>
    Object.values(form[analyteId][sample]).some((value) => value.trim().length > 0)
  );
}

function hasInputForSection(analyteId: AnalyteId): boolean {
  if (!isEditableAnalyteId(analyteId)) {
    return false;
  }
  return hasInputForEditable(analyteId);
}

const sections = computed<SectionVm[]>(() =>
  ANALYTE_ORDER.map((analyteId) => {
    const sampleA = sampleResults.value.a[analyteId];
    const sampleB = sampleResults.value.b[analyteId];
    const bothReady = sampleA.valuePct !== null && sampleB.valuePct !== null && !sampleA.error && !sampleB.error;
    const averagePct = bothReady ? (sampleA.valuePct! + sampleB.valuePct!) / 2 : null;
    const repeatability = evaluateRepeatability(analyteId, sampleA.valuePct, sampleB.valuePct);
    const hasError = Boolean(sampleA.error || sampleB.error);

    let uiState: UiState = 'idle';
    if (hasError) {
      uiState = 'failed';
    } else if (bothReady && repeatability.state === 'fail') {
      uiState = 'warning';
    } else if (bothReady) {
      uiState = 'complete';
    } else if (hasInputForSection(analyteId)) {
      uiState = 'editing';
    }

    return {
      id: analyteId,
      config: ANALYTE_CONFIG[analyteId],
      sampleResults: { a: sampleA, b: sampleB },
      averagePct,
      repeatability,
      ready: bothReady,
      uiState
    };
  })
);

const sectionMap = computed<Record<AnalyteId, SectionVm>>(() => {
  const map = {} as Record<AnalyteId, SectionVm>;
  for (const section of sections.value) {
    map[section.id] = section;
  }
  return map;
});

const currentSection = computed(() => sectionMap.value[activeAnalyteId.value]);
const isLastSection = computed(() => activeAnalyteId.value === ANALYTE_ORDER[ANALYTE_ORDER.length - 1]);

function getEditableInputs(analyteId: AnalyteId, sample: SampleKey): Record<string, string> {
  if (!isEditableAnalyteId(analyteId)) {
    return {};
  }
  return form[analyteId][sample] as Record<string, string>;
}

function openSection(analyteId: AnalyteId): void {
  activeAnalyteId.value = analyteId;
}

function goToNextSection(): void {
  const currentIndex = ANALYTE_ORDER.indexOf(activeAnalyteId.value);
  if (currentIndex < 0 || currentIndex === ANALYTE_ORDER.length - 1) {
    return;
  }
  activeAnalyteId.value = ANALYTE_ORDER[currentIndex + 1];
}

function formatNumber(value: number | null): string {
  return value === null ? '--' : value.toFixed(2);
}

function formatPercent(value: number | null): string {
  return value === null ? '--' : `${value.toFixed(2)}%`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', { hour12: false });
}

function formatFcadExpression(sample: SampleKey): string {
  const result = sampleResults.value[sample];
  return `100 - ${formatNumber(result.mad.valuePct)} - ${formatNumber(result.aad.valuePct)} - ${formatNumber(result.vad.valuePct)} = ${formatPercent(
    result.fcad.valuePct
  )}`;
}

function stateLabel(state: UiState): string {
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
}

function hasAnyInputInForm(): boolean {
  const editable: EditableAnalyteId[] = ['mt', 'mad', 'aad', 'vad'];
  return editable.some((analyte) => hasInputForEditable(analyte));
}

function restoreForm(saved: CoalFormState): void {
  const editable: EditableAnalyteId[] = ['mt', 'mad', 'aad', 'vad'];
  for (const analyte of editable) {
    for (const sample of SAMPLE_KEYS) {
      Object.assign(form[analyte][sample], saved[analyte][sample]);
    }
  }
}

function cloneForm(): CoalFormState {
  return JSON.parse(JSON.stringify(form)) as CoalFormState;
}

function persistDraft(): void {
  if (hydrating.value) {
    return;
  }
  if (!hasAnyInputInForm()) {
    clearSessionDraft();
    return;
  }
  const payload: SessionDraft = {
    updatedAt: new Date().toISOString(),
    activeAnalyteId: activeAnalyteId.value,
    form: cloneForm()
  };
  saveSessionDraft(payload);
}

function saveLatestRecord(): void {
  const record: LastRecord = {
    timestamp: new Date().toISOString(),
    sections: sections.value.map((section) => ({
      analyteId: section.id,
      averagePct: section.averagePct,
      repeatabilityState: section.repeatability.state
    }))
  };
  saveLastRecord(record);
  recentRecord.value = record;
  clearSessionDraft();
  saveNotice.value = '最近记录已保存。';
  window.setTimeout(() => {
    saveNotice.value = '';
  }, 2200);
}

function handlePrimaryAction(): void {
  if (!currentSection.value.ready) {
    return;
  }
  if (isLastSection.value) {
    saveLatestRecord();
    return;
  }
  goToNextSection();
}

onMounted(() => {
  const savedDraft = loadSessionDraft();
  if (savedDraft) {
    restoreForm(savedDraft.form);
    if (ANALYTE_ORDER.includes(savedDraft.activeAnalyteId)) {
      activeAnalyteId.value = savedDraft.activeAnalyteId;
    }
  }
  recentRecord.value = loadLastRecord();
  hydrating.value = false;
});

watch(form, persistDraft, { deep: true });
watch(activeAnalyteId, persistDraft);
</script>

<style scoped>
.coal-page {
  display: grid;
  gap: 1rem;
  padding-bottom: 6.6rem;
}

.coal-page__header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.coal-page__header h2 {
  margin: 0;
}

.coal-page__header p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
}

.back-link {
  align-self: start;
  color: #184f8e;
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 600;
}

.recent-record {
  border: 1px solid #c7ddfb;
  border-radius: 0.85rem;
  padding: 0.75rem;
  background: linear-gradient(160deg, #f1f7ff 0%, #ffffff 100%);
}

.recent-record header {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: baseline;
}

.recent-record h3 {
  margin: 0;
  font-size: 0.95rem;
}

.recent-record time {
  color: var(--muted-text);
  font-size: 0.75rem;
}

.recent-record__chips {
  margin-top: 0.6rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.recent-record__chips span {
  font-size: 0.74rem;
  border: 1px solid #bfd6f6;
  border-radius: 0.4rem;
  padding: 0.2rem 0.45rem;
  background: rgba(255, 255, 255, 0.92);
}

.section-card {
  border: 1px solid var(--line-color);
  border-radius: 0.9rem;
  overflow: hidden;
  background: #ffffff;
  animation: riseIn 0.3s ease both;
}

.section-card__head {
  width: 100%;
  border: 0;
  background: #ffffff;
  text-align: left;
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.8rem;
}

.section-card__order {
  margin: 0;
  color: #3a6cae;
  font-size: 0.72rem;
}

.section-card__head h3 {
  margin: 0.2rem 0;
  font-size: 1rem;
}

.section-card__formula {
  margin: 0;
  font-size: 0.78rem;
  color: var(--muted-text);
}

.section-card__summary {
  text-align: right;
  min-width: 6.5rem;
  display: grid;
  align-content: center;
  gap: 0.25rem;
}

.section-card__summary strong {
  font-size: 1.05rem;
  color: #0f375f;
}

.status-badge {
  justify-self: end;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.16rem 0.5rem;
}

.status-badge--idle {
  color: #46515e;
  background: #edf1f6;
}

.status-badge--editing {
  color: #896100;
  background: #fff1c9;
}

.status-badge--complete {
  color: #0e6935;
  background: #d8f5e2;
}

.status-badge--warning {
  color: #8f1d1d;
  background: #ffd6d6;
}

.status-badge--failed {
  color: #8f1d1d;
  background: #ffd6d6;
}

.section-card__body {
  padding: 0.75rem;
  border-top: 1px dashed #d7dee8;
  display: grid;
  gap: 0.8rem;
}

.sample-grid {
  display: grid;
  gap: 0.65rem;
}

.sample-panel {
  border: 1px solid #d5e0f0;
  border-radius: 0.75rem;
  padding: 0.65rem;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
}

.sample-panel header {
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  align-items: baseline;
  margin-bottom: 0.5rem;
}

.sample-panel h4 {
  margin: 0;
}

.sample-panel header p {
  margin: 0;
  color: #114a84;
  font-size: 0.8rem;
  font-weight: 600;
}

.field-row {
  display: grid;
  gap: 0.25rem;
  margin-bottom: 0.45rem;
}

.field-row span {
  font-size: 0.8rem;
  color: #2f3b4a;
}

.field-row__input {
  border: 1px solid #bccbe0;
  border-radius: 0.55rem;
  background: #ffffff;
  display: flex;
  align-items: center;
}

.field-row__input input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 0.98rem;
  padding: 0.6rem;
  color: var(--text-color);
}

.field-row__input em {
  font-style: normal;
  color: #506074;
  font-size: 0.78rem;
  padding-right: 0.58rem;
}

.sample-panel__extra {
  margin: 0.3rem 0 0;
  color: #295b95;
  font-size: 0.8rem;
}

.message {
  margin: 0.32rem 0 0;
  font-size: 0.76rem;
}

.message--error {
  color: #9f1f1f;
}

.message--warn {
  color: #8f6208;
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

.fcad-panel {
  border: 1px dashed #c4d1e0;
  border-radius: 0.72rem;
  padding: 0.65rem;
}

.fcad-panel p {
  margin: 0;
  color: #2e3d4c;
  font-size: 0.82rem;
}

.fcad-panel__line + .fcad-panel__line {
  margin-top: 0.38rem;
}

.result-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  border-top: 1px solid #ced8e5;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
  padding: 0.7rem 1rem calc(0.7rem + env(safe-area-inset-bottom));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.result-bar__title {
  margin: 0;
  font-size: 0.77rem;
  color: var(--muted-text);
}

.result-bar__value {
  margin: 0.16rem 0 0;
  color: #0f375f;
  font-weight: 700;
  font-size: 1.2rem;
  line-height: 1;
}

.result-bar__state {
  margin: 0.16rem 0 0;
  color: #2f4f72;
  font-size: 0.78rem;
}

.result-bar button {
  border: 0;
  background: linear-gradient(160deg, #0f5ba8 0%, #2482d9 100%);
  color: #ffffff;
  font-size: 0.91rem;
  font-weight: 700;
  border-radius: 0.7rem;
  min-height: 2.75rem;
  min-width: 9rem;
  padding: 0 0.95rem;
}

.result-bar button:disabled {
  opacity: 0.48;
}

.save-notice {
  position: fixed;
  left: 50%;
  bottom: calc(5rem + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  margin: 0;
  background: #0b5d35;
  color: #ffffff;
  border-radius: 999px;
  padding: 0.36rem 0.85rem;
  font-size: 0.78rem;
}

.section-card:nth-child(3) {
  animation-delay: 0.03s;
}

.section-card:nth-child(4) {
  animation-delay: 0.06s;
}

.section-card:nth-child(5) {
  animation-delay: 0.09s;
}

@media (min-width: 860px) {
  .sample-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
