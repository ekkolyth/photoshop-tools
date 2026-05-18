import type { ExportPrefs } from "@type/export-layers";
import { showDialog } from "../dialog/dialog";
import { createProgressBar } from "../progress/progress";
import { DEFAULT_PREFS } from "../settings/defaults";
import { loadPrefs, savePrefs } from "../settings/persistence";
import { exportLayers } from "./export-layers";

function defaultDestination(): string {
  try {
    var path = app.activeDocument.path;
    if (path?.fsName) return path.fsName;
  } catch (_e) {
    // unsaved document — no path
  }
  return "";
}

export function main(): void {
  var loaded = loadPrefs();
  var initial: ExportPrefs = loaded || (JSON.parse(JSON.stringify(DEFAULT_PREFS)) as ExportPrefs);
  if (!initial.destination) {
    initial.destination = defaultDestination();
  }

  var chosen = showDialog(initial);
  if (chosen === null) return;

  savePrefs(chosen);

  var sourceDoc = app.activeDocument;
  var copy = sourceDoc.duplicate(sourceDoc.name + " (export copy)", false);
  app.activeDocument = copy;

  var progress = createProgressBar();
  try {
    var summary = exportLayers(copy, chosen, progress);
    var msg = "Exported " + summary.exported + " layers.";
    if (summary.errors.length > 0) {
      msg += "\n\n" + summary.errors.length + " errors:\n" + summary.errors.slice(0, 5).join("\n");
      if (summary.errors.length > 5) {
        msg += "\n... and " + (summary.errors.length - 5) + " more.";
      }
    }
    if (summary.cancelled) msg = "Cancelled. " + msg;
    alert(msg);
  } finally {
    copy.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = sourceDoc;
  }
}
