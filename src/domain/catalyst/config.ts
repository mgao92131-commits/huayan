import type { Sb2Eg3Input } from './types';

export interface Sb2Eg3FieldConfig {
  key: keyof Sb2Eg3Input;
  label: string;
  unit: string;
  placeholder: string;
}

export const SB2EG3_FACTOR = 10.585;
export const SB2EG3_FORMULA = 'Sb2(EG)3% = V × C × 10.585 / m';
export const SB2EG3_UNIT = '%';
export const SB2EG3_TITLE = '催化剂 Sb2(EG)3 乙二醇锑含量';

export const SB2EG3_FIELDS: Sb2Eg3FieldConfig[] = [
  { key: 'v', label: '消耗 KBrO3 体积 V', unit: 'mL', placeholder: '例如 10.00' },
  { key: 'c', label: 'KBrO3 浓度 C', unit: 'mol/L', placeholder: '例如 0.0200' },
  { key: 'm', label: '样重 m', unit: 'g', placeholder: '例如 0.5000' }
];

export const SB2EG3_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const EMPTY_SB2EG3_INPUT: Sb2Eg3Input = {
  v: '',
  c: '',
  m: ''
};
