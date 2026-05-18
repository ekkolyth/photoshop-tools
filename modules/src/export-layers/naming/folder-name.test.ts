import { describe, expect, test } from "bun:test";
import { makeFolderName } from "./folder-name";

function mockSet(name: string): LayerSet {
  return { name } as unknown as LayerSet;
}

describe("makeFolderName", () => {
  test("returns the sanitized group name", () => {
    expect(makeFolderName(mockSet("Heroes"), "_")).toBe("Heroes");
  });

  test("replaces illegal filesystem chars with the delimiter", () => {
    expect(makeFolderName(mockSet("a/b:c"), "_")).toBe("a_b_c");
  });

  test("trims surrounding whitespace", () => {
    expect(makeFolderName(mockSet("  hello  "), "_")).toBe("hello");
  });

  test("falls back to 'Group' when the sanitized name is empty", () => {
    expect(makeFolderName(mockSet(""), "_")).toBe("Group");
  });

  test("falls back to 'Group' when the name reduces to nothing after trim", () => {
    expect(makeFolderName(mockSet("   "), "_")).toBe("Group");
  });
});
