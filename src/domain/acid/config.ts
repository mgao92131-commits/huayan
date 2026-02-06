import type { AcidInput } from './types';

export interface AcidFieldConfig {
  key: keyof AcidInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const ACID_FORMULA = '酸值 = (V - V0) × C × 56.1 / m';
export const ACID_UNIT = 'mg KOH/g';

export const ACID_FIELDS: AcidFieldConfig[] = [
  { key: 'v', label: '样品滴定消耗体积 V', unit: 'mL', placeholder: '例如 5.20' },
  { key: 'v0', label: '空白滴定消耗体积 V0', unit: 'mL', placeholder: '例如 0.20' },
  { key: 'c', label: 'KOH 浓度 C', unit: 'mol/L', placeholder: '默认 0.1000' },
  { key: 'm', label: '样品质量 m', unit: 'g', placeholder: '例如 1.0000' }
];

export const DEFAULT_ACID_INPUT: AcidInput = {
  v: '',
  v0: '',
  c: '0.1000',
  m: ''
};

export const ACID_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;
