import {
  ExportLayerTarget,
  type ExportPrefs,
  FileNameType,
  FormatId,
  LetterCase,
  Matte,
  TrimPrefType,
} from "@type/export-layers";

export const DEFAULT_PREFS: ExportPrefs = {
  destination: "",
  target: ExportLayerTarget.AllLayers,
  visibleOnly: false,
  ignoreLayersStartingWith: "!",
  trim: TrimPrefType.DontTrim,
  format: {
    id: FormatId.Png24,
    prefs: { interlaced: false, transparency: true, matte: Matte.None },
  },
  naming: {
    fileNameType: FileNameType.AsLayersNoExt,
    letterCase: LetterCase.Lower,
    prefix: "{ii}",
    suffix: "",
    delimiter: "_",
    groupsAsSubfolders: false,
    startIndex: 0,
    indexPadding: 0,
  },
  overwrite: false,
};
