import { assertNever } from "@lib/assert";
import type { TgaPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import type { FormatPlugin } from "./types";

function bitsToResolution(bits: TgaPrefs["bitsPerPixel"]): TargaBitsPerPixels {
  switch (bits) {
    case 16:
      return TargaBitsPerPixels.SIXTEEN;
    case 24:
      return TargaBitsPerPixels.TWENTYFOUR;
    case 32:
      return TargaBitsPerPixels.THIRTYTWO;
    default:
      return assertNever(bits);
  }
}

export const tga: FormatPlugin<TgaPrefs> = {
  id: FormatId.Tga,
  fileExtension: ".tga",
  save: (file, prefs) => {
    var options = new TargaSaveOptions();
    options.resolution = bitsToResolution(prefs.bitsPerPixel);
    options.rleCompression = prefs.rleCompression;
    options.alphaChannels = prefs.bitsPerPixel === 32;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
