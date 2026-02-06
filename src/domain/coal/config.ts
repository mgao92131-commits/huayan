import type { AnalyteId, EditableAnalyteId, SampleKey } from './types';

export interface InputField {
  key: string;
  label: string;
  unit: string;
  placeholder: string;
}

export interface AnalyteConfig {
  id: AnalyteId;
  index: number;
  name: string;
  formula: string;
  inputFields: InputField[];
}

export const SAMPLE_KEYS: SampleKey[] = ['a', 'b'];
export const SAMPLE_LABELS: Record<SampleKey, string> = {
  a: 'A平行样',
  b: 'B平行样'
};

export const ANALYTE_ORDER: AnalyteId[] = ['mt', 'mad', 'aad', 'vad', 'fcad'];
export const EDITABLE_ANALYTES: EditableAnalyteId[] = ['mt', 'mad', 'aad', 'vad'];

export const ANALYTE_NAMES: Record<AnalyteId, string> = {
  mt: '全水分(Mt)',
  mad: '水分(Mad)',
  aad: '灰分(Aad)',
  vad: '挥发分(Vad)',
  fcad: '固定碳(FCad)'
};

export const ANALYTE_CONFIG: Record<AnalyteId, AnalyteConfig> = {
  mt: {
    id: 'mt',
    index: 1,
    name: ANALYTE_NAMES.mt,
    formula: 'Mt = (m1 / m) × 100%',
    inputFields: [
      { key: 'm', label: '煤样质量 m', unit: 'g', placeholder: '例如 10.000' },
      { key: 'mLoss', label: '干燥后减少质量 m1', unit: 'g', placeholder: '例如 0.840' }
    ]
  },
  mad: {
    id: 'mad',
    index: 2,
    name: ANALYTE_NAMES.mad,
    formula: 'Mf = ((m1 - m2) / m1) × 100%，Mad = ((m3 - m4) / m3) × 100%',
    inputFields: [
      { key: 'outerBefore', label: '外水干燥前 m1', unit: 'g', placeholder: '例如 50.000' },
      { key: 'outerAfter', label: '外水干燥后 m2', unit: 'g', placeholder: '例如 48.600' },
      { key: 'innerBefore', label: '内水干燥前 m3', unit: 'g', placeholder: '例如 1.000' },
      { key: 'innerAfter', label: '内水干燥后 m4', unit: 'g', placeholder: '例如 0.920' }
    ]
  },
  aad: {
    id: 'aad',
    index: 3,
    name: ANALYTE_NAMES.aad,
    formula: 'Aad = (m1 / m) × 100%',
    inputFields: [
      { key: 'm', label: '煤样质量 m', unit: 'g', placeholder: '例如 1.000' },
      { key: 'residue', label: '灼烧后残留物 m1', unit: 'g', placeholder: '例如 0.180' }
    ]
  },
  vad: {
    id: 'vad',
    index: 4,
    name: ANALYTE_NAMES.vad,
    formula: 'Vad = ((m1 / m) - Mad) × 100%',
    inputFields: [
      { key: 'm', label: '煤样质量 m', unit: 'g', placeholder: '例如 1.000' },
      { key: 'mLoss', label: '加热后减少质量 m1', unit: 'g', placeholder: '例如 0.410' }
    ]
  },
  fcad: {
    id: 'fcad',
    index: 5,
    name: ANALYTE_NAMES.fcad,
    formula: 'FCad = 100 - Mad - Aad - Vad',
    inputFields: []
  }
};

export function isEditableAnalyteId(id: AnalyteId): id is EditableAnalyteId {
  return EDITABLE_ANALYTES.includes(id as EditableAnalyteId);
}
