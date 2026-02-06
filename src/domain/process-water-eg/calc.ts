import { PROCESS_WATER_EG_FACTOR } from './config';
import type { ProcessWaterEgCalcResult, ProcessWaterEgInput } from './types';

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

function invalid(error: string): ProcessWaterEgCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): ProcessWaterEgCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null
  };
}

export function calculateProcessWaterEgValue(input: ProcessWaterEgInput): ProcessWaterEgCalcResult {
  const v0 = toNumber(input.v0);
  const v = toNumber(input.v);
  const c = toNumber(input.c);
  const m = toNumber(input.m);

  if (v0 === null || v === null || c === null || m === null) {
    return invalid('请完整输入 V0、V、C、m');
  }
  if (v0 < 0 || v < 0) {
    return invalid('V0 和 V 不能为负数');
  }
  if (c <= 0) {
    return invalid('Na2S2O3 浓度 C 必须大于 0');
  }
  if (m <= 0) {
    return invalid('样重 m 必须大于 0');
  }

  // Business decision: keep negative results when V > V0 to expose abnormal data.
  const egPercent = ((v0 - v) * c * PROCESS_WATER_EG_FACTOR) / m;
  return success(egPercent);
}

export function calculateProcessWaterEgAverage(
  a: ProcessWaterEgCalcResult,
  b: ProcessWaterEgCalcResult
): ProcessWaterEgCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function calculateProcessWaterEgDiff(a: ProcessWaterEgCalcResult, b: ProcessWaterEgCalcResult): ProcessWaterEgCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算差值');
  }
  return success(Math.abs(a.valueRaw - b.valueRaw));
}

export function formatProcessWaterEgResult(result: ProcessWaterEgCalcResult): string {
  return result.valueDisplay ?? '--';
}
