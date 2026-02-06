import { describe, expect, it } from 'vitest';

import { calculateSbAverage, calculateSbDiff, calculateSbValue, formatSbResult } from '../src/domain/sb/calc';

describe('sb formula', () => {
  it('uses Sb% = (C × V × 0.06088 / m) × 100%', () => {
    const result = calculateSbValue({
      v: '10',
      c: '0.02',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(2.4352);
    expect(result.valueDisplay).toBe('2.4352');
  });

  it('keeps 4 decimals in both raw and display', () => {
    const result = calculateSbValue({
      v: '8.37',
      c: '0.0165',
      m: '0.423'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(1.9877);
    expect(result.valueDisplay).toBe('1.9877');
  });

  it('rejects non-positive input', () => {
    expect(calculateSbValue({ v: '0', c: '0.02', m: '0.5' }).error).toContain('V 必须大于 0');
    expect(calculateSbValue({ v: '1', c: '0', m: '0.5' }).error).toContain('C 必须大于 0');
    expect(calculateSbValue({ v: '1', c: '0.02', m: '-1' }).error).toContain('m 必须大于 0');
  });

  it('rejects empty or invalid text', () => {
    expect(calculateSbValue({ v: '', c: '0.02', m: '0.5' }).error).toContain('请输入完整且有效');
    expect(calculateSbValue({ v: 'abc', c: '0.02', m: '0.5' }).error).toContain('请输入完整且有效');
  });
});

describe('sb aggregate', () => {
  it('calculates A/B average and diff when both valid', () => {
    const a = calculateSbValue({ v: '10', c: '0.02', m: '0.5' });
    const b = calculateSbValue({ v: '9.6', c: '0.02', m: '0.5' });

    const avg = calculateSbAverage(a, b);
    const diff = calculateSbDiff(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(2.3865);
    expect(avg.valueDisplay).toBe('2.3865');

    expect(diff.error).toBeNull();
    expect(diff.valueRaw).toBe(0.0974);
    expect(diff.valueDisplay).toBe('0.0974');
  });

  it('returns not-ready error when one sample invalid', () => {
    const a = calculateSbValue({ v: '10', c: '0.02', m: '0.5' });
    const b = calculateSbValue({ v: '', c: '0.02', m: '0.5' });

    const avg = calculateSbAverage(a, b);
    const diff = calculateSbDiff(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(diff.error).toContain('A/B 结果未就绪');
    expect(formatSbResult(avg)).toBe('--');
    expect(formatSbResult(diff)).toBe('--');
  });
});
