// `parent` is typed as the loose `object` in types-for-adobe because it can be
// either a Document or a LayerSet at runtime. We narrow by reading `typename`.
interface LayerLikeParent {
  typename?: string;
  name: string;
  parent: object;
}

export function getParentTree(layer: ArtLayer | LayerSet): LayerSet[] {
  var parents: LayerSet[] = [];
  var current = layer.parent as unknown as LayerLikeParent | null;
  while (current && current.typename === "LayerSet") {
    parents.push(current as unknown as LayerSet);
    current = current.parent as unknown as LayerLikeParent | null;
  }
  return parents;
}

export function getFullGroupName(parents: LayerSet[], delimiter: string): string {
  // root-most first when joining
  var names: string[] = [];
  for (var i = parents.length - 1; i >= 0; i--) {
    var parent = parents[i];
    if (parent) {
      names.push(parent.name);
    }
  }
  return names.join(delimiter);
}
