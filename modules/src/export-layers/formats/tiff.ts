import { assertNever } from "@lib/assert";
import type { TiffPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import type { FormatPlugin } from "./types";

function compressionToEncoding(compression: TiffPrefs["compression"]): TIFFEncoding {
  switch (compression) {
    case "none":
      return TIFFEncoding.NONE;
    case "lzw":
      return TIFFEncoding.TIFFLZW;
    case "zip":
      return TIFFEncoding.TIFFZIP;
    case "jpeg":
      return TIFFEncoding.JPEG;
    default:
      return assertNever(compression);
  }
}

export const tiff: FormatPlugin<TiffPrefs> = {
  id: FormatId.Tiff,
  fileExtension: ".tif",
  save: (file, prefs) => {
    var options = new TiffSaveOptions();
    options.imageCompression = compressionToEncoding(prefs.compression);
    options.layers = prefs.layers;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
