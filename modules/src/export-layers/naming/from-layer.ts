import { makeValidFileName, padder } from "@lib/string";
import type { LayerDescriptor } from "@type/export-layers";
import { getFullGroupName } from "../layers/parents";

const EXT_RE = /\.(png|jpg|jpeg|psd|tga|bmp|gif|pdf|tiff?)$/i;

export function makeFileNameFromLayerName(
  layer: LayerDescriptor,
  delimiter: string,
  stripExt: boolean,
  withGroup: boolean,
  index: number,
): string {
  var raw = layer.layer.name;
  if (stripExt) {
    raw = raw.replace(EXT_RE, "");
  }
  if (withGroup && layer.parents.length > 0) {
    raw = getFullGroupName(layer.parents, delimiter) + delimiter + raw;
  }
  var valid = makeValidFileName(raw, delimiter, false);
  if (!valid) {
    valid = padder(index, 4);
  }
  return valid;
}
