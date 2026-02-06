import type { LastRecord, SessionDraft } from './types';

const SESSION_DRAFT_KEY = 'coal:session-draft:v1';
const LAST_RECORD_KEY = 'coal:last-record:v1';

function canUseWebStorage(): boolean {
  return typeof window !== 'undefined';
}

export function loadSessionDraft(): SessionDraft | null {
  if (!canUseWebStorage()) {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as SessionDraft) : null;
  } catch {
    return null;
  }
}

export function saveSessionDraft(draft: SessionDraft): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(draft));
}

export function clearSessionDraft(): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.sessionStorage.removeItem(SESSION_DRAFT_KEY);
}

export function loadLastRecord(): LastRecord | null {
  if (!canUseWebStorage()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(LAST_RECORD_KEY);
    return raw ? (JSON.parse(raw) as LastRecord) : null;
  } catch {
    return null;
  }
}

export function saveLastRecord(record: LastRecord): void {
  if (!canUseWebStorage()) {
    return;
  }
  window.localStorage.setItem(LAST_RECORD_KEY, JSON.stringify(record));
}
