<template>
  <section class="summary-page ui-page ui-page--fixed-bar">
    <header class="ui-header">
      <div>
        <h2>煤化验综合结果</h2>
        <p>卡片 5/5 · 汇总 MT/MAD/AAD/VAD/FCAD</p>
      </div>
      <RouterLink class="ui-back-link" to="/coal/vad">返回VAD</RouterLink>
    </header>

    <article class="summary-card ui-panel">
      <header class="summary-card__head">
        <h3>结果总览</h3>
        <p>平均值保留 2 位小数，超差项会标记为红色。</p>
      </header>

      <div class="summary-list">
        <article v-for="item in summaryItems" :key="item.id" class="summary-item">
          <div>
            <h4>{{ item.name }}</h4>
            <p>{{ item.formula }}</p>
          </div>
          <div class="summary-item__value">
            <strong>{{ formatPercent(item.averagePct) }}</strong>
            <span :class="`ui-status-pill ui-status-pill--${item.uiState}`">{{ stateLabel(item.uiState) }}</span>
          </div>
        </article>
      </div>

      <section class="fcad-detail">
        <h4>FCad 计算明细</h4>
        <p>{{ formatFcadLine('a') }}</p>
        <p>{{ formatFcadLine('b') }}</p>
      </section>
    </article>

    <article v-if="recentRecord" class="recent-record ui-panel ui-panel--soft">
      <h3>最近一次完成记录</h3>
      <p>{{ formatTime(recentRecord.timestamp) }}</p>
    </article>
  </section>

  <footer class="ui-bottom-bar ui-bottom-bar--fixed">
    <div>
      <p class="ui-bottom-bar__title">综合状态</p>
      <p class="ui-bottom-bar__value">{{ canSave ? '可保存' : '请先完成前四项' }}</p>
      <p class="ui-bottom-bar__meta">保存后将覆盖“最近1条记录”</p>
    </div>
    <div class="ui-bottom-bar__actions">
      <button type="button" class="ui-btn ui-btn--secondary" @click="router.push('/coal/mt')">回到MT</button>
      <button type="button" class="ui-btn ui-btn--primary" :disabled="!canSave" @click="handleSave">保存综合结果</button>
    </div>
  </footer>
  <p v-if="saveNotice" class="ui-toast">{{ saveNotice }}</p>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';

import { ANALYTE_NAMES } from '../domain/coal/config';
import { getAnalyteConfig, initCoalWorkflow, saveLatestRecord, useCoalWorkflow } from '../domain/coal/workflow';
import type { AnalyteId, SampleKey } from '../domain/coal/types';

const router = useRouter();
const saveNotice = ref('');

const { recentRecord, sampleResults, sections } = useCoalWorkflow();

const analyteIds: AnalyteId[] = ['mt', 'mad', 'aad', 'vad', 'fcad'];
const summaryItems = computed(() =>
  analyteIds.map((id) => ({
    id,
    name: ANALYTE_NAMES[id],
    formula: getAnalyteConfig(id).formula,
    averagePct: sections.value[id].averagePct,
    uiState: sections.value[id].uiState
  }))
);

const canSave = computed(() => ['mt', 'mad', 'aad', 'vad', 'fcad'].every((id) => sections.value[id as AnalyteId].ready));

function formatPercent(value: number | null): string {
  return value === null ? '--' : `${value.toFixed(2)}%`;
}

function formatNumber(value: number | null): string {
  return value === null ? '--' : value.toFixed(2);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', { hour12: false });
}

function formatFcadLine(sample: SampleKey): string {
  const result = sampleResults.value[sample];
  return `${sample.toUpperCase()}：100 - ${formatNumber(result.mad.valuePct)} - ${formatNumber(result.aad.valuePct)} - ${formatNumber(
    result.vad.valuePct
  )} = ${formatPercent(result.fcad.valuePct)}`;
}

function stateLabel(state: string): string {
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

function handleSave(): void {
  if (!canSave.value) {
    return;
  }
  saveLatestRecord();
  saveNotice.value = '综合结果已保存。';
  window.setTimeout(() => {
    saveNotice.value = '';
  }, 2200);
}

onMounted(() => {
  initCoalWorkflow();
});
</script>

<style scoped>
.summary-page {
  gap: 1rem;
}

.summary-card {
  padding: 0.85rem;
}

.summary-card__head h3 {
  margin: 0;
}

.summary-card__head p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
  font-size: 0.8rem;
}

.summary-list {
  margin-top: 0.8rem;
  display: grid;
  gap: 0.55rem;
}

.summary-item {
  border: 1px solid #d7e2f0;
  border-radius: 0.7rem;
  padding: 0.65rem;
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
  align-items: center;
}

.summary-item h4 {
  margin: 0;
}

.summary-item p {
  margin: 0.28rem 0 0;
  color: var(--muted-text);
  font-size: 0.76rem;
}

.summary-item__value {
  display: grid;
  justify-items: end;
  gap: 0.25rem;
}

.summary-item__value strong {
  font-size: 1.05rem;
  color: #0f375f;
}

.fcad-detail {
  margin-top: 0.75rem;
  border: 1px dashed #c4d1e0;
  border-radius: 0.7rem;
  padding: 0.65rem;
}

.fcad-detail h4 {
  margin: 0;
}

.fcad-detail p {
  margin: 0.35rem 0 0;
  font-size: 0.82rem;
}

.recent-record {
  padding: 0.75rem;
}

.recent-record h3 {
  margin: 0;
  font-size: 0.95rem;
}

.recent-record p {
  margin: 0.35rem 0 0;
  color: var(--muted-text);
  font-size: 0.8rem;
}
</style>
