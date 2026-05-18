// Main dialog presenter. Builds the ScriptUI window imperatively, populates
// controls from `initial`, wires event handlers, and returns the user's
// choices (or null on cancel).

import {
  ExportLayerTarget,
  type ExportPrefs,
  FileNameType,
  LetterCase,
  TrimPrefType,
} from "@type/export-layers";
import { buildDialog } from "./construct";
import { readDialogFields } from "./fields";
import { populateFormat, wireFormatToggles } from "./format-panels";
import {
  get,
  type ScriptUIButton,
  type ScriptUICheckbox,
  type ScriptUIDropDown,
  type ScriptUIEditText,
  type ScriptUIRadioButton,
  type ScriptUIWindow,
  setCheckbox,
  setDropdown,
  setText,
} from "./scriptui";

function fileNameTypeIndex(value: FileNameType): number {
  switch (value) {
    case FileNameType.AsLayersNoExt:
      return 0;
    case FileNameType.AsLayers:
      return 1;
    case FileNameType.AsLayersWithGroup:
      return 2;
    case FileNameType.IndexDesc:
      return 3;
    case FileNameType.IndexAsc:
      return 4;
    default:
      return 0;
  }
}

function letterCaseIndex(value: LetterCase): number {
  switch (value) {
    case LetterCase.Keep:
      return 0;
    case LetterCase.Lower:
      return 1;
    case LetterCase.Upper:
      return 2;
    default:
      return 0;
  }
}

function trimIndex(value: TrimPrefType): number {
  switch (value) {
    case TrimPrefType.Individual:
      return 0;
    case TrimPrefType.IndividualUseTrim:
      return 1;
    case TrimPrefType.Combined:
      return 2;
    default:
      return 0;
  }
}

function populateNaming(win: ScriptUIWindow, initial: ExportPrefs): void {
  setDropdown(win, "ddNameAs", fileNameTypeIndex(initial.naming.fileNameType));
  setDropdown(win, "ddLetterCasing", letterCaseIndex(initial.naming.letterCase));

  var hasDelimiter = initial.naming.delimiter.length > 0;
  setCheckbox(win, "cbDelimiter", hasDelimiter);
  get<ScriptUIEditText>(win, "txtDelimiter").enabled = hasDelimiter;
  setText(win, "txtDelimiter", initial.naming.delimiter || "_");

  setText(win, "txtPrefix", initial.naming.prefix);
  setText(win, "txtSuffix", initial.naming.suffix);
  setCheckbox(win, "cbGroupsAsFolders", initial.naming.groupsAsSubfolders);
}

function populateExportSection(win: ScriptUIWindow, initial: ExportPrefs): void {
  if (initial.target === ExportLayerTarget.SelectedLayers) {
    get<ScriptUIRadioButton>(win, "radioSelected").value = true;
  } else {
    get<ScriptUIRadioButton>(win, "radioAll").value = true;
  }
  setCheckbox(win, "cbVisibleOnly", initial.visibleOnly);

  var hasPrefix = initial.ignoreLayersStartingWith.length > 0;
  setCheckbox(win, "cbIgnorePrefix", hasPrefix);
  get<ScriptUIEditText>(win, "txtIgnorePrefix").enabled = hasPrefix;
  setText(win, "txtIgnorePrefix", hasPrefix ? initial.ignoreLayersStartingWith : "!");
}

function populateTrim(win: ScriptUIWindow, initial: ExportPrefs): void {
  var enabled = initial.trim !== TrimPrefType.DontTrim;
  setCheckbox(win, "cbTrim", enabled);
  var dd = get<ScriptUIDropDown>(win, "ddTrim");
  dd.enabled = enabled;
  dd.selection = enabled ? trimIndex(initial.trim) : 0;
}

function wireDestination(win: ScriptUIWindow): void {
  var browse = get<ScriptUIButton>(win, "btnBrowse");
  browse.onClick = () => {
    var folder = Folder.selectDialog("Select destination folder");
    if (folder) {
      setText(win, "txtDestination", folder.fsName);
    }
  };
}

function wirePrefixToggle(win: ScriptUIWindow): void {
  var cb = get<ScriptUICheckbox>(win, "cbIgnorePrefix");
  cb.onClick = () => {
    get<ScriptUIEditText>(win, "txtIgnorePrefix").enabled = cb.value;
  };
}

function wireDelimiterToggle(win: ScriptUIWindow): void {
  var cb = get<ScriptUICheckbox>(win, "cbDelimiter");
  cb.onClick = () => {
    get<ScriptUIEditText>(win, "txtDelimiter").enabled = cb.value;
  };
}

function wireTrimToggle(win: ScriptUIWindow): void {
  var cb = get<ScriptUICheckbox>(win, "cbTrim");
  cb.onClick = () => {
    get<ScriptUIDropDown>(win, "ddTrim").enabled = cb.value;
  };
}

var RESULT_OK = 1;
var RESULT_CANCEL = 0;

export function showDialog(initial: ExportPrefs): ExportPrefs | null {
  var win: ScriptUIWindow;
  try {
    win = buildDialog();
  } catch (err) {
    var message = err && (err as Error).message ? (err as Error).message : String(err);
    throw new Error("Failed to build dialog: " + message);
  }

  setText(win, "txtDestination", initial.destination);
  populateExportSection(win, initial);
  populateNaming(win, initial);
  populateTrim(win, initial);
  populateFormat(win, initial);
  setCheckbox(win, "cbOverwriteFiles", initial.overwrite);

  wireDestination(win);
  wirePrefixToggle(win);
  wireDelimiterToggle(win);
  wireTrimToggle(win);
  wireFormatToggles(win);

  var run = get<ScriptUIButton>(win, "btnRun");
  run.onClick = () => {
    win.close(RESULT_OK);
  };

  var cancel = get<ScriptUIButton>(win, "btnCancel");
  cancel.onClick = () => {
    win.close(RESULT_CANCEL);
  };

  win.onClose = () => {
    // Treat dialog-X / window close as cancel.
    return true;
  };

  win.center();
  var result = win.show();
  if (result !== RESULT_OK) {
    return null;
  }
  return readDialogFields(win as unknown as Window);
}
