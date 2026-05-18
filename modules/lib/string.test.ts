import { describe, expect, test } from "bun:test";
import { formatString, makeValidDelimiter, makeValidFileName, padder } from "./string";

describe("padder", () => {
  test("pads with leading zeros to length", () => {
    expect(padder(7, 3)).toBe("007");
  });
  test("leaves longer-than-target strings alone", () => {
    expect(padder(1234, 3)).toBe("1234");
  });
  test("padLength of 0 returns the input as string", () => {
    expect(padder(42, 0)).toBe("42");
  });
});

describe("makeValidFileName", () => {
  test("replaces filesystem-illegal chars with the delimiter", () => {
    // Legacy behavior: strips / \\ : * ? " < > | and replaces runs with the delimiter
    expect(makeValidFileName("foo/bar:baz", "_", false)).toBe("foo_bar_baz");
  });
  test("trims surrounding whitespace", () => {
    expect(makeValidFileName("  hello  ", "_", false)).toBe("hello");
  });
  test("collapses repeated delimiters when ignoreTrim is false", () => {
    expect(makeValidFileName("a///b", "_", false)).toBe("a_b");
  });
  test("preserves internal whitespace when ignoreTrim is true", () => {
    expect(makeValidFileName("  hello world  ", "_", true)).toBe("  hello world  ");
  });
});

describe("makeValidDelimiter", () => {
  test("returns the input when valid", () => {
    expect(makeValidDelimiter("_")).toBe("_");
  });
  test("returns underscore when input is filesystem-illegal", () => {
    expect(makeValidDelimiter("/")).toBe("_");
  });
});

describe("formatString", () => {
  test("expands {0}, {1} placeholders from arguments", () => {
    expect(formatString("hello {0}, {1}!", "world", "x")).toBe("hello world, x!");
  });
  test("leaves unmatched placeholders alone", () => {
    expect(formatString("{0} {2}", "a")).toBe("a {2}");
  });
});
