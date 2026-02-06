import { afterEach, describe, expect, it } from 'vitest';

import {
  clearLastProcessWaterEgForm,
  loadLastProcessWaterEgForm,
  saveLastProcessWaterEgForm
} from '../src/domain/process-water-eg/storage';
import type { ProcessWaterEgFormState } from '../src/domain/process-water-eg/types';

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

describe('process water eg storage', () => {
  it('returns null when window is unavailable', () => {
    delete globalRef.window;
    expect(loadLastProcessWaterEgForm()).toBeNull();
  });

  it('saves and loads whole form in localStorage', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    const form: ProcessWaterEgFormState = {
      a: { v0: '10', v: '8', c: '0.02', m: '0.5' },
      b: { v0: '10', v: '9', c: '0.02', m: '0.5' }
    };

    saveLastProcessWaterEgForm(form);
    expect(loadLastProcessWaterEgForm()).toEqual(form);
  });

  it('clears stored form key', () => {
    globalRef.window = { localStorage: new MemoryStorage() };
    saveLastProcessWaterEgForm({
      a: { v0: '10', v: '8', c: '0.02', m: '0.5' },
      b: { v0: '10', v: '9', c: '0.02', m: '0.5' }
    });

    clearLastProcessWaterEgForm();
    expect(loadLastProcessWaterEgForm()).toBeNull();
  });
});
