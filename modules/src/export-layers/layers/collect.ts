import type { LayerDescriptor } from "@type/export-layers";
import { getParentTree } from "./parents";
import { isAdjustmentLayer } from "./visibility";

export interface CollectOptions {
  visibleOnly: boolean;
  ignorePrefix: string;
  onProgress?: (current: number, total: number) => void;
}

export function collectLayers(doc: Document, options: CollectOptions): LayerDescriptor[] {
  var result: LayerDescriptor[] = [];
  var total = countLayers(doc);
  var visited = { count: 0 };
  walk(doc.layers, options, result, visited, total);
  return result;
}

export function countLayers(doc: Document): number {
  return walkCount(doc.layers);
}

function walk(
  collection: Layers,
  options: CollectOptions,
  result: LayerDescriptor[],
  visited: { count: number },
  total: number,
): void {
  var length = collection.length;
  for (var i = 0; i < length; i++) {
    var layer = collection[i] as ArtLayer | LayerSet | undefined;
    if (!layer) continue;

    var name = layer.name;
    var isGroup = (layer as { typename?: string }).typename === "LayerSet";
    var originallyVisible = layer.visible;
    var startsWithIgnore =
      options.ignorePrefix.length > 0 && name.indexOf(options.ignorePrefix) === 0;

    visited.count++;
    if (options.onProgress) {
      options.onProgress(visited.count, total);
    }

    if (startsWithIgnore) {
      continue;
    }

    if (options.visibleOnly && !originallyVisible) {
      continue;
    }

    if (isGroup) {
      walk((layer as LayerSet).layers, options, result, visited, total);
      continue;
    }

    var isAdj = isAdjustmentLayer(layer);
    result.push({
      layer: layer,
      isGroup: false,
      isAdjustment: isAdj,
      parents: getParentTree(layer),
      originallyVisible: originallyVisible,
    });
  }
}

function walkCount(collection: Layers): number {
  var count = 0;
  var length = collection.length;
  for (var i = 0; i < length; i++) {
    var layer = collection[i] as ArtLayer | LayerSet | undefined;
    if (!layer) continue;
    count++;
    if ((layer as { typename?: string }).typename === "LayerSet") {
      count += walkCount((layer as LayerSet).layers);
    }
  }
  return count;
}
