import { ensureDir } from "@lib/fs";
import type { LayerDescriptor } from "@type/export-layers";
import { makeFolderName } from "../naming/folder-name";

export function createFolder(path: string): Folder {
  return ensureDir(path);
}

export function createUniqueFolders(
  destination: string,
  layers: LayerDescriptor[],
  delimiter: string,
): { [groupName: string]: Folder } {
  var result: { [groupName: string]: Folder } = {};
  for (var i = 0; i < layers.length; i++) {
    var descriptor = layers[i];
    if (!descriptor) continue;
    if (descriptor.parents.length === 0) continue;
    var topGroup = descriptor.parents[descriptor.parents.length - 1];
    if (!topGroup) continue;
    var name = makeFolderName(topGroup, delimiter);
    if (result[name]) continue;
    result[name] = createFolder(destination + "/" + name);
  }
  return result;
}
