import { describe, expect, test } from "bun:test";
import { makeFileNameFromIndex } from "./from-index";

describe("makeFileNameFromIndex", () => {
  test("pads zero to the requested length", () => {
    expect(makeFileNameFromIndex(0, 4)).toBe("0000");
  });
  test("pads a positive index", () => {
    expect(makeFileNameFromIndex(7, 3)).toBe("007");
  });
  test("zero padding returns the bare number", () => {
    expect(makeFileNameFromIndex(7, 0)).toBe("7");
  });
  test("throws on negative index", () => {
    expect(() => makeFileNameFromIndex(-1, 3)).toThrow("index must be >= 0");
  });
  test("throws on negative padLength", () => {
    expect(() => makeFileNameFromIndex(1, -1)).toThrow("padLength must be >= 0");
  });
});
