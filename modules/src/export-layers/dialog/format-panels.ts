// Per-format dialog panel population, tab selection, and event wiring.

import { type ExportPrefs, FormatId, type FormatPrefs, Matte } from "@type/export-layers";
import {
  get,
  type ScriptUICheckbox,
  type ScriptUIDropDown,
  type ScriptUISlider,
  type ScriptUITabbedPanel,
  type ScriptUIWindow,
  setCheckbox,
  setDropdown,
  setGroupEnabled,
  setLabel,
  setSlider,
  setText,
} from "./scriptui";

function matteIndex(value: Matte): number {
  switch (value) {
    case Matte.White:
      return 0;
    case Matte.Black:
      return 1;
    case Matte.Gray:
      return 2;
    case Matte.None:
      return 3;
    case Matte.BackgroundColor:
      return 4;
    case Matte.ForegroundColor:
      return 5;
    case Matte.NetscapeGray:
      return 2;
    default:
      return 0;
  }
}

function formatTabName(id: FormatId): string {
  switch (id) {
    case FormatId.Png24:
      return "tabPng24";
    case FormatId.Png8:
      return "tabPng8";
    case FormatId.Jpg:
      return "tabJpg";
    case FormatId.Tiff:
      return "tabTif";
    case FormatId.Pdf:
      return "tabPdf";
    case FormatId.Tga:
      return "tabTga";
    case FormatId.Bmp:
      return "tabBmp";
    case FormatId.Psd:
      return "PSD";
    case FormatId.Gif:
      return "tabPng24"; // no GIF tab; fall back to PNG-24
    default:
      return "tabPng24";
  }
}

function populatePng24(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Png24) return;
  setDropdown(win, "ddPng24Matte", matteIndex(prefs.prefs.matte));
  setGroupEnabled(win, "grpPng24Matte", !prefs.prefs.transparency);
  setCheckbox(win, "cbPng24Transparency", prefs.prefs.transparency);
  setCheckbox(win, "cbPng24Interlaced", prefs.prefs.interlaced);
}

function populatePng8(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Png8) return;
  setDropdown(win, "ddPng8ColorReduction", prefs.prefs.colorReduction);
  setText(win, "txtPng8NumberofColors", "" + prefs.prefs.colorCount);
  setDropdown(win, "ddPng8Dither", prefs.prefs.dither);
  setGroupEnabled(win, "grpPng8DitherSlider", prefs.prefs.dither === 1);
  setSlider(win, "sldrPng8Dither", prefs.prefs.ditherAmount);
  setLabel(win, "lblPng8DitherValue", prefs.prefs.ditherAmount + "%");
  setDropdown(win, "ddPng8Matte", matteIndex(prefs.prefs.matte));
  get<ScriptUIDropDown>(win, "ddPng8Matte").enabled = !prefs.prefs.transparency;
  setCheckbox(win, "cbPng8Transparency", prefs.prefs.transparency);
  setGroupEnabled(win, "grpPng8TransparencyDither", prefs.prefs.transparency);
}

function populateJpg(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Jpg) return;
  var sliderPct = Math.round((prefs.prefs.quality / 12) * 100);
  setSlider(win, "sldrJpgQuality", sliderPct);
  setLabel(win, "lblJpgQualityValue", "" + sliderPct);
  setDropdown(win, "ddJpgMatte", matteIndex(prefs.prefs.matte));
}

function populateTiff(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Tiff) return;
  var encMap: Record<string, number> = { none: 0, lzw: 1, zip: 2, jpeg: 3 };
  var idx = encMap[prefs.prefs.compression];
  setDropdown(win, "ddTifEncoding", typeof idx === "number" ? idx : 0);
  setGroupEnabled(win, "grpTifQuality", prefs.prefs.compression === "jpeg");
}

function populatePdf(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Pdf) return;
  var sliderPct = Math.round((prefs.prefs.jpegQuality / 12) * 100);
  setSlider(win, "sldrPdfQuality", sliderPct);
  setLabel(win, "lblPdfQualityValue", "" + sliderPct);
}

function populateTga(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Tga) return;
  var depths: Record<number, number> = { 16: 0, 24: 1, 32: 2 };
  setDropdown(win, "ddTgaDepth", depths[prefs.prefs.bitsPerPixel] ?? 1);
  setCheckbox(win, "cbTgaWithAlpha", false);
  setCheckbox(win, "cbTgaRleCompression", prefs.prefs.rleCompression);
}

