import { afterEach, describe, expect, it } from 'vitest';

import { clearLastDegFactor, loadLastDegFactor, saveLastDegFactor } from '../src/domain/deg/storage';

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

describe('deg storage', () => {
  it('returns null when window is unavailable', () => {
    delete globalRef.window;
    expect(loadLastDegFactor()).toBeNull();
  });

  it('saves and loads last factor in localStorage', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    saveLastDegFactor('1.0200');
    expect(loadLastDegFactor()).toBe('1.0200');
  });

  it('clears factor key', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    saveLastDegFactor('1.0150');
    clearLastDegFactor();
    expect(loadLastDegFactor()).toBeNull();
  });
});
