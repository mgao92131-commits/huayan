import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('catalyst route', () => {
  it('registers /catalyst/sb2eg3 route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/catalyst/sb2eg3'");
    expect(source).toContain("name: 'catalyst-sb2eg3'");
  });
});
