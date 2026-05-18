import {
  ExportLayerTarget,
  type ExportPrefs,
  type LayerDescriptor,
  TrimPrefType,
} from "@type/export-layers";
import { collectLayers } from "../layers/collect";
import { mergeTopGroups } from "../layers/merge";
import { makeInvisible } from "../layers/visibility";
import { buildFinalFileName } from "../naming/build-filename";
import { makeFolderName } from "../naming/folder-name";
import { getUniqueFileName } from "../naming/unique";
import { createUniqueFolders } from "../output/folder";
import type { ProgressBar } from "../progress/progress";
import { applyTrim, computeCombinedBounds } from "../trim/trim";
import { restoreHistory, storeHistory } from "./history";
import { exportOneLayer } from "./per-layer";

export interface ExportSummary {
  exported: number;
  errors: string[];
  cancelled: boolean;
}

function resolveDestination(
  layer: LayerDescriptor,
  prefs: ExportPrefs,
  groupFolders: { [groupName: string]: Folder },
): Folder {
  if (prefs.naming.groupsAsSubfolders && layer.parents.length > 0) {
    var topGroup = layer.parents[layer.parents.length - 1];
    if (topGroup) {
      var name = makeFolderName(topGroup, prefs.naming.delimiter);
      var folder = groupFolders[name];
      if (folder) return folder;
    }
  }
  return new Folder(prefs.destination);
}

export function exportLayers(
  doc: Document,
  prefs: ExportPrefs,
  progress: ProgressBar,
): ExportSummary {
  var errors: string[] = [];
  var exported = 0;
  var snapshot = storeHistory(doc);

  try {
    if (prefs.target === ExportLayerTarget.SelectedLayers) {
      mergeTopGroups(doc);
    }

    var layers = collectLayers(doc, {
      visibleOnly: prefs.visibleOnly,
      ignorePrefix: prefs.ignoreLayersStartingWith,
    });

    var groupFolders: { [groupName: string]: Folder } = {};
    if (prefs.naming.groupsAsSubfolders) {
      groupFolders = createUniqueFolders(prefs.destination, layers, prefs.naming.delimiter);
    }

    if (prefs.trim === TrimPrefType.Combined && layers.length > 0) {
      var artLayers: ArtLayer[] = [];
      for (var c = 0; c < layers.length; c++) {
        var descriptor = layers[c];
        if (descriptor && !descriptor.isGroup) {
          artLayers.push(descriptor.layer as ArtLayer);
        }
      }
      if (artLayers.length > 0) {
        applyTrim(doc, {
          mode: TrimPrefType.Combined,
          combinedBounds: computeCombinedBounds(doc, artLayers),
        });
      }
    }

    // Hide every collected layer first so per-layer visibility toggling is
    // deterministic — matches legacy lines 625-627.
    for (var h = 0; h < layers.length; h++) {
      var toHide = layers[h];
      if (toHide) makeInvisible(toHide.layer);
    }

    progress.show("Exporting...", layers.length);

    var seen: { [k: string]: true } = {};
    var total = layers.length;
    for (var i = 0; i < total; i++) {
      if (progress.cancelled()) break;

      var layer = layers[i];
      if (!layer) {
        progress.tick();
        continue;
      }

      try {
        var perLayerSnapshot = storeHistory(doc);
        try {
          var fileName = buildFinalFileName(layer, prefs, i, total, doc.name);
          var unique = getUniqueFileName(fileName, seen);
          var destinationFolder = resolveDestination(layer, prefs, groupFolders);
          exportOneLayer(doc, layer, prefs, destinationFolder, unique);
          exported++;
        } finally {
          restoreHistory(doc, perLayerSnapshot);
          // History restore alone is unreliable when saveAs(asCopy) doesn't
          // produce a history state; explicit re-hide is the safety net (legacy
          // line 720 — `layer.visible = false` always runs after restoreHistory).
          layer.layer.visible = false;
        }
      } catch (err) {
        var message = err && (err as Error).message ? (err as Error).message : String(err);
        errors.push(layer.layer.name + ": " + message);
      }

      progress.tick();
    }
  } finally {
    restoreHistory(doc, snapshot);
    progress.close();
  }

  return { exported: exported, errors: errors, cancelled: progress.cancelled() };
}
