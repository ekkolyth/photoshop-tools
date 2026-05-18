// Read dialog controls into ExportPrefs. Index-based dropdowns are mapped to
// string-literal enums via small lookup tables kept local to this module.

import {
  type BmpPrefs,
  ExportLayerTarget,
  type ExportPrefs,
  FileNameType,
  FormatId,
  type FormatPrefs,
  type JpgPrefs,
  LetterCase,
  Matte,
  type PdfPrefs,
  type Png8Prefs,
  type Png24Prefs,
  type PsdPrefs,
  type TgaPrefs,
  type TiffPrefs,
  TrimPrefType,
} from "@type/export-layers";

// ScriptUI's _Control type from types-for-adobe is intentionally minimal. The
// dialog produced from our resource string exposes typed properties on each
// control kind; narrow via these shapes when reading values.
interface ScriptUICheckbox {
  value: boolean;
}
interface ScriptUIEditText {
  text: string;
}
interface ScriptUIRadioButton {
  value: boolean;
}
interface ScriptUISlider {
  value: number;
}
interface ScriptUIDropDown {
  selection: { index: number } | null;
}
interface ScriptUITabbedPanel {
  selection: { properties: { name: string } } | null;
}
interface ScriptUIWindow {
  findElement(name: string): unknown;
}

function getCheckbox(win: ScriptUIWindow, name: string): boolean {
  return (win.findElement(name) as ScriptUICheckbox).value;
}

function getText(win: ScriptUIWindow, name: string): string {
  return (win.findElement(name) as ScriptUIEditText).text;
}

function getRadio(win: ScriptUIWindow, name: string): boolean {
  return (win.findElement(name) as ScriptUIRadioButton).value;
}

function getSliderInt(win: ScriptUIWindow, name: string): number {
  return Math.floor((win.findElement(name) as ScriptUISlider).value);
}

function getDropdownIndex(win: ScriptUIWindow, name: string): number {
  var sel = (win.findElement(name) as ScriptUIDropDown).selection;
  return sel ? sel.index : 0;
}

function parseIntOr(text: string, fallback: number): number {
  var num = parseInt(text, 10);
  // ExtendScript is ES3 — Number.isNaN doesn't exist
  // biome-ignore lint/suspicious/noGlobalIsNan: ES5 target
  return isNaN(num) ? fallback : num;
}

// Index→enum tables — order matches the dialog item arrays in construct.ts.
var FILENAME_BY_INDEX: ReadonlyArray<FileNameType> = [
  FileNameType.AsLayersNoExt, // "Use layer name (strip extension)"
  FileNameType.AsLayers, // "Use layer name (keep extension)"
  FileNameType.AsLayersWithGroup, // "Use layer and parent group names"
  FileNameType.IndexDesc, // "Use index descending"
  FileNameType.IndexAsc, // "Use index ascending"
];

var LETTER_CASE_BY_INDEX: ReadonlyArray<LetterCase> = [
  LetterCase.Keep,
  LetterCase.Lower,
  LetterCase.Upper,
];

// Dropdown index 0..2 maps to Individual / IndividualUseTrim / Combined.
// DontTrim is selected by unchecking the cbTrim checkbox.
var TRIM_BY_INDEX: ReadonlyArray<TrimPrefType> = [
  TrimPrefType.Individual,
  TrimPrefType.IndividualUseTrim,
  TrimPrefType.Combined,
];

// Matte dropdown items: White, Black, Gray, '-', Background, Foreground
var MATTE_BY_INDEX: ReadonlyArray<Matte> = [
  Matte.White,
  Matte.Black,
  Matte.Gray,
  Matte.None,
  Matte.BackgroundColor,
  Matte.ForegroundColor,
];

