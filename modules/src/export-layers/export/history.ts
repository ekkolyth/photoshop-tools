// Snapshot type wraps the HistoryState object reference directly.
// Don't use indices — Photoshop API objects don't satisfy strict-equality so
// any index-lookup is unreliable (matches legacy `storeHistory`/`restoreHistory`
// which assign and read the object reference unchanged).
export interface HistorySnapshot {
  readonly state: HistoryState;
}

export function storeHistory(doc: Document): HistorySnapshot {
  return { state: doc.activeHistoryState };
}

export function restoreHistory(doc: Document, snapshot: HistorySnapshot): void {
  doc.activeHistoryState = snapshot.state;
}

export function undoOne(doc: Document): void {
  doc.activeHistoryState = doc.historyStates[doc.historyStates.length - 2] as HistoryState;
}
