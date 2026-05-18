export function bootstrap(run: () => void): void {
  try {
    if (!app.documents || app.documents.length === 0) {
      alert("Open a Photoshop document before running this script.");
      return;
    }
    var prevUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;
    try {
      run();
    } finally {
      app.preferences.rulerUnits = prevUnits;
    }
  } catch (err) {
    var message = err && (err as Error).message ? (err as Error).message : String(err);
    alert("export-layers error: " + message);
  }
}
