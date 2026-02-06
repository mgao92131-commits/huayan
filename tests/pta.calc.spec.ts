import { describe, expect, it } from 'vitest';

import { calculatePtaAverage, calculatePtaValue, formatPtaResult } from '../src/domain/pta/calc';

describe('pta formula', () => {
  it('uses PTA% = ((V0 - V) * C * 8.307) / m', () => {
    const result = calculatePtaValue({
      v0: '10',
      v: '9.2',
      c: '0.1',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.warning).toBeNull();
    expect(result.valueRaw).toBe(1.3291);
    expect(result.valueDisplay).toBe('1.3291');
  });

  it('returns zero when V equals V0', () => {
    const result = calculatePtaValue({
      v0: '10',
      v: '10',
      c: '0.1',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.warning).toBeNull();
    expect(result.valueRaw).toBe(0);
    expect(result.valueDisplay).toBe('0.0000');
  });

  it('keeps negative result and warning when V is greater than V0', () => {
    const result = calculatePtaValue({
      v0: '9.2',
      v: '10',
      c: '0.1',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.warning).toContain('V 大于 V0');
    expect(result.valueRaw).toBe(-1.3291);
    expect(result.valueDisplay).toBe('-1.3291');
  });

  it('rejects missing and invalid numeric input', () => {
    expect(calculatePtaValue({ v0: '', v: '1', c: '0.1', m: '1' }).error).toContain('请完整输入');
    expect(calculatePtaValue({ v0: 'x', v: '1', c: '0.1', m: '1' }).error).toContain('请完整输入');
  });

  it('rejects invalid ranges', () => {
    expect(calculatePtaValue({ v0: '-1', v: '1', c: '0.1', m: '1' }).error).toContain('不能为负数');
    expect(calculatePtaValue({ v0: '1', v: '1', c: '0', m: '1' }).error).toContain('C 必须大于 0');
    expect(calculatePtaValue({ v0: '1', v: '1', c: '0.1', m: '0' }).error).toContain('m 必须大于 0');
  });
});

describe('pta average', () => {
  it('calculates average when both A/B valid', () => {
    const a = calculatePtaValue({ v0: '10', v: '9.2', c: '0.1', m: '0.5' });
    const b = calculatePtaValue({ v0: '10', v: '9.0', c: '0.1', m: '0.5' });
    const avg = calculatePtaAverage(a, b);

    expect(avg.error).toBeNull();
    expect(avg.warning).toBeNull();
    expect(avg.valueRaw).toBe(1.4952);
    expect(avg.valueDisplay).toBe('1.4952');
  });

  it('does not produce average when one sample invalid', () => {
    const a = calculatePtaValue({ v0: '10', v: '9.2', c: '0.1', m: '0.5' });
    const b = calculatePtaValue({ v0: '', v: '9.0', c: '0.1', m: '0.5' });
    const avg = calculatePtaAverage(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(formatPtaResult(avg)).toBe('--');
  });
});
