import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('acid route', () => {
  it('registers /acid route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/acid'");
    expect(source).toContain("name: 'acid'");
  });
});
