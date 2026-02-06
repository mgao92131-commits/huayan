export type DegSampleKey = 'a' | 'b';

export interface DegInput {
  ai: string;
  as: string;
  ms: string;
  m: string;
  f: string;
}

export interface DegFormState {
  a: DegInput;
  b: DegInput;
}

export interface DegCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
