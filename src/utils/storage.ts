export function saveProgress(documentId: string, currentIndex: number): void {
  if (!documentId) return;
  try {
    localStorage.setItem(documentId, String(currentIndex));
  } catch {
    // Ignore storage failures (private mode/quota)
  }
}

export function loadProgress(documentId: string): number {
  if (!documentId) return 0;
  try {
    const raw = localStorage.getItem(documentId);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}
