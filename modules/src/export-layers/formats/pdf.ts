import type { PdfPrefs } from "@type/export-layers";
import { FormatId } from "@type/export-layers";
import type { FormatPlugin } from "./types";

export const pdf: FormatPlugin<PdfPrefs> = {
  id: FormatId.Pdf,
  fileExtension: ".pdf",
  save: (file, prefs) => {
    var options = new PDFSaveOptions();
    options.preserveEditing = prefs.preserveEditing;
    options.jpegQuality = prefs.jpegQuality;
    options.encoding = PDFEncoding.JPEG;
    options.layers = false;
    options.embedThumbnail = false;
    options.optimizeForWeb = true;
    options.view = false;
    app.activeDocument.saveAs(file, options, true, Extension.LOWERCASE);
  },
};
