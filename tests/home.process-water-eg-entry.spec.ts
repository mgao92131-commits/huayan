import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('home process-water-eg entry', () => {
  it('contains process water EG feature card entry', () => {
    const source = readFileSync('src/views/HomeView.vue', 'utf8');
    expect(source).toContain('to="/process-water-eg"');
    expect(source).toContain('工艺水EG含量');
  });
});
