export type PtaSampleKey = 'a' | 'b';

export interface PtaInput {
  v0: string;
  v: string;
  c: string;
  m: string;
}

export interface PtaFormState {
  a: PtaInput;
  b: PtaInput;
}

export interface PtaCalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
  warning: string | null;
}
