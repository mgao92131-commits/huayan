import { afterEach, describe, expect, it } from 'vitest';

import {
  clearLastLiquidAlkaliForm,
  loadLastLiquidAlkaliForm,
  saveLastLiquidAlkaliForm
} from '../src/domain/liquid-alkali/storage';
import type { LiquidAlkaliFormState } from '../src/domain/liquid-alkali/types';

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

describe('liquid alkali storage', () => {
  it('returns null when window is unavailable', () => {
    delete globalRef.window;
    expect(loadLastLiquidAlkaliForm()).toBeNull();
  });

  it('saves and loads whole form in localStorage', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    const form: LiquidAlkaliFormState = {
      a: { v: '10', c: '1', m: '1' },
      b: { v: '9', c: '1', m: '1' }
    };

    saveLastLiquidAlkaliForm(form);
    expect(loadLastLiquidAlkaliForm()).toEqual(form);
  });

  it('clears stored form key', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    saveLastLiquidAlkaliForm({
      a: { v: '10', c: '1', m: '1' },
      b: { v: '9', c: '1', m: '1' }
    });

    clearLastLiquidAlkaliForm();
    expect(loadLastLiquidAlkaliForm()).toBeNull();
  });
});
