import { SB2EG3_FACTOR } from './config';
import type { Sb2Eg3CalcResult, Sb2Eg3Input } from './types';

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

function invalid(error: string): Sb2Eg3CalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): Sb2Eg3CalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null
  };
}

export function calculateSb2Eg3Value(input: Sb2Eg3Input): Sb2Eg3CalcResult {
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
    return invalid('KBrO3 浓度 C 必须大于 0');
  }
  if (m <= 0) {
    return invalid('样重 m 必须大于 0');
  }

  const sb2eg3Percent = (v * c * SB2EG3_FACTOR) / m;
  return success(sb2eg3Percent);
}

export function calculateSb2Eg3Average(a: Sb2Eg3CalcResult, b: Sb2Eg3CalcResult): Sb2Eg3CalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function formatSb2Eg3Result(result: Sb2Eg3CalcResult): string {
  return result.valueDisplay ?? '--';
}
