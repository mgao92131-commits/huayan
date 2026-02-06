import type { SbCalcResult, SbInput } from './types';

const SB_FACTOR = 0.06088;

function toNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function roundTo(value: number, decimals: number): number {
  return Number(value.toFixed(decimals));
}

function invalid(error: string): SbCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): SbCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null
  };
}

export function calculateSbValue(input: SbInput): SbCalcResult {
  const v = toNumber(input.v);
  const c = toNumber(input.c);
  const m = toNumber(input.m);

  if (v === null || c === null || m === null) {
    return invalid('请输入完整且有效的 V、C、m');
  }
  if (v <= 0) {
    return invalid('滴定体积 V 必须大于 0');
  }
  if (c <= 0) {
    return invalid('KMnO4 浓度 C 必须大于 0');
  }
  if (m <= 0) {
    return invalid('试样重 m 必须大于 0');
  }

  const sbPercent = ((c * v * SB_FACTOR) / m) * 100;
  return success(sbPercent);
}

export function calculateSbAverage(a: SbCalcResult, b: SbCalcResult): SbCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function calculateSbDiff(a: SbCalcResult, b: SbCalcResult): SbCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算差值');
  }
  return success(Math.abs(a.valueRaw - b.valueRaw));
}

export function formatSbResult(result: SbCalcResult): string {
  return result.valueDisplay ?? '--';
}
