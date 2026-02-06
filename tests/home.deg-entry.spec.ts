import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home deg entry', () => {
  it('contains DEG feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain('to="/deg"');
    expect(source).toContain('DEG');
  });
});
