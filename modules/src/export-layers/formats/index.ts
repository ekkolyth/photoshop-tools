import { assertNever } from "@lib/assert";
import { FormatId, type FormatPrefs } from "@type/export-layers";
import { bmp } from "./bmp";
import { gif } from "./gif";
import { jpg } from "./jpg";
import { pdf } from "./pdf";
import { png8 } from "./png8";
import { png24 } from "./png24";
import { psd } from "./psd";
import { tga } from "./tga";
import { tiff } from "./tiff";

export function saveFor(formatPrefs: FormatPrefs, file: File): void {
  switch (formatPrefs.id) {
    case FormatId.Png24:
      png24.save(file, formatPrefs.prefs);
      return;
    case FormatId.Png8:
      png8.save(file, formatPrefs.prefs);
      return;
    case FormatId.Jpg:
      jpg.save(file, formatPrefs.prefs);
      return;
    case FormatId.Psd:
      psd.save(file, formatPrefs.prefs);
      return;
    case FormatId.Tga:
      tga.save(file, formatPrefs.prefs);
      return;
    case FormatId.Bmp:
      bmp.save(file, formatPrefs.prefs);
      return;
    case FormatId.Gif:
      gif.save(file, formatPrefs.prefs);
      return;
    case FormatId.Pdf:
      pdf.save(file, formatPrefs.prefs);
      return;
    case FormatId.Tiff:
      tiff.save(file, formatPrefs.prefs);
      return;
    default:
      assertNever(formatPrefs);
  }
}

export function extensionFor(formatId: FormatId): string {
  switch (formatId) {
    case FormatId.Png24:
      return png24.fileExtension;
    case FormatId.Png8:
      return png8.fileExtension;
    case FormatId.Jpg:
      return jpg.fileExtension;
    case FormatId.Psd:
      return psd.fileExtension;
    case FormatId.Tga:
      return tga.fileExtension;
    case FormatId.Bmp:
      return bmp.fileExtension;
    case FormatId.Gif:
      return gif.fileExtension;
    case FormatId.Pdf:
      return pdf.fileExtension;
    case FormatId.Tiff:
      return tiff.fileExtension;
    default:
      return assertNever(formatId);
  }
}
