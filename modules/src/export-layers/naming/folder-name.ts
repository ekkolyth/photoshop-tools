import { makeValidFileName } from "@lib/string";

export function makeFolderName(group: LayerSet, delimiter: string): string {
  var sanitized = makeValidFileName(group.name, delimiter, false);
  return sanitized.length > 0 ? sanitized : "Group";
}
