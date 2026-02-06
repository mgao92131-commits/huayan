export type SampleKey = 'a' | 'b';
export type EditableAnalyteId = 'mt' | 'mad' | 'aad' | 'vad';
export type AnalyteId = EditableAnalyteId | 'fcad';

export interface Pair<T> {
  a: T;
  b: T;
}

export interface MtInput {
  m: string;
  mLoss: string;
}

export interface MadInput {
  outerBefore: string;
  outerAfter: string;
  innerBefore: string;
  innerAfter: string;
}

export interface AadInput {
  m: string;
  residue: string;
}

export interface VadInput {
  m: string;
  mLoss: string;
}

export interface CoalFormState {
  mt: Pair<MtInput>;
  mad: Pair<MadInput>;
  aad: Pair<AadInput>;
  vad: Pair<VadInput>;
}

export type RepeatabilityState = 'pass' | 'fail' | 'pending';

export interface RepeatabilitySummary {
  state: RepeatabilityState;
  diff: number | null;
  limit: number | null;
  basis: number | null;
}

export interface LastRecordItem {
  analyteId: AnalyteId;
  averagePct: number | null;
  repeatabilityState: RepeatabilityState;
}

export interface LastRecord {
  timestamp: string;
  sections: LastRecordItem[];
}

export interface SessionDraft {
  updatedAt: string;
  activeAnalyteId: AnalyteId;
  form: CoalFormState;
}
