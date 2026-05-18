import { assertNever } from "@lib/assert";
import type { BmpPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import type { FormatPlugin } from "./types";

function bitsToDepth(bits: BmpPrefs["bitsPerPixel"]): BMPDepthType {
  switch (bits) {
    case 16:
      return BMPDepthType.SIXTEEN;
    case 24:
      return BMPDepthType.TWENTYFOUR;
    case 32:
      return BMPDepthType.THIRTYTWO;
    default:
      return assertNever(bits);
  }
}

export const bmp: FormatPlugin<BmpPrefs> = {
  id: FormatId.Bmp,
  fileExtension: ".bmp",
  save: (file, prefs) => {
    var options = new BMPSaveOptions();
    options.osType = OperatingSystem.WINDOWS;
    options.depth = bitsToDepth(prefs.bitsPerPixel);
    options.rleCompression = prefs.rleCompression;
    options.flipRowOrder = prefs.flipRowOrder;
    options.alphaChannels = prefs.bitsPerPixel === 32;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
