import { describe, expect, it } from 'vitest';

import {
  calculateProcessWaterEgAverage,
  calculateProcessWaterEgDiff,
  calculateProcessWaterEgValue,
  formatProcessWaterEgResult
} from '../src/domain/process-water-eg/calc';

describe('process water eg formula', () => {
  it('uses EG% = (V0 - V) × C × 3.104 / m', () => {
    const result = calculateProcessWaterEgValue({
      v0: '10',
      v: '8',
      c: '0.02',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(0.2483);
    expect(result.valueDisplay).toBe('0.2483');
  });

  it('allows negative result when V > V0', () => {
    const result = calculateProcessWaterEgValue({
      v0: '8',
      v: '10',
      c: '0.02',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(-0.2483);
    expect(result.valueDisplay).toBe('-0.2483');
  });

  it('rejects missing and invalid inputs', () => {
    expect(calculateProcessWaterEgValue({ v0: '', v: '8', c: '0.02', m: '0.5' }).error).toContain('请完整输入');
    expect(calculateProcessWaterEgValue({ v0: 'a', v: '8', c: '0.02', m: '0.5' }).error).toContain('请完整输入');
  });

  it('rejects invalid ranges for V0/V/C/m', () => {
    expect(calculateProcessWaterEgValue({ v0: '-1', v: '1', c: '0.02', m: '0.5' }).error).toContain('不能为负数');
    expect(calculateProcessWaterEgValue({ v0: '1', v: '-1', c: '0.02', m: '0.5' }).error).toContain('不能为负数');
    expect(calculateProcessWaterEgValue({ v0: '1', v: '1', c: '0', m: '0.5' }).error).toContain('必须大于 0');
    expect(calculateProcessWaterEgValue({ v0: '1', v: '1', c: '0.02', m: '0' }).error).toContain('必须大于 0');
  });
});

describe('process water eg aggregate', () => {
  it('calculates A/B average and diff when both valid', () => {
    const a = calculateProcessWaterEgValue({ v0: '10', v: '8', c: '0.02', m: '0.5' });
    const b = calculateProcessWaterEgValue({ v0: '10', v: '9', c: '0.02', m: '0.5' });
    const avg = calculateProcessWaterEgAverage(a, b);
    const diff = calculateProcessWaterEgDiff(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(0.1862);
    expect(avg.valueDisplay).toBe('0.1862');

    expect(diff.error).toBeNull();
    expect(diff.valueRaw).toBe(0.1241);
    expect(diff.valueDisplay).toBe('0.1241');
  });

  it('returns not-ready when one sample invalid', () => {
    const a = calculateProcessWaterEgValue({ v0: '10', v: '8', c: '0.02', m: '0.5' });
    const b = calculateProcessWaterEgValue({ v0: '', v: '8', c: '0.02', m: '0.5' });
    const avg = calculateProcessWaterEgAverage(a, b);
    const diff = calculateProcessWaterEgDiff(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(diff.error).toContain('A/B 结果未就绪');
    expect(formatProcessWaterEgResult(avg)).toBe('--');
    expect(formatProcessWaterEgResult(diff)).toBe('--');
  });
});
