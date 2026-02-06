import { afterEach, describe, expect, it } from 'vitest';

import { clearLastSbConcentration, loadLastSbConcentration, saveLastSbConcentration } from '../src/domain/sb/storage';

class MemoryStorage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const globalRef = globalThis as unknown as {
  window?: { localStorage: StorageLike };
};

const originalWindow = globalRef.window;

afterEach(() => {
  globalRef.window = originalWindow;
});

describe('sb storage', () => {
  it('returns null when window is unavailable', () => {
    delete globalRef.window;
    expect(loadLastSbConcentration()).toBeNull();
  });

  it('saves and loads concentration in localStorage', () => {
    globalRef.window = { localStorage: new MemoryStorage() };

    saveLastSbConcentration('0.0200');
    expect(loadLastSbConcentration()).toBe('0.0200');
  });

  it('clears concentration key', () => {
    globalRef.window = { localStorage: new MemoryStorage() };

    saveLastSbConcentration('0.0188');
    clearLastSbConcentration();

    expect(loadLastSbConcentration()).toBeNull();
  });
});
