import type { LayerDescriptor } from "@type/export-layers";

export function mockLayer(name: string, parents: string[] = []): LayerDescriptor {
  return {
    layer: { name } as unknown as ArtLayer,
    isGroup: false,
    isAdjustment: false,
    parents: parents.map((parentName) => ({ name: parentName }) as unknown as LayerSet),
    originallyVisible: true,
  };
}
