import type { PtaInput } from './types';

export interface PtaFieldConfig {
  key: keyof PtaInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const PTA_FORMULA = 'PTA% = ((V0 - V) × C × 8.307) / m';
export const PTA_UNIT = '%';
export const PTA_TITLE = '浆料PTA含量';
export const PTA_FACTOR = 8.307;

export const PTA_FIELDS: PtaFieldConfig[] = [
  { key: 'v0', label: '空白消耗 HC 体积 V0', unit: 'mL', placeholder: '例如 10.00' },
  { key: 'v', label: '样品消耗 HC 体积 V', unit: 'mL', placeholder: '例如 9.20' },
  { key: 'c', label: 'HC 浓度 C', unit: 'mol/L', placeholder: '例如 0.1000' },
  { key: 'm', label: '样重 m', unit: 'g', placeholder: '例如 0.5000' }
];

export const PTA_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const EMPTY_PTA_INPUT: PtaInput = {
  v0: '',
  v: '',
  c: '',
  m: ''
};
