import type { AcidCalcResult, AcidInput } from './types';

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

function invalid(error: string): AcidCalcResult {
  return {
    valueRaw: null,
    valueDisplay: null,
    error
  };
}

function success(raw: number): AcidCalcResult {
  const valueRaw = roundTo(raw, 4);
  return {
    valueRaw,
    valueDisplay: valueRaw.toFixed(2),
    error: null
  };
}

export function calculateAcidValue(input: AcidInput): AcidCalcResult {
  const v = toNumber(input.v);
  const v0 = toNumber(input.v0);
  const c = toNumber(input.c);
  const m = toNumber(input.m);

  if (v === null || v0 === null || c === null || m === null) {
    return invalid('请完整输入 V、V0、C、m');
  }

  if (v < 0 || v0 < 0) {
    return invalid('V 和 V0 不能为负数');
  }

  if (v < v0) {
    return invalid('样品滴定体积 V 不能小于空白体积 V0');
  }

  if (c <= 0) {
    return invalid('KOH 浓度 C 必须大于 0');
  }

  if (m <= 0) {
    return invalid('样品质量 m 必须大于 0');
  }

  const acidValue = ((v - v0) * c * 56.1) / m;
  return success(acidValue);
}

export function calculateAcidAverage(a: AcidCalcResult, b: AcidCalcResult): AcidCalcResult {
  if (a.valueRaw === null || b.valueRaw === null || a.error || b.error) {
    return invalid('A/B 结果未就绪，无法计算平均值');
  }

  return success((a.valueRaw + b.valueRaw) / 2);
}

export function formatAcidResult(result: AcidCalcResult): string {
  return result.valueDisplay ?? '--';
}
