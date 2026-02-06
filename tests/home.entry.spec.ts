import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home entries', () => {
  it('contains catalyst feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain("to=\"/catalyst/sb2eg3\"");
    expect(source).toContain('催化剂');
  });
});
