import type { PsdPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import type { FormatPlugin } from "./types";

// types-for-adobe does not declare `maximizeCompatibility` on
// PhotoshopSaveOptions even though the runtime accepts it. Use a structural
// extension so we keep type safety on the rest of the options surface.
interface PhotoshopSaveOptionsWithCompat extends PhotoshopSaveOptions {
  maximizeCompatibility: boolean;
}

export const psd: FormatPlugin<PsdPrefs> = {
  id: FormatId.Psd,
  fileExtension: ".psd",
  save: (file, prefs) => {
    var options = new PhotoshopSaveOptions() as PhotoshopSaveOptionsWithCompat;
    options.layers = false;
    options.maximizeCompatibility = prefs.maximizeCompatibility;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
