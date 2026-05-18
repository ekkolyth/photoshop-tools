export interface MockDocument {
  name: string;
}

export interface MockApp {
  documents: { length: number };
  activeDocument: MockDocument | undefined;
}

export function installMockApp(documents: MockDocument[]): MockApp {
  const app: MockApp = {
    documents: { length: documents.length },
    activeDocument: documents[0],
  };
  (globalThis as unknown as { app: MockApp }).app = app;
  return app;
}

export function clearMockApp(): void {
  delete (globalThis as Partial<{ app: unknown }>).app;
}
