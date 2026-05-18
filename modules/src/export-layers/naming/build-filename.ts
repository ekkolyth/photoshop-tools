// Full filename construction matching legacy getUniqueFileName (line 911):
// 1. base name from FileNameType (layer-name variants or index)
// 2. substitute placeholder tokens in prefix/suffix
// 3. join prefix + base + suffix with delimiter
// 4. sanitize via makeValidFileName
// 5. apply letter case

import { assertNever } from "@lib/assert";
import { makeValidFileName, padder } from "@lib/string";
import type { ExportPrefs, LayerDescriptor, NamingPrefs } from "@type/export-layers";
import { FileNameType, LetterCase } from "@type/export-layers";
import { makeFileNameFromIndex } from "./from-index";
import { makeFileNameFromLayerName } from "./from-layer";

function substituteTokens(
  template: string,
  index: number,
  layerName: string,
  docName: string,
): string {
  if (!template) return template;
  var date = new Date();
  // Longest tokens first so {iiii} is consumed before {iii}/{ii}/{i}.
  var pairs: Array<[string, string]> = [
    ["{iiii}", padder(index, 4)],
    ["{iii}", padder(index, 3)],
    ["{ii}", padder(index, 2)],
    ["{i}", "" + index],
    ["{ln}", layerName],
    ["{dn}", docName],
    ["{MM}", padder(date.getMonth() + 1, 2)],
    ["{M}", "" + (date.getMonth() + 1)],
    ["{DD}", padder(date.getDate(), 2)],
    ["{D}", "" + date.getDate()],
    ["{YYYY}", "" + date.getFullYear()],
    ["{YY}", ("" + date.getFullYear()).substring(2)],
    ["{HH}", padder(date.getHours(), 2)],
    ["{mm}", padder(date.getMinutes(), 2)],
    ["{ss}", padder(date.getSeconds(), 2)],
    ["{sss}", padder(date.getMilliseconds(), 3)],
  ];
  var out = template;
  for (var r = 0; r < pairs.length; r++) {
    var pair = pairs[r];
    if (!pair) continue;
    out = out.split(pair[0]).join(pair[1]);
  }
  return out;
}

function baseName(
  layer: LayerDescriptor,
  naming: NamingPrefs,
  index: number,
  total: number,
): string {
  switch (naming.fileNameType) {
    case FileNameType.AsLayers:
      return makeFileNameFromLayerName(layer, naming.delimiter, false, false, index);
    case FileNameType.AsLayersNoExt:
      return makeFileNameFromLayerName(layer, naming.delimiter, true, false, index);
    case FileNameType.AsLayersWithGroup:
      return makeFileNameFromLayerName(layer, naming.delimiter, false, true, index);
    case FileNameType.IndexAsc:
      return makeFileNameFromIndex(naming.startIndex + index, naming.indexPadding);
    case FileNameType.IndexDesc:
      return makeFileNameFromIndex(naming.startIndex + (total - index - 1), naming.indexPadding);
    default:
      return assertNever(naming.fileNameType);
  }
}

function applyCase(value: string, letterCase: LetterCase): string {
  switch (letterCase) {
    case LetterCase.Keep:
      return value;
    case LetterCase.Lower:
      return value.toLowerCase();
    case LetterCase.Upper:
      return value.toUpperCase();
    default:
      return assertNever(letterCase);
  }
}

export function buildFinalFileName(
  layer: LayerDescriptor,
  prefs: ExportPrefs,
  index: number,
  total: number,
  docName: string,
): string {
  var base = baseName(layer, prefs.naming, index, total);

  var layerName = layer.layer.name;
  var prefix = substituteTokens(prefs.naming.prefix || "", index, layerName, docName);
  var suffix = substituteTokens(prefs.naming.suffix || "", index, layerName, docName);

  var delimiter = prefs.naming.delimiter || "_";
  var parts: string[] = [];
  if (prefix.length > 0) parts.push(prefix);
  parts.push(base);
  if (suffix.length > 0) parts.push(suffix);
  var joined = parts.join(delimiter);

  var clean = makeValidFileName(joined, delimiter, false);
  return applyCase(clean, prefs.naming.letterCase);
}
