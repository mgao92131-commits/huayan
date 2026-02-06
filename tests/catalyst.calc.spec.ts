import { describe, expect, it } from 'vitest';

import { calculateSb2Eg3Average, calculateSb2Eg3Value, formatSb2Eg3Result } from '../src/domain/catalyst/calc';

describe('catalyst sb2eg3 formula', () => {
  it('uses Sb2(EG)3% = V × C × 10.585 / m', () => {
    const result = calculateSb2Eg3Value({
      v: '10',
      c: '0.02',
      m: '0.5'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(4.234);
    expect(result.valueDisplay).toBe('4.2340');
  });

  it('keeps 4 decimals in display', () => {
    const result = calculateSb2Eg3Value({
      v: '8.37',
      c: '0.0165',
      m: '0.423'
    });

    expect(result.error).toBeNull();
    expect(result.valueRaw).toBe(3.4559);
    expect(result.valueDisplay).toBe('3.4559');
  });

  it('rejects invalid input', () => {
    expect(calculateSb2Eg3Value({ v: '', c: '0.02', m: '0.5' }).error).toContain('请完整输入');
    expect(calculateSb2Eg3Value({ v: '-1', c: '0.02', m: '0.5' }).error).toContain('不能为负数');
    expect(calculateSb2Eg3Value({ v: '1', c: '0', m: '0.5' }).error).toContain('必须大于 0');
    expect(calculateSb2Eg3Value({ v: '1', c: '0.02', m: '0' }).error).toContain('必须大于 0');
  });

  it('calculates A/B average when both valid', () => {
    const a = calculateSb2Eg3Value({ v: '10', c: '0.02', m: '0.5' });
    const b = calculateSb2Eg3Value({ v: '9.6', c: '0.02', m: '0.5' });
    const avg = calculateSb2Eg3Average(a, b);

    expect(avg.error).toBeNull();
    expect(avg.valueRaw).toBe(4.1493);
    expect(avg.valueDisplay).toBe('4.1493');
  });

  it('returns pending error when one result invalid', () => {
    const a = calculateSb2Eg3Value({ v: '10', c: '0.02', m: '0.5' });
    const b = calculateSb2Eg3Value({ v: '', c: '0.02', m: '0.5' });
    const avg = calculateSb2Eg3Average(a, b);

    expect(avg.error).toContain('A/B 结果未就绪');
    expect(formatSb2Eg3Result(avg)).toBe('--');
  });
});
