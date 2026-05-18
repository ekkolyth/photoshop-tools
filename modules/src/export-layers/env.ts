export interface Env {
  scriptFileDirectory: string;
  activeDocument: Document;
}

export function readEnv(): Env {
  if (app.documents.length === 0) {
    throw new Error("No document is open. Open a PSD before running the script.");
  }
  return {
    scriptFileDirectory: new File($.fileName).parent.fsName,
    activeDocument: app.activeDocument,
  };
}
