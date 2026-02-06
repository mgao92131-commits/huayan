import { describe, expect, it } from 'vitest';

import {
  calculateLiquidAlkaliAverage,
  calculateLiquidAlkaliDiff,
  calculateLiquidAlkaliValue,
  formatLiquidAlkaliResult
} from '../src/domain/liquid-alkali/calc';

describe('liquid alkali formula', () => {
  it('uses NaOH(%) = C * V * 4 / m', () => {
    const result = calculateLiquidAlkaliValue({
      v: '10',
      c: '1',
      m: '1'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(40);
    expect(result.valueDisplay).toBe('40.0000');
  });

  it('keeps 4 decimals in display', () => {
    const result = calculateLiquidAlkaliValue({
      v: '9.87',
      c: '0.9876',
      m: '1.2345'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(31.584);
    expect(result.valueDisplay).toBe('31.5840');
  });

  it('returns zero when V is zero', () => {
    const result = calculateLiquidAlkaliValue({
      v: '0',
      c: '1',
      m: '1'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(0);
    expect(result.valueDisplay).toBe('0.0000');
  });

  it('rejects missing and non-numeric input', () => {
    expect(calculateLiquidAlkaliValue({ v: '', c: '1', m: '1' }).error).toContain('请完整输入');
    expect(calculateLiquidAlkaliValue({ v: 'abc', c: '1', m: '1' }).error).toContain('请完整输入');
  });

  it('rejects invalid ranges for V/C/m', () => {
    expect(calculateLiquidAlkaliValue({ v: '-1', c: '1', m: '1' }).error).toContain('不能为负数');
    expect(calculateLiquidAlkaliValue({ v: '1', c: '0', m: '1' }).error).toContain('必须大于 0');
    expect(calculateLiquidAlkaliValue({ v: '1', c: '1', m: '0' }).error).toContain('必须大于 0');
  });
});

describe('liquid alkali aggregate', () => {
  it('calculates A/B average and diff when both valid', () => {
    const a = calculateLiquidAlkaliValue({ v: '10', c: '1', m: '1' });
    const b = calculateLiquidAlkaliValue({ v: '9', c: '1', m: '1' });
    const avg = calculateLiquidAlkaliAverage(a, b);
    const diff = calculateLiquidAlkaliDiff(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(38);
    expect(avg.valueDisplay).toBe('38.0000');

    expect(diff.error).toBeNull();
    expect(diff.valueRaw).toBe(4);
    expect(diff.valueDisplay).toBe('4.0000');
  });

  it('returns not-ready when one sample invalid', () => {
    const a = calculateLiquidAlkaliValue({ v: '10', c: '1', m: '1' });
    const b = calculateLiquidAlkaliValue({ v: '', c: '1', m: '1' });
    const avg = calculateLiquidAlkaliAverage(a, b);
    const diff = calculateLiquidAlkaliDiff(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(diff.error).toContain('A/B 结果未就绪');
    expect(formatLiquidAlkaliResult(avg)).toBe('--');
  });
});
