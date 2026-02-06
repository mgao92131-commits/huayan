export type CatalystSampleKey = 'a' | 'b';

export interface Sb2Eg3Input {
  v: string;
  c: string;
  m: string;
}

export interface Sb2Eg3FormState {
  a: Sb2Eg3Input;
  b: Sb2Eg3Input;
}

export interface Sb2Eg3CalcResult {
  valueRaw: number | null;
  valueDisplay: string | null;
  error: string | null;
}
