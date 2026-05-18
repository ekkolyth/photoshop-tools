import type { ExportPrefs, LayerDescriptor } from "@type/export-layers";
import { extensionFor, saveFor } from "../formats";

export function saveImage(
  _layer: LayerDescriptor,
  fileName: string,
  destinationFolder: Folder,
  prefs: ExportPrefs,
): void {
  var ext = extensionFor(prefs.format.id);
  var file = new File(destinationFolder.fsName + "/" + fileName + ext);
  saveFor(prefs.format, file);
}
