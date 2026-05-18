// `parent` is typed as the loose `object` in types-for-adobe because it can be
// either a Document or a LayerSet at runtime. We narrow by reading `typename`.
interface LayerLikeParent {
  typename?: string;
  visible: boolean;
  parent: object;
}

export function makeVisible(layer: ArtLayer | LayerSet): void {
  setVisible(layer, true);
}

export function makeInvisible(layer: ArtLayer | LayerSet): void {
  setVisible(layer, false);
}

export function setVisible(layer: ArtLayer | LayerSet, isVisible: boolean): void {
  layer.visible = isVisible;
  var current = layer.parent as unknown as LayerLikeParent | null;
  while (current && current.typename === "LayerSet") {
    if (!current.visible) {
      current.visible = isVisible;
    }
    current = current.parent as unknown as LayerLikeParent | null;
  }
}

export function isAdjustmentLayer(layer: ArtLayer | LayerSet): boolean {
  if ((layer as { typename?: string }).typename === "LayerSet") {
    return false;
  }
  switch ((layer as ArtLayer).kind) {
    case LayerKind.BRIGHTNESSCONTRAST:
    case LayerKind.CHANNELMIXER:
    case LayerKind.COLORBALANCE:
    case LayerKind.CURVES:
    case LayerKind.GRADIENTMAP:
    case LayerKind.HUESATURATION:
    case LayerKind.INVERSION:
    case LayerKind.LEVELS:
    case LayerKind.POSTERIZE:
    case LayerKind.SELECTIVECOLOR:
    case LayerKind.THRESHOLD:
      return true;
    default:
      return false;
  }
}
