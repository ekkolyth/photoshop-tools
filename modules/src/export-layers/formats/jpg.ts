import type { JpgPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import { matteToMatteType } from "./matte";
import type { FormatPlugin } from "./types";

export const jpg: FormatPlugin<JpgPrefs> = {
  id: FormatId.Jpg,
  fileExtension: ".jpg",
  save: (file, prefs) => {
    var options = new JPEGSaveOptions();
    options.quality = prefs.quality;
    options.matte = matteToMatteType(prefs.matte);
    options.formatOptions = FormatOptions.STANDARDBASELINE;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
