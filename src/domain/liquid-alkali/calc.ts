import { LIQUID_ALKALI_FACTOR } from './config';
import type { LiquidAlkaliCalcResult, LiquidAlkaliInput } from './types';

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

function invalid(error: string): LiquidAlkaliCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): LiquidAlkaliCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null
  };
}

export function calculateLiquidAlkaliValue(input: LiquidAlkaliInput): LiquidAlkaliCalcResult {
  const v = toNumber(input.v);
  const c = toNumber(input.c);
  const m = toNumber(input.m);

  if (v === null || c === null || m === null) {
    return invalid('请完整输入 V、C、m');
  }

  if (v < 0) {
    return invalid('消耗体积 V 不能为负数');
  }

  if (c <= 0) {
    return invalid('HCl 浓度 C 必须大于 0');
  }

  if (m <= 0) {
    return invalid('样品质量 m 必须大于 0');
  }

  const liquidAlkaliPercent = (c * v * LIQUID_ALKALI_FACTOR) / m;
  return success(liquidAlkaliPercent);
}

export function calculateLiquidAlkaliAverage(
  a: LiquidAlkaliCalcResult,
  b: LiquidAlkaliCalcResult
): LiquidAlkaliCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function calculateLiquidAlkaliDiff(
  a: LiquidAlkaliCalcResult,
  b: LiquidAlkaliCalcResult
): LiquidAlkaliCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算差值');
  }
  return success(Math.abs(a.valueRaw - b.valueRaw));
}

export function formatLiquidAlkaliResult(result: LiquidAlkaliCalcResult): string {
  return result.valueDisplay ?? '--';
}
