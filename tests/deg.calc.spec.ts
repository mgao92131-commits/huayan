import { describe, expect, it } from 'vitest';

import { calculateDegAverage, calculateDegDiff, calculateDegValue, formatDegResult } from '../src/domain/deg/calc';

describe('deg formula', () => {
  it('uses DEG% = (Ai × f × ms × 100) / (As × m)', () => {
    const result = calculateDegValue({
      ai: '5000',
      as: '4000',
      ms: '0.1',
      m: '1',
      f: '1.02'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(12.75);
    expect(result.valueDisplay).toBe('12.7500');
  });

  it('keeps 4 decimals in both raw and display', () => {
    const result = calculateDegValue({
      ai: '4876.22',
      as: '3920.16',
      ms: '0.1005',
      m: '0.986',
      f: '1.015'
    });

    expect(result.error).toBeNull();
    expect(result.valueDisplay).toMatch(/^\d+\.\d{4}$/);
  });

  it('rejects missing/invalid input', () => {
    expect(calculateDegValue({ ai: '', as: '1', ms: '1', m: '1', f: '1' }).error).toBeTruthy();
    expect(calculateDegValue({ ai: 'abc', as: '1', ms: '1', m: '1', f: '1' }).error).toBeTruthy();
  });

  it('rejects non-positive values', () => {
    expect(calculateDegValue({ ai: '0', as: '1', ms: '1', m: '1', f: '1' }).error).toContain('Ai');
    expect(calculateDegValue({ ai: '1', as: '0', ms: '1', m: '1', f: '1' }).error).toContain('As');
    expect(calculateDegValue({ ai: '1', as: '1', ms: '0', m: '1', f: '1' }).error).toContain('ms');
    expect(calculateDegValue({ ai: '1', as: '1', ms: '1', m: '0', f: '1' }).error).toContain('m');
    expect(calculateDegValue({ ai: '1', as: '1', ms: '1', m: '1', f: '0' }).error).toContain('f');
  });
});

describe('deg aggregate', () => {
  it('calculates A/B average and diff when both valid', () => {
    const a = calculateDegValue({ ai: '5000', as: '4000', ms: '0.1', m: '1', f: '1.02' });
    const b = calculateDegValue({ ai: '4900', as: '4000', ms: '0.1', m: '1', f: '1.02' });

    const avg = calculateDegAverage(a, b);
    const diff = calculateDegDiff(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(12.6225);
    expect(avg.valueDisplay).toBe('12.6225');

    expect(diff.error).toBeNull();
    expect(diff.valueRaw).toBe(0.255);
    expect(diff.valueDisplay).toBe('0.2550');
  });

  it('returns not-ready when one sample invalid', () => {
    const a = calculateDegValue({ ai: '5000', as: '4000', ms: '0.1', m: '1', f: '1.02' });
    const b = calculateDegValue({ ai: '', as: '4000', ms: '0.1', m: '1', f: '1.02' });

    const avg = calculateDegAverage(a, b);
    const diff = calculateDegDiff(a, b);

    expect(avg.error).toBeTruthy();
    expect(diff.error).toBeTruthy();
    expect(formatDegResult(avg)).toBe('--');
    expect(formatDegResult(diff)).toBe('--');
  });
});
