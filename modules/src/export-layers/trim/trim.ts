import { TrimPrefType } from "@type/export-layers";

export interface TrimContext {
  mode: TrimPrefType;
  combinedBounds?: UnitRect;
}

export function applyTrim(doc: Document, ctx: TrimContext): void {
  switch (ctx.mode) {
    case TrimPrefType.DontTrim:
      return;
    case TrimPrefType.Individual:
    case TrimPrefType.IndividualUseTrim:
      doc.trim(TrimType.TRANSPARENT);
      return;
    case TrimPrefType.Combined:
      if (ctx.combinedBounds) {
        doc.crop(ctx.combinedBounds);
      } else {
        doc.trim(TrimType.TRANSPARENT);
      }
      return;
  }
}

export function computeCombinedBounds(_doc: Document, visibleLayers: ArtLayer[]): UnitRect {
  if (visibleLayers.length === 0) {
    throw new Error("computeCombinedBounds: no layers");
  }
  var first = visibleLayers[0];
  if (!first) {
    throw new Error("computeCombinedBounds: no layers");
  }
  var initial = first.bounds;
  var top = unitToPx(initial[0]);
  var left = unitToPx(initial[1]);
  var bottom = unitToPx(initial[2]);
  var right = unitToPx(initial[3]);

  for (var i = 1; i < visibleLayers.length; i++) {
    var layer = visibleLayers[i];
    if (!layer) continue;
    var bounds = layer.bounds;
    var lt = unitToPx(bounds[0]);
    var ll = unitToPx(bounds[1]);
    var lb = unitToPx(bounds[2]);
    var lr = unitToPx(bounds[3]);
    if (lt < top) top = lt;
    if (ll < left) left = ll;
    if (lb > bottom) bottom = lb;
    if (lr > right) right = lr;
  }

  return [
    new UnitValue(top, "px"),
    new UnitValue(left, "px"),
    new UnitValue(bottom, "px"),
    new UnitValue(right, "px"),
  ];
}

function unitToPx(value: UnitValue | number): number {
  if (typeof value === "number") return value;
  // types-for-adobe declares as() as UnitValue, but at runtime in Photoshop
  // .as("px") returns the numeric value in px. Use .value as a stable shim.
  var converted = value.as("px");
  return typeof converted === "number" ? converted : converted.value;
}
