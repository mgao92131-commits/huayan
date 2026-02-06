import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('deg route', () => {
  it('registers /deg route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/deg'");
    expect(source).toContain("name: 'deg'");
  });
});
