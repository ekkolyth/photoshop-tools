export function mergeTopGroups(doc: Document): void {
  var layerSets = doc.layerSets;
  var layerSetList: LayerSet[] = [];
  for (var i = 0; i < layerSets.length; i++) {
    var set = layerSets[i];
    if (set) {
      layerSetList.push(set);
    }
  }
  for (var j = 0; j < layerSetList.length; j++) {
    var layerSet = layerSetList[j];
    if (!layerSet) continue;
    if (layerSet.layers.length > 0) {
      var visible = layerSet.visible;
      var merged = layerSet.merge();
      merged.visible = visible;
    }
  }
}