// Tab name → FormatId. The resource string assigns these as control names.
var FORMAT_BY_TAB: Record<string, FormatId> = {
  tabPng24: FormatId.Png24,
  tabPng8: FormatId.Png8,
  tabJpg: FormatId.Jpg,
  tabTif: FormatId.Tiff,
  tabPdf: FormatId.Pdf,
  tabTga: FormatId.Tga,
  tabBmp: FormatId.Bmp,
  PSD: FormatId.Psd,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function indexOr<T>(table: ReadonlyArray<T>, idx: number, fallback: T): T {
  return idx >= 0 && idx < table.length ? (table[idx] as T) : fallback;
}

function readActiveFormatId(win: ScriptUIWindow): FormatId {
  var tab = (win.findElement("tabpnlExportOptions") as ScriptUITabbedPanel).selection;
  if (!tab) return FormatId.Png24;
  var mapped = FORMAT_BY_TAB[tab.properties.name];
  return mapped ? mapped : FormatId.Png24;
}

function readPng24(win: ScriptUIWindow): Png24Prefs {
  return {
    interlaced: getCheckbox(win, "cbPng24Interlaced"),
    transparency: getCheckbox(win, "cbPng24Transparency"),
    matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddPng24Matte"), Matte.White),
  };
}

function readPng8(win: ScriptUIWindow): Png8Prefs {
  return {
    colorReduction: clamp(
      getDropdownIndex(win, "ddPng8ColorReduction"),
      0,
      5,
    ) as Png8Prefs["colorReduction"],
    colorCount: clamp(parseIntOr(getText(win, "txtPng8NumberofColors"), 256), 2, 256),
    dither: clamp(getDropdownIndex(win, "ddPng8Dither"), 0, 3) as Png8Prefs["dither"],
    ditherAmount: clamp(getSliderInt(win, "sldrPng8Dither"), 0, 100),
    transparency: getCheckbox(win, "cbPng8Transparency"),
    matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddPng8Matte"), Matte.White),
  };
}

function readJpg(win: ScriptUIWindow): JpgPrefs {
  var slider = getSliderInt(win, "sldrJpgQuality");
  return {
    quality: clamp(Math.round((slider * 12) / 100), 0, 12),
    matte: indexOr(MATTE_BY_INDEX, getDropdownIndex(win, "ddJpgMatte"), Matte.White),
  };
}

function readPsd(_win: ScriptUIWindow): PsdPrefs {
  // PSD tab has no controls in the legacy dialog.
  return { maximizeCompatibility: true };
}

function readTga(win: ScriptUIWindow): TgaPrefs {
  var depths: ReadonlyArray<TgaPrefs["bitsPerPixel"]> = [16, 24, 32];
  return {
    bitsPerPixel: indexOr(depths, getDropdownIndex(win, "ddTgaDepth"), 24),
    rleCompression: getCheckbox(win, "cbTgaRleCompression"),
  };
}

function readBmp(win: ScriptUIWindow): BmpPrefs {
  // BMP dialog items: 24, 32, 16, 16, 16 — collapse 16-bit variants to 16.
  var depths: ReadonlyArray<BmpPrefs["bitsPerPixel"]> = [24, 32, 16, 16, 16];
  return {
    bitsPerPixel: indexOr(depths, getDropdownIndex(win, "ddBmpDepth"), 24),
    rleCompression: getCheckbox(win, "cbBmpRleCompression"),
    flipRowOrder: getCheckbox(win, "cbBmpFlipRowOrder"),
  };
}

function readPdf(win: ScriptUIWindow): PdfPrefs {
  var slider = getSliderInt(win, "sldrPdfQuality");
  return {
    preserveEditing: false,
    jpegQuality: clamp(Math.round((slider * 12) / 100), 0, 12),
  };
}

function readTiff(win: ScriptUIWindow): TiffPrefs {
  var encodings: ReadonlyArray<TiffPrefs["compression"]> = ["none", "lzw", "zip", "jpeg"];
  return {
    compression: indexOr(encodings, getDropdownIndex(win, "ddTifEncoding"), "none"),
    layers: false,
  };
}

function readFormatPrefs(win: ScriptUIWindow, id: FormatId): FormatPrefs {
  switch (id) {
    case FormatId.Png24:
      return { id: FormatId.Png24, prefs: readPng24(win) };
    case FormatId.Png8:
      return { id: FormatId.Png8, prefs: readPng8(win) };
    case FormatId.Jpg:
      return { id: FormatId.Jpg, prefs: readJpg(win) };
    case FormatId.Psd:
      return { id: FormatId.Psd, prefs: readPsd(win) };
    case FormatId.Tga:
      return { id: FormatId.Tga, prefs: readTga(win) };
    case FormatId.Bmp:
      return { id: FormatId.Bmp, prefs: readBmp(win) };
    case FormatId.Pdf:
      return { id: FormatId.Pdf, prefs: readPdf(win) };
    case FormatId.Tiff:
      return { id: FormatId.Tiff, prefs: readTiff(win) };
    case FormatId.Gif:
      // GIF has no tab — fall back to PNG-24.
      return { id: FormatId.Png24, prefs: readPng24(win) };
    default:
      return { id: FormatId.Png24, prefs: readPng24(win) };
  }
}

export function readDialogFields(win: Window): ExportPrefs {
  var w = win as unknown as ScriptUIWindow;

  var target = getRadio(w, "radioSelected")
    ? ExportLayerTarget.SelectedLayers
    : ExportLayerTarget.AllLayers;

  var trim: TrimPrefType = getCheckbox(w, "cbTrim")
    ? indexOr(TRIM_BY_INDEX, getDropdownIndex(w, "ddTrim"), TrimPrefType.Individual)
    : TrimPrefType.DontTrim;

  var formatId = readActiveFormatId(w);

  return {
    destination: getText(w, "txtDestination"),
    target: target,
    visibleOnly: getCheckbox(w, "cbVisibleOnly"),
    ignoreLayersStartingWith: getCheckbox(w, "cbIgnorePrefix") ? getText(w, "txtIgnorePrefix") : "",
    trim: trim,
    format: readFormatPrefs(w, formatId),
    naming: {
      fileNameType: indexOr(
        FILENAME_BY_INDEX,
        getDropdownIndex(w, "ddNameAs"),
        FileNameType.AsLayersNoExt,
      ),
      letterCase: indexOr(
        LETTER_CASE_BY_INDEX,
        getDropdownIndex(w, "ddLetterCasing"),
        LetterCase.Keep,
      ),
      prefix: getText(w, "txtPrefix"),
      suffix: getText(w, "txtSuffix"),
      delimiter: getCheckbox(w, "cbDelimiter") ? getText(w, "txtDelimiter") : "_",
      groupsAsSubfolders: getCheckbox(w, "cbGroupsAsFolders"),
      startIndex: 0,
      indexPadding: 0,
    },
    overwrite: getCheckbox(w, "cbOverwriteFiles"),
  };
}
