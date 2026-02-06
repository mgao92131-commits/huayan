import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('pta route', () => {
  it('registers /pta route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/pta'");
    expect(source).toContain("name: 'pta'");
  });
});
