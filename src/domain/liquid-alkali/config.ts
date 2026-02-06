import type { LiquidAlkaliInput } from './types';

export interface LiquidAlkaliFieldConfig {
  key: keyof LiquidAlkaliInput;
  label: string;
  unit: string;
  placeholder: string;
}

export const LIQUID_ALKALI_TITLE = '液碱含量';
export const LIQUID_ALKALI_FORMULA = 'NaOH(%) = (C × V × 0.04 / m) × 100';
export const LIQUID_ALKALI_UNIT = '%';
export const LIQUID_ALKALI_FACTOR = 4;

export const LIQUID_ALKALI_FIELDS: LiquidAlkaliFieldConfig[] = [
  { key: 'v', label: '消耗 HCl 体积 V', unit: 'mL', placeholder: '例如 10.00' },
  { key: 'c', label: 'HCl 浓度 C', unit: 'mol/L', placeholder: '例如 1.0000' },
  { key: 'm', label: '样品质量 m', unit: 'g', placeholder: '例如 1.0000' }
];

export const LIQUID_ALKALI_SAMPLE_LABELS = {
  a: 'A 平行样',
  b: 'B 平行样'
} as const;

export const EMPTY_LIQUID_ALKALI_INPUT: LiquidAlkaliInput = {
  v: '',
  c: '',
  m: ''
};

export const LIQUID_ALKALI_FORM_STORAGE_KEY = 'huayan.liquidAlkali.lastForm';
