import { DEG_FACTOR_STORAGE_KEY } from './config';

function canUseWebStorage(): boolean {
  return typeof window !== 'undefined';
}

export function loadLastDegFactor(): string | null {
  if (!canUseWebStorage()) {
    return null;
  }
  const raw = window.localStorage.getItem(DEG_FACTOR_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function saveLastDegFactor(value: string): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.setItem(DEG_FACTOR_STORAGE_KEY, value);
}

export function clearLastDegFactor(): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.removeItem(DEG_FACTOR_STORAGE_KEY);
}
