import type { DegInput } from './types';

export interface DegFieldConfig {
  key: keyof DegInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const DEG_FORMULA = 'DEG% = (Ai × f × ms × 100) / (As × m)';
export const DEG_UNIT = '%';
export const DEG_TITLE = 'DEG 含量';

export const DEG_FIELDS: DegFieldConfig[] = [
  { key: 'ai', label: '样品峰面积 Ai', unit: '-', placeholder: '例如 5000' },
  { key: 'as', label: '内标峰面积 As', unit: '-', placeholder: '例如 4000' },
  { key: 'ms', label: '内标重 ms', unit: 'g', placeholder: '例如 0.1000' },
  { key: 'm', label: '样重 m', unit: 'g', placeholder: '例如 1.0000' },
  { key: 'f', label: '因子 f', unit: '-', placeholder: '例如 1.0200' }
];

export const DEG_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const EMPTY_DEG_INPUT: DegInput = {
  ai: '',
  as: '',
  ms: '',
  m: '',
  f: ''
};

export const DEG_FACTOR_STORAGE_KEY = 'huayan.deg.lastFactor';
