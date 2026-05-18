const ILLEGAL_CHARS_RE = /[\\\*\/\?:"<>\|]+/g;
const ILLEGAL_DELIMITER_RE = /[\\\*\/\?\|\.:"<>%,;=]/g;

export function padder(input: number, padLength: number): string {
  var asString = "" + input;
  var deficit = padLength - asString.length;
  var prefix = "";
  for (var i = 0; i < deficit; i++) {
    prefix += "0";
  }
  return prefix + asString;
}

export function makeValidFileName(
  fileName: string,
  delimiter: string,
  ignoreTrim: boolean,
): string {
  if (ignoreTrim) {
    return fileName;
  }
  var trimmed = fileName.replace(/^\s+|\s+$/g, "");
  return trimmed.replace(ILLEGAL_CHARS_RE, delimiter);
}

export function makeValidDelimiter(input: string): string {
  var cleaned = input.replace(ILLEGAL_DELIMITER_RE, "");
  return cleaned.length > 0 ? cleaned : "_";
}

export function formatString(template: string, ...args: string[]): string {
  return template.replace(/\{(\d+)\}/g, (match: string, indexStr: string): string => {
    var index = parseInt(indexStr, 10);
    var value = args[index];
    return typeof value !== "undefined" ? value : match;
  });
}
