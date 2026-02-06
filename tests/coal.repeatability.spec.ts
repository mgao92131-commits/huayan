import { describe, expect, it } from 'vitest';

import { evaluateRepeatability } from '../src/domain/coal/calc';

describe('repeatability thresholds', () => {
  it('Mt uses <10 and >=10 split', () => {
    const pass = evaluateRepeatability('mt', 9.8, 10.0);
    expect(pass.limit).toBe(0.4);
    expect(pass.state).toBe('pass');

    const fail = evaluateRepeatability('mt', 10.4, 11.0);
    expect(fail.limit).toBe(0.5);
    expect(fail.state).toBe('fail');
  });

  it('Mad uses 5 and 10 boundaries', () => {
    const atFive = evaluateRepeatability('mad', 5.0, 5.3);
    expect(atFive.limit).toBe(0.3);
    expect(atFive.state).toBe('pass');

    const overTen = evaluateRepeatability('mad', 10.2, 10.7);
    expect(overTen.limit).toBe(0.4);
    expect(overTen.state).toBe('fail');
  });

  it('Aad uses <=15 and <=30 boundaries', () => {
    const atFifteen = evaluateRepeatability('aad', 14.9, 15.1);
    expect(atFifteen.limit).toBe(0.2);
    expect(atFifteen.state).toBe('pass');

    const overThirty = evaluateRepeatability('aad', 30.3, 30.9);
    expect(overThirty.limit).toBe(0.5);
    expect(overThirty.state).toBe('fail');
  });

  it('Vad uses <=20 and <=40 boundaries', () => {
    const atTwenty = evaluateRepeatability('vad', 19.9, 20.1);
    expect(atTwenty.limit).toBe(0.3);
    expect(atTwenty.state).toBe('pass');

    const overForty = evaluateRepeatability('vad', 40.5, 41.4);
    expect(overForty.limit).toBe(0.8);
    expect(overForty.state).toBe('fail');
  });

  it('FCad has no repeatability threshold in phase 1', () => {
    const result = evaluateRepeatability('fcad', 38.2, 38.9);
    expect(result.limit).toBeNull();
    expect(result.state).toBe('pending');
  });
});
