import { LIQUID_ALKALI_FORM_STORAGE_KEY } from './config';
import type { LiquidAlkaliFormState } from './types';

function canUseWebStorage(): boolean {
  return typeof window !== 'undefined';
}

function isValidForm(candidate: unknown): candidate is LiquidAlkaliFormState {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const form = candidate as Record<string, unknown>;
  const keys: Array<keyof LiquidAlkaliFormState> = ['a', 'b'];
  for (const sample of keys) {
    const value = form[sample];
    if (!value || typeof value !== 'object') {
      return false;
    }
    const input = value as Record<string, unknown>;
    for (const field of ['v', 'c', 'm']) {
      if (typeof input[field] !== 'string') {
        return false;
      }
    }
  }
  return true;
}

export function loadLastLiquidAlkaliForm(): LiquidAlkaliFormState | null {
  if (!canUseWebStorage()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(LIQUID_ALKALI_FORM_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return isValidForm(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLastLiquidAlkaliForm(form: LiquidAlkaliFormState): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.setItem(LIQUID_ALKALI_FORM_STORAGE_KEY, JSON.stringify(form));
}

export function clearLastLiquidAlkaliForm(): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.removeItem(LIQUID_ALKALI_FORM_STORAGE_KEY);
}
