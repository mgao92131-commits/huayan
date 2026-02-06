import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home sb entry', () => {
  it('contains sb-content feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain('to="/catalyst/sb-content"');
    expect(source).toContain('乙二醇锑中锑含量');
  });
});
