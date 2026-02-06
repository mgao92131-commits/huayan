export type ProcessWaterEgSampleKey = 'a' | 'b';

export interface ProcessWaterEgInput {
  v0: string;
  v: string;
  c: string;
  m: string;
}

export interface ProcessWaterEgFormState {
  a: ProcessWaterEgInput;
  b: ProcessWaterEgInput;
}

export interface ProcessWaterEgCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
