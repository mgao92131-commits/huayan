import { PROCESS_WATER_EG_FORM_STORAGE_KEY } from './config';
import type { ProcessWaterEgFormState } from './types';

function canUseWebStorage(): boolean {
  return typeof window !== 'undefined';
}

function isValidForm(candidate: unknown): candidate is ProcessWaterEgFormState {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const form = candidate as Record<string, unknown>;
  const keys: Array<keyof ProcessWaterEgFormState> = ['a', 'b'];
  for (const sample of keys) {
    const value = form[sample];
    if (!value || typeof value !== 'object') {
      return false;
    }
    const input = value as Record<string, unknown>;
    for (const field of ['v0', 'v', 'c', 'm']) {
      if (typeof input[field] !== 'string') {
        return false;
      }
    }
  }
  return true;
}

export function loadLastProcessWaterEgForm(): ProcessWaterEgFormState | null {
  if (!canUseWebStorage()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(PROCESS_WATER_EG_FORM_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return isValidForm(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLastProcessWaterEgForm(form: ProcessWaterEgFormState): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.setItem(PROCESS_WATER_EG_FORM_STORAGE_KEY, JSON.stringify(form));
}

export function clearLastProcessWaterEgForm(): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.removeItem(PROCESS_WATER_EG_FORM_STORAGE_KEY);
}
