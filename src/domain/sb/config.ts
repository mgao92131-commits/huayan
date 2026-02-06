import type { SbInput } from './types';

export interface SbFieldConfig {
  key: keyof SbInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const SB_FORMULA = 'Sb% = (C × V × 0.06088 / m) × 100%';
export const SB_UNIT = '%';
export const SB_TITLE = '乙二醇锑中锑含量';

export const SB_FIELDS: SbFieldConfig[] = [
  { key: 'v', label: '滴定消耗 KMnO4 体积 V', unit: 'mL', placeholder: '例如 10.00' },
  { key: 'c', label: 'KMnO4 浓度 C', unit: 'mol/L', placeholder: '例如 0.0200' },
  { key: 'm', label: '试样重 m', unit: 'g', placeholder: '例如 0.5000' }
];

export const SB_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const SB_CONCENTRATION_STORAGE_KEY = 'huayan.sb.lastC';

export const EMPTY_SB_INPUT: SbInput = {
  v: '',
  c: '',
  m: ''
};
