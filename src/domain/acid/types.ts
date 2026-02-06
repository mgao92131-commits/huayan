export type AcidSampleKey = 'a' | 'b';

export interface AcidInput {
  v: string;
  v0: string;
  c: string;
  m: string;
}

export interface AcidFormState {
  a: AcidInput;
  b: AcidInput;
}

export interface AcidCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
