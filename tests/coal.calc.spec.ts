import { describe, expect, it } from 'vitest';

import { calculateAad, calculateFcad, calculateMad, calculateMt, calculateVad } from '../src/domain/coal/calc';

describe('coal calculation formulas', () => {
  it('calculates Mt correctly', () => {
    const result = calculateMt({ m: '10', mLoss: '0.8' });
    expect(result.error).toBeNull();
    expect(result.valuePct).toBeCloseTo(8, 6);
  });

  it('calculates Mad and Mf correctly', () => {
    const result = calculateMad({
      outerBefore: '50',
      outerAfter: '48.5',
      innerBefore: '1',
      innerAfter: '0.92'
    });
    expect(result.error).toBeNull();
    expect(result.meta.mfPct).toBeCloseTo(3, 6);
    expect(result.valuePct).toBeCloseTo(8, 6);
    expect(result.valueDecimal).toBeCloseTo(0.08, 6);
  });

  it('calculates Aad correctly', () => {
    const result = calculateAad({ m: '1', residue: '0.2' });
    expect(result.error).toBeNull();
    expect(result.valuePct).toBeCloseTo(20, 6);
  });

  it('calculates Vad with Mad decimal dependency', () => {
    const result = calculateVad({ m: '1', mLoss: '0.41' }, 0.08);
    expect(result.error).toBeNull();
    expect(result.valuePct).toBeCloseTo(33, 6);
  });

  it('calculates FCad from Mad/Aad/Vad', () => {
    const result = calculateFcad(8, 20, 33);
    expect(result.error).toBeNull();
    expect(result.valuePct).toBeCloseTo(39, 6);
  });

  it('returns error on invalid denominator', () => {
    const result = calculateMt({ m: '0', mLoss: '1.0' });
    expect(result.error).toContain('必须大于 0');
    expect(result.valuePct).toBeNull();
  });
});
