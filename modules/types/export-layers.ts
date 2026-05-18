// All enums use string-literal unions so the runtime objects can be small.
// The legacy `.jsx` used numeric IDs (1, 2, 3…); ports convert at the boundary
// (settings serialization, dialog index → enum) so the on-disk format stays
// compatible with the upstream script's saved settings.

export const FileNameType = {
  AsLayers: "asLayers",
  IndexAsc: "indexAsc",
  IndexDesc: "indexDesc",
  AsLayersNoExt: "asLayersNoExt",
  AsLayersWithGroup: "asLayersWithGroup",
} as const;
export type FileNameType = (typeof FileNameType)[keyof typeof FileNameType];

export const LetterCase = {
  Keep: "keep",
  Lower: "lower",
  Upper: "upper",
} as const;
export type LetterCase = (typeof LetterCase)[keyof typeof LetterCase];

export const TrimPrefType = {
  DontTrim: "dontTrim",
  Individual: "individual",
  IndividualUseTrim: "individualUseTrim",
  Combined: "combined",
} as const;
export type TrimPrefType = (typeof TrimPrefType)[keyof typeof TrimPrefType];

export const ExportLayerTarget = {
  AllLayers: "allLayers",
  SelectedLayers: "selectedLayers",
} as const;
export type ExportLayerTarget = (typeof ExportLayerTarget)[keyof typeof ExportLayerTarget];

export const Matte = {
  None: "none",
  White: "white",
  Black: "black",
  Gray: "gray",
  BackgroundColor: "background",
  ForegroundColor: "foreground",
  NetscapeGray: "netscapeGray",
} as const;
export type Matte = (typeof Matte)[keyof typeof Matte];

export const FormatId = {
  Png24: "PNG-24",
  Png8: "PNG-8",
  Jpg: "JPG",
  Psd: "PSD",
  Tga: "TGA",
  Bmp: "BMP",
  Gif: "GIF",
  Pdf: "PDF",
  Tiff: "TIFF",
} as const;
export type FormatId = (typeof FormatId)[keyof typeof FormatId];

// Per-format pref subsets — port shapes from the legacy `Formats` object
// (legacy lines ~114–340). Each interface is the user-configurable subset; the
// FormatRegistry module in Task 12+ converts these into native Photoshop
// SaveOptions instances.
export interface Png24Prefs {
  interlaced: boolean;
  transparency: boolean;
  matte: Matte;
}
export interface Png8Prefs {
  colorReduction: 0 | 1 | 2 | 3 | 4 | 5; // PERCEPTUAL, SELECTIVE, ADAPTIVE, RESTRICTIVE, CUSTOM, BLACKWHITE per legacy
  colorCount: number; // 2..256
  dither: 0 | 1 | 2 | 3; // NONE, DIFFUSION, PATTERN, NOISE
  ditherAmount: number; // 0..100
  transparency: boolean;
  matte: Matte;
}
export interface JpgPrefs {
  quality: number; // 0..12 per legacy
  matte: Matte;
}
export interface PsdPrefs {
  maximizeCompatibility: boolean;
}
export interface TgaPrefs {
  bitsPerPixel: 16 | 24 | 32;
  rleCompression: boolean;
}
export interface BmpPrefs {
  bitsPerPixel: 16 | 24 | 32;
  rleCompression: boolean;
  flipRowOrder: boolean;
}
export interface GifPrefs {
  colorReduction: 0 | 1 | 2 | 3 | 4 | 5;
  colorCount: number;
  dither: 0 | 1 | 2 | 3;
  ditherAmount: number;
  transparency: boolean;
  matte: Matte;
}
export interface PdfPrefs {
  preserveEditing: boolean;
  jpegQuality: number; // 0..12
}
export interface TiffPrefs {
  compression: "none" | "lzw" | "zip" | "jpeg";
  layers: boolean;
}

export type FormatPrefs =
  | { id: typeof FormatId.Png24; prefs: Png24Prefs }
  | { id: typeof FormatId.Png8; prefs: Png8Prefs }
  | { id: typeof FormatId.Jpg; prefs: JpgPrefs }
  | { id: typeof FormatId.Psd; prefs: PsdPrefs }
  | { id: typeof FormatId.Tga; prefs: TgaPrefs }
  | { id: typeof FormatId.Bmp; prefs: BmpPrefs }
  | { id: typeof FormatId.Gif; prefs: GifPrefs }
  | { id: typeof FormatId.Pdf; prefs: PdfPrefs }
  | { id: typeof FormatId.Tiff; prefs: TiffPrefs };

export interface NamingPrefs {
  fileNameType: FileNameType;
  letterCase: LetterCase;
  prefix: string;
  suffix: string;
  delimiter: string;
  groupsAsSubfolders: boolean;
  startIndex: number;
  indexPadding: number;
}

export interface ExportPrefs {
  destination: string;
  target: ExportLayerTarget;
  visibleOnly: boolean;
  ignoreLayersStartingWith: string; // e.g. "_" — skip layers/groups whose name starts with this
  trim: TrimPrefType;
  format: FormatPrefs;
  naming: NamingPrefs;
  overwrite: boolean;
}

export interface LayerDescriptor {
  layer: ArtLayer | LayerSet; // the live Photoshop object
  isGroup: boolean;
  isAdjustment: boolean;
  parents: LayerSet[]; // root-most last
  originallyVisible: boolean;
}
