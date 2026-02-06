import type {
  AadInput,
  AnalyteId,
  MadInput,
  MtInput,
  RepeatabilitySummary,
  VadInput
} from './types';

export interface CalcResult {
  valuePct: number | null;
  valueDecimal: number | null;
  error: string | null;
  warnings: string[];
  meta: Record<string, number | null>;
}

function toNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function invalid(message: string): CalcResult {
  return {
    valuePct: null,
    valueDecimal: null,
    error: message,
    warnings: [],
    meta: {}
  };
}

function success(valuePct: number, meta: Record<string, number | null> = {}, warnings: string[] = []): CalcResult {
  return {
    valuePct,
    valueDecimal: valuePct / 100,
    error: null,
    warnings,
    meta
  };
}

function rangeWarnings(result: number): string[] {
  if (result < 0 || result > 100) {
    return ['结果超出0-100%常规范围，请复核原始数据。'];
  }
  return [];
}

export function calculateMt(input: MtInput): CalcResult {
  const m = toNumber(input.m);
  const mLoss = toNumber(input.mLoss);
  if (m === null || mLoss === null) {
    return invalid('请完整输入 m 与 m1。');
  }
  if (m <= 0) {
    return invalid('煤样质量 m 必须大于 0。');
  }
  if (mLoss < 0) {
    return invalid('减少质量 m1 不能为负数。');
  }
  const result = (mLoss / m) * 100;
  return success(result, {}, rangeWarnings(result));
}

export function calculateMad(input: MadInput): CalcResult {
  const outerBefore = toNumber(input.outerBefore);
  const outerAfter = toNumber(input.outerAfter);
  const innerBefore = toNumber(input.innerBefore);
  const innerAfter = toNumber(input.innerAfter);

  if (outerBefore === null || outerAfter === null || innerBefore === null || innerAfter === null) {
    return invalid('请完整输入外水/内水各项质量。');
  }
  if (outerBefore <= 0 || innerBefore <= 0) {
    return invalid('干燥前质量必须大于 0。');
  }
  if (outerAfter < 0 || innerAfter < 0) {
    return invalid('干燥后质量不能为负数。');
  }

  const mf = ((outerBefore - outerAfter) / outerBefore) * 100;
  const mad = ((innerBefore - innerAfter) / innerBefore) * 100;
  return success(mad, { mfPct: mf }, [...rangeWarnings(mf), ...rangeWarnings(mad)]);
}

export function calculateAad(input: AadInput): CalcResult {
  const m = toNumber(input.m);
  const residue = toNumber(input.residue);
  if (m === null || residue === null) {
    return invalid('请完整输入 m 与 m1。');
  }
  if (m <= 0) {
    return invalid('煤样质量 m 必须大于 0。');
  }
  if (residue < 0) {
    return invalid('残留物质量 m1 不能为负数。');
  }
  const aad = (residue / m) * 100;
  return success(aad, {}, rangeWarnings(aad));
}

export function calculateVad(input: VadInput, madDecimal: number | null): CalcResult {
  const m = toNumber(input.m);
  const mLoss = toNumber(input.mLoss);
  if (m === null || mLoss === null) {
    return invalid('请完整输入 m 与 m1。');
  }
  if (madDecimal === null) {
    return invalid('请先完成 Mad 计算。');
  }
  if (m <= 0) {
    return invalid('煤样质量 m 必须大于 0。');
  }
  if (mLoss < 0) {
    return invalid('减少质量 m1 不能为负数。');
  }
  const vad = ((mLoss / m) - madDecimal) * 100;
  return success(vad, {}, rangeWarnings(vad));
}

export function calculateFcad(
  madPct: number | null,
  aadPct: number | null,
  vadPct: number | null
): CalcResult {
  if (madPct === null || aadPct === null || vadPct === null) {
    return invalid('请先完成 Mad/Aad/Vad 计算。');
  }
  const fcad = 100 - madPct - aadPct - vadPct;
  return success(fcad, {}, rangeWarnings(fcad));
}

function getRepeatabilityLimit(analyteId: AnalyteId, basis: number): number | null {
  switch (analyteId) {
    case 'mt':
      return basis < 10 ? 0.4 : 0.5;
    case 'mad':
      if (basis < 5) {
        return 0.2;
      }
      return basis <= 10 ? 0.3 : 0.4;
    case 'aad':
      if (basis <= 15) {
        return 0.2;
      }
      return basis <= 30 ? 0.3 : 0.5;
    case 'vad':
      if (basis <= 20) {
        return 0.3;
      }
      return basis <= 40 ? 0.5 : 0.8;
    case 'fcad':
      return null;
    default:
      return null;
  }
}

export function evaluateRepeatability(
  analyteId: AnalyteId,
  valueA: number | null,
  valueB: number | null
): RepeatabilitySummary {
  if (valueA === null || valueB === null) {
    return { state: 'pending', diff: null, limit: null, basis: null };
  }
  const diff = Math.abs(valueA - valueB);
  const basis = (valueA + valueB) / 2;
  const limit = getRepeatabilityLimit(analyteId, basis);
  if (limit === null) {
    return { state: 'pending', diff, limit: null, basis };
  }
  return {
    state: diff <= limit ? 'pass' : 'fail',
    diff,
    limit,
    basis
  };
}
