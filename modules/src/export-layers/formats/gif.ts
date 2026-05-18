import { assertNever } from "@lib/assert";
import type { GifPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import { matteToMatteType } from "./matte";
import type { FormatPlugin } from "./types";

function colorReductionToPalette(index: GifPrefs["colorReduction"]): PaletteType {
  switch (index) {
    case 0:
      return PaletteType.LOCALPERCEPTUAL;
    case 1:
      return PaletteType.LOCALSELECTIVE;
    case 2:
      return PaletteType.LOCALADAPTIVE;
    case 3:
      return PaletteType.WEBPALETTE;
    case 4:
      return PaletteType.EXACT;
    case 5:
      return PaletteType.MACOSPALETTE;
    default:
      return assertNever(index);
  }
}

function ditherToEnum(index: GifPrefs["dither"]): Dither {
  switch (index) {
    case 0:
      return Dither.NONE;
    case 1:
      return Dither.DIFFUSION;
    case 2:
      return Dither.PATTERN;
    case 3:
      return Dither.NOISE;
    default:
      return assertNever(index);
  }
}

export const gif: FormatPlugin<GifPrefs> = {
  id: FormatId.Gif,
  fileExtension: ".gif",
  save: (file, prefs) => {
    var options = new GIFSaveOptions();
    options.palette = colorReductionToPalette(prefs.colorReduction);
    options.colors = prefs.colorCount;
    options.dither = ditherToEnum(prefs.dither);
    options.ditherAmount = prefs.ditherAmount;
    options.transparency = prefs.transparency;
    options.matte = matteToMatteType(prefs.matte);
    options.interlaced = false;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
