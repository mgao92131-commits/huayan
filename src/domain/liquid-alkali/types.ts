export type LiquidAlkaliSampleKey = 'a' | 'b';

export interface LiquidAlkaliInput {
  v: string;
  c: string;
  m: string;
}

export interface LiquidAlkaliFormState {
  a: LiquidAlkaliInput;
  b: LiquidAlkaliInput;
}

export interface LiquidAlkaliCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
