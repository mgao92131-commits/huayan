import { SB_CONCENTRATION_STORAGE_KEY } from './config';

function canUseWebStorage(): boolean {
  return typeof window !== 'undefined';
}

export function loadLastSbConcentration(): string | null {
  if (!canUseWebStorage()) {
    return null;
  }
  const raw = window.localStorage.getItem(SB_CONCENTRATION_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function saveLastSbConcentration(value: string): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.setItem(SB_CONCENTRATION_STORAGE_KEY, value);
}

export function clearLastSbConcentration(): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.removeItem(SB_CONCENTRATION_STORAGE_KEY);
}
