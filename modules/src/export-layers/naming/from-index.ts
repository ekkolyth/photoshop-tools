import { padder } from "@lib/string";

export function makeFileNameFromIndex(index: number, padLength: number): string {
  if (index < 0) throw new Error("index must be >= 0");
  if (padLength < 0) throw new Error("padLength must be >= 0");
  return padder(index, padLength);
}
