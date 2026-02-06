import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('process water eg route', () => {
  it('registers /process-water-eg route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/process-water-eg'");
    expect(source).toContain("name: 'process-water-eg'");
  });
});
