import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home pta entry', () => {
  it('contains PTA feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain('to="/pta"');
    expect(source).toContain('PTA');
  });
});
