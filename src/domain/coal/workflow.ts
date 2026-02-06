import { computed, reactive, ref, watch } from 'vue';

import { ANALYTE_CONFIG, ANALYTE_ORDER, isEditableAnalyteId, SAMPLE_KEYS } from './config';
import {
  calculateAad,
  calculateFcad,
  calculateMad,
  calculateMt,
  calculateVad,
  evaluateRepeatability,
  type CalcResult
} from './calc';
import { clearSessionDraft, loadLastRecord, loadSessionDraft, saveLastRecord, saveSessionDraft } from './storage';
import type {
  AnalyteId,
  CoalFormState,
  EditableAnalyteId,
  LastRecord,
  RepeatabilitySummary,
  SampleKey,
  SessionDraft
} from './types';

export type UiState = 'idle' | 'editing' | 'complete' | 'warning' | 'failed';
type ResultMap = Record<AnalyteId, CalcResult>;

export interface SectionSummary {
  id: AnalyteId;
  averagePct: number | null;
  repeatability: RepeatabilitySummary;
  ready: boolean;
  uiState: UiState;
  sampleResults: Record<SampleKey, CalcResult>;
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
const recentRecord = ref<LastRecord | null>(null);
const initialized = ref(false);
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
  if (!initialized.value || hydrating.value) {
    return;
  }
  if (!hasAnyInputInForm()) {
    clearSessionDraft();
    return;
  }
  const payload: SessionDraft = {
    updatedAt: new Date().toISOString(),
    activeAnalyteId: 'mt',
    form: cloneForm()
  };
  saveSessionDraft(payload);
}

watch(form, persistDraft, { deep: true });

const sections = computed<Record<AnalyteId, SectionSummary>>(() => {
  const result = {} as Record<AnalyteId, SectionSummary>;
  for (const analyteId of ANALYTE_ORDER) {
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
    } else if (isEditableAnalyteId(analyteId) && hasInputForEditable(analyteId)) {
      uiState = 'editing';
    }

    result[analyteId] = {
      id: analyteId,
      averagePct,
      repeatability,
      ready: bothReady,
      uiState,
      sampleResults: { a: sampleA, b: sampleB }
    };
  }
  return result;
});

export function initCoalWorkflow(): void {
  if (initialized.value) {
    return;
  }
  const savedDraft = loadSessionDraft();
  if (savedDraft) {
    restoreForm(savedDraft.form);
  }
  recentRecord.value = loadLastRecord();
  initialized.value = true;
  hydrating.value = false;
}

export function useCoalWorkflow() {
  return {
    form,
    sampleResults,
    sections,
    recentRecord
  };
}

export function getEditableInputs(analyteId: EditableAnalyteId, sample: SampleKey): Record<string, string> {
  return form[analyteId][sample] as Record<string, string>;
}

export function getAnalyteConfig(analyteId: AnalyteId) {
  return ANALYTE_CONFIG[analyteId];
}

export function saveLatestRecord(): LastRecord {
  const sectionMap = sections.value;
  const record: LastRecord = {
    timestamp: new Date().toISOString(),
    sections: ANALYTE_ORDER.map((analyteId) => ({
      analyteId,
      averagePct: sectionMap[analyteId].averagePct,
      repeatabilityState: sectionMap[analyteId].repeatability.state
    }))
  };
  saveLastRecord(record);
  recentRecord.value = record;
  clearSessionDraft();
  return record;
}
