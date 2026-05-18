import type { ExportPrefs, LayerDescriptor } from "@type/export-layers";
import { TrimPrefType } from "@type/export-layers";
import { extensionFor, saveFor } from "../formats";
import { makeVisible } from "../layers/visibility";
import { applyTrim } from "../trim/trim";

export function exportOneLayer(
  doc: Document,
  layer: LayerDescriptor,
  prefs: ExportPrefs,
  destinationFolder: Folder,
  fileName: string,
): void {
  makeVisible(layer.layer);

  if (prefs.trim === TrimPrefType.Individual) {
    try {
      doc.crop(layer.layer.bounds);
    } catch (_e) {
      doc.trim(TrimType.TRANSPARENT);
    }
  } else if (prefs.trim === TrimPrefType.IndividualUseTrim) {
    applyTrim(doc, { mode: TrimPrefType.IndividualUseTrim });
  }

  var ext = extensionFor(prefs.format.id);
  var file = new File(destinationFolder.fsName + "/" + fileName + ext);
  saveFor(prefs.format, file);
}
