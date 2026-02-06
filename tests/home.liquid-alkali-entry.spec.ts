import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home liquid-alkali entry', () => {
  it('contains liquid-alkali feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain('to="/liquid-alkali"');
    expect(source).toContain('液碱含量');
  });
});
