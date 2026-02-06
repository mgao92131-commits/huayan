import type { DegCalcResult, DegInput } from './types';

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

function invalid(error: string): DegCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): DegCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null
  };
}

export function calculateDegValue(input: DegInput): DegCalcResult {
  const ai = toNumber(input.ai);
  const as = toNumber(input.as);
  const ms = toNumber(input.ms);
  const m = toNumber(input.m);
  const f = toNumber(input.f);

  if (ai === null || as === null || ms === null || m === null || f === null) {
    return invalid('请完整输入 Ai、As、ms、m、f');
  }
  if (ai <= 0) {
    return invalid('样品峰面积 Ai 必须大于 0');
  }
  if (as <= 0) {
    return invalid('内标峰面积 As 必须大于 0');
  }
  if (ms <= 0) {
    return invalid('内标重 ms 必须大于 0');
  }
  if (m <= 0) {
    return invalid('样重 m 必须大于 0');
  }
  if (f <= 0) {
    return invalid('因子 f 必须大于 0');
  }

  const degPercent = (ai * f * ms * 100) / (as * m);
  return success(degPercent);
}

export function calculateDegAverage(a: DegCalcResult, b: DegCalcResult): DegCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function calculateDegDiff(a: DegCalcResult, b: DegCalcResult): DegCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算差值');
  }
  return success(Math.abs(a.valueRaw - b.valueRaw));
}

export function formatDegResult(result: DegCalcResult): string {
  return result.valueDisplay ?? '--';
}
