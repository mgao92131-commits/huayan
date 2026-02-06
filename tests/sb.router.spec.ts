import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('sb routes', () => {
  it('registers the dedicated sb-content route', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/catalyst/sb-content'");
    expect(source).toContain("name: 'catalyst-sb-content'");
  });

  it('keeps /sb compatibility redirect', () => {
    const source = readFileSync('src/router/index.ts', 'utf8');
    expect(source).toContain("path: '/sb'");
    expect(source).toContain("redirect: '/catalyst/sb2eg3'");
  });
});
