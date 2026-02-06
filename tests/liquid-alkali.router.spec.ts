import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('liquid alkali route', () => {
  it('registers /liquid-alkali route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/liquid-alkali'");
    expect(source).toContain("name: 'liquid-alkali'");
  });
});
