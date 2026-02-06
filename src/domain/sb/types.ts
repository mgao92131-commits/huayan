export type SbSampleKey = 'a' | 'b';

export interface SbInput {
  v: string;
  c: string;
  m: string;
}

export interface SbFormState {
  a: SbInput;
  b: SbInput;
}

export interface SbCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
