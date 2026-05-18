import { type ExportPrefs, FormatId } from "@type/export-layers";

export function encodePrefs(prefs: ExportPrefs): string {
  return JSON.stringify(prefs);
}

export function decodePrefs(blob: string): ExportPrefs {
  var parsed: unknown;
  try {
    parsed = JSON.parse(blob);
  } catch (_e) {
    throw new Error("invalid prefs: not parseable JSON");
  }
  return validatePrefs(parsed);
}

function validatePrefs(value: unknown): ExportPrefs {
  if (!isObject(value)) {
    throw new Error("invalid prefs: not an object");
  }
  var obj = value as Record<string, unknown>;
  requireString(obj, "destination");
  requireString(obj, "target");
  requireBoolean(obj, "visibleOnly");
  requireString(obj, "ignoreLayersStartingWith");
  requireString(obj, "trim");
  requireBoolean(obj, "overwrite");

  var format = obj.format;
  if (!isObject(format)) {
    throw new Error("invalid prefs: missing 'format' object");
  }
  var formatObj = format as Record<string, unknown>;
  if (typeof formatObj.id !== "string") {
    throw new Error("invalid prefs: 'format.id' must be a string");
  }
  if (!isKnownFormatId(formatObj.id)) {
    throw new Error("invalid prefs: unknown 'format.id' " + formatObj.id);
  }
  if (!isObject(formatObj.prefs)) {
    throw new Error("invalid prefs: 'format.prefs' must be an object");
  }

  var naming = obj.naming;
  if (!isObject(naming)) {
    throw new Error("invalid prefs: missing 'naming' object");
  }
  var namingObj = naming as Record<string, unknown>;
  requireString(namingObj, "fileNameType", "naming.fileNameType");
  requireString(namingObj, "letterCase", "naming.letterCase");
  requireString(namingObj, "prefix", "naming.prefix");
  requireString(namingObj, "suffix", "naming.suffix");
  requireString(namingObj, "delimiter", "naming.delimiter");
  requireBoolean(namingObj, "groupsAsSubfolders", "naming.groupsAsSubfolders");
  requireNumber(namingObj, "startIndex", "naming.startIndex");
  requireNumber(namingObj, "indexPadding", "naming.indexPadding");

  return value as ExportPrefs;
}

function isObject(value: unknown): boolean {
  return typeof value === "object" && value !== null;
}

function requireString(obj: Record<string, unknown>, key: string, label?: string): void {
  if (typeof obj[key] !== "string") {
    throw new Error("invalid prefs: missing or non-string '" + (label || key) + "'");
  }
}

function requireBoolean(obj: Record<string, unknown>, key: string, label?: string): void {
  if (typeof obj[key] !== "boolean") {
    throw new Error("invalid prefs: missing or non-boolean '" + (label || key) + "'");
  }
}

function requireNumber(obj: Record<string, unknown>, key: string, label?: string): void {
  if (typeof obj[key] !== "number") {
    throw new Error("invalid prefs: missing or non-number '" + (label || key) + "'");
  }
}

function isKnownFormatId(id: string): boolean {
  return (
    id === FormatId.Png24 ||
    id === FormatId.Png8 ||
    id === FormatId.Jpg ||
    id === FormatId.Psd ||
    id === FormatId.Tga ||
    id === FormatId.Bmp ||
    id === FormatId.Gif ||
    id === FormatId.Pdf ||
    id === FormatId.Tiff
  );
}
