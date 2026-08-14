/** Tracks when we opened the system browser (Linking) — Expo Go needs a surface recovery on return. */
let pendingRecovery = false;

export function markExternalBrowserSession(): void {
  pendingRecovery = true;
}

export function peekExternalBrowserSession(): boolean {
  return pendingRecovery;
}

export function consumeExternalBrowserSession(): boolean {
  if (!pendingRecovery) {
    return false;
  }
  pendingRecovery = false;
  return true;
}

/** Test helper */
export function resetExternalBrowserSessionForTests(): void {
  pendingRecovery = false;
}
