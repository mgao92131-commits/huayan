import { PTA_FACTOR } from './config';
import type { PtaCalcResult, PtaInput } from './types';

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

function invalid(error: string): PtaCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error,
    warning: null
  };
}

function success(raw: number, warning: string | null = null): PtaCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(4),
    error: null,
    warning
  };
}

export function calculatePtaValue(input: PtaInput): PtaCalcResult {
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
    return invalid('HC 浓度 C 必须大于 0');
  }
  if (m <= 0) {
    return invalid('样重 m 必须大于 0');
  }

  const ptaPercent = ((v0 - v) * c * PTA_FACTOR) / m;
  const warning = v > v0 ? '检测到 V 大于 V0，结果为负，请复核实验数据' : null;
  return success(ptaPercent, warning);
}

export function calculatePtaAverage(a: PtaCalcResult, b: PtaCalcResult): PtaCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }
  return success((a.valueRaw + b.valueRaw) / 2);
}

export function formatPtaResult(result: PtaCalcResult): string {
  return result.valueDisplay ?? '--';
}
