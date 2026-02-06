import { describe, expect, it } from 'vitest';

import { calculateAcidAverage, calculateAcidValue, formatAcidResult } from '../src/domain/acid/calc';
import { DEFAULT_ACID_INPUT } from '../src/domain/acid/config';

describe('acid value formula', () => {
  it('uses (V - V0) * C * 56.1 / m', () => {
    const result = calculateAcidValue({
      v: '5.20',
      v0: '0.20',
      c: '0.1',
      m: '1'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(28.05);
    expect(result.valueDisplay).toBe('28.05');
  });

  it('keeps 4 decimals in raw value and 2 decimals in display', () => {
    const result = calculateAcidValue({
      v: '4.83',
      v0: '0.18',
      c: '0.0976',
      m: '0.952'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(26.7441);
    expect(result.valueDisplay).toBe('26.74');
  });

  it('returns zero when V equals V0', () => {
    const result = calculateAcidValue({
      v: '0.20',
      v0: '0.20',
      c: '0.1',
      m: '1'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(0);
    expect(result.valueDisplay).toBe('0.00');
  });

  it('rejects V lower than V0', () => {
    const result = calculateAcidValue({
      v: '0.10',
      v0: '0.20',
      c: '0.1',
      m: '1'
    });

    expect(result.error).toContain('V 不能小于空白体积 V0');
    expect(result.valueRaw).toBeNull();
  });

  it('rejects invalid C and m', () => {
    const invalidC = calculateAcidValue({
      v: '1',
      v0: '0.1',
      c: '0',
      m: '1'
    });

    const invalidM = calculateAcidValue({
      v: '1',
      v0: '0.1',
      c: '0.1',
      m: '-1'
    });

    expect(invalidC.error).toContain('C 必须大于 0');
    expect(invalidM.error).toContain('m 必须大于 0');
  });

  it('requires complete numeric input', () => {
    const empty = calculateAcidValue({
      v: '',
      v0: '0.1',
      c: '0.1',
      m: '1'
    });

    const nanText = calculateAcidValue({
      v: 'abc',
      v0: '0.1',
      c: '0.1',
      m: '1'
    });

    expect(empty.error).toContain('请完整输入');
    expect(nanText.error).toContain('请完整输入');
  });
});

describe('acid average', () => {
  it('calculates average when both A/B valid', () => {
    const a = calculateAcidValue({ v: '5.2', v0: '0.2', c: '0.1', m: '1' });
    const b = calculateAcidValue({ v: '5.0', v0: '0.2', c: '0.1', m: '1' });
    const avg = calculateAcidAverage(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(27.489);
    expect(avg.valueDisplay).toBe('27.49');
  });

  it('does not produce average when one sample invalid', () => {
    const a = calculateAcidValue({ v: '5.2', v0: '0.2', c: '0.1', m: '1' });
    const b = calculateAcidValue({ v: '0.1', v0: '0.2', c: '0.1', m: '1' });
    const avg = calculateAcidAverage(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(formatAcidResult(avg)).toBe('--');
  });
});

describe('acid defaults', () => {
  it('uses C=0.1000 default', () => {
    expect(DEFAULT_ACID_INPUT.c).toBe('0.1000');
  });
});