function populateBmp(win: ScriptUIWindow, prefs: FormatPrefs): void {
  if (prefs.id !== FormatId.Bmp) return;
  var depths: Record<number, number> = { 24: 0, 32: 1, 16: 2 };
  setDropdown(win, "ddBmpDepth", depths[prefs.prefs.bitsPerPixel] ?? 0);
  setCheckbox(win, "cbBmpRleCompression", prefs.prefs.rleCompression);
  setCheckbox(win, "cbBmpFlipRowOrder", prefs.prefs.flipRowOrder);
}

function selectFormatTab(win: ScriptUIWindow, id: FormatId): void {
  var tabPanel = get<ScriptUITabbedPanel>(win, "tabpnlExportOptions");
  var targetName = formatTabName(id);
  for (var i = 0; i < tabPanel.children.length; i++) {
    var child = tabPanel.children[i];
    if (child && child.properties.name === targetName) {
      tabPanel.selection = i;
      return;
    }
  }
}

export function populateFormat(win: ScriptUIWindow, initial: ExportPrefs): void {
  selectFormatTab(win, initial.format.id);
  populatePng24(win, initial.format);
  populatePng8(win, initial.format);
  populateJpg(win, initial.format);
  populateTiff(win, initial.format);
  populatePdf(win, initial.format);
  populateTga(win, initial.format);
  populateBmp(win, initial.format);
}

function wirePng24Transparency(win: ScriptUIWindow): void {
  var cb = get<ScriptUICheckbox>(win, "cbPng24Transparency");
  cb.onClick = () => {
    setGroupEnabled(win, "grpPng24Matte", !cb.value);
  };
}

function wirePng8Dither(win: ScriptUIWindow): void {
  var dd = get<ScriptUIDropDown>(win, "ddPng8Dither");
  dd.onChange = () => {
    var sel = dd.selection;
    var idx = typeof sel === "object" && sel !== null ? sel.index : 0;
    setGroupEnabled(win, "grpPng8DitherSlider", idx === 1);
  };
  var slider = get<ScriptUISlider>(win, "sldrPng8Dither");
  slider.onChanging = () => {
    slider.value = Math.floor(slider.value);
    setLabel(win, "lblPng8DitherValue", slider.value + "%");
  };
}

function wirePng8Transparency(win: ScriptUIWindow): void {
  var cb = get<ScriptUICheckbox>(win, "cbPng8Transparency");
  cb.onClick = () => {
    setGroupEnabled(win, "grpPng8TransparencyDither", cb.value);
    get<ScriptUIDropDown>(win, "ddPng8Matte").enabled = !cb.value;
  };
}

function wireJpgSlider(win: ScriptUIWindow): void {
  var slider = get<ScriptUISlider>(win, "sldrJpgQuality");
  slider.onChanging = () => {
    slider.value = Math.floor(slider.value);
    setLabel(win, "lblJpgQualityValue", "" + slider.value);
  };
}

function wireTifEncoding(win: ScriptUIWindow): void {
  var dd = get<ScriptUIDropDown>(win, "ddTifEncoding");
  dd.onChange = () => {
    var sel = dd.selection;
    var idx = typeof sel === "object" && sel !== null ? sel.index : 0;
    setGroupEnabled(win, "grpTifQuality", idx === 3);
  };
  var slider = get<ScriptUISlider>(win, "sldrTifQuality");
  slider.onChanging = () => {
    slider.value = Math.floor(slider.value);
    setLabel(win, "lblTifQualityValue", "" + slider.value);
  };
}

function wirePdfSlider(win: ScriptUIWindow): void {
  var slider = get<ScriptUISlider>(win, "sldrPdfQuality");
  slider.onChanging = () => {
    slider.value = Math.floor(slider.value);
    setLabel(win, "lblPdfQualityValue", "" + slider.value);
  };
}

export function wireFormatToggles(win: ScriptUIWindow): void {
  wirePng24Transparency(win);
  wirePng8Dither(win);
  wirePng8Transparency(win);
  wireJpgSlider(win);
  wireTifEncoding(win);
  wirePdfSlider(win);
}
