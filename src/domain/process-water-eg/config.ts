import type { ProcessWaterEgInput } from './types';

export interface ProcessWaterEgFieldConfig {
  key: keyof ProcessWaterEgInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const PROCESS_WATER_EG_FORMULA = 'EG% = (V0 - V) × C × 3.104 / m';
export const PROCESS_WATER_EG_UNIT = '%';
export const PROCESS_WATER_EG_TITLE = '工艺水 EG 含量';
export const PROCESS_WATER_EG_FACTOR = 3.104;

export const PROCESS_WATER_EG_FIELDS: ProcessWaterEgFieldConfig[] = [
  { key: 'v0', label: '空白 Na2S2O3 体积 V0', unit: 'mL', placeholder: '例如 10.00' },
  { key: 'v', label: '样品消耗 Na2S2O3 体积 V', unit: 'mL', placeholder: '例如 9.20' },
  { key: 'c', label: 'Na2S2O3 浓度 C', unit: 'mol/L', placeholder: '例如 0.0200' },
  { key: 'm', label: '样重 m', unit: 'g', placeholder: '例如 0.5000' }
];

export const PROCESS_WATER_EG_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const EMPTY_PROCESS_WATER_EG_INPUT: ProcessWaterEgInput = {
  v0: '',
  v: '',
  c: '',
  m: ''
};

export const PROCESS_WATER_EG_FORM_STORAGE_KEY = 'huayan.processWaterEg.lastForm';
