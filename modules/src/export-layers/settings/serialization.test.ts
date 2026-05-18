import { describe, expect, test } from "bun:test";
import { DEFAULT_PREFS } from "./defaults";
import { decodePrefs, encodePrefs } from "./serialization";

describe("encodePrefs / decodePrefs", () => {
  test("round-trip preserves DEFAULT_PREFS", () => {
    const blob = encodePrefs(DEFAULT_PREFS);
    expect(decodePrefs(blob)).toEqual(DEFAULT_PREFS);
  });

  test("throws on missing required top-level field", () => {
    const missingDestination = JSON.stringify({
      target: "allLayers",
      visibleOnly: false,
      ignoreLayersStartingWith: "!",
      trim: "dontTrim",
      format: { id: "PNG-24", prefs: {} },
      naming: {
        fileNameType: "asLayersNoExt",
        letterCase: "keep",
        prefix: "",
        suffix: "",
        delimiter: "_",
        groupsAsSubfolders: false,
        startIndex: 0,
        indexPadding: 0,
      },
      overwrite: false,
    });
    expect(() => decodePrefs(missingDestination)).toThrow(/destination/);
  });

  test("throws on invalid JSON", () => {
    expect(() => decodePrefs("not json {")).toThrow(/invalid prefs/);
  });

  test("throws on unknown format id", () => {
    const blob = encodePrefs(DEFAULT_PREFS).replace('"PNG-24"', '"PNG-99"');
    expect(() => decodePrefs(blob)).toThrow(/format/);
  });
});
