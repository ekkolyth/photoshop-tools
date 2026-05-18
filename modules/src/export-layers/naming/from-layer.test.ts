import { describe, expect, test } from "bun:test";
import { mockLayer } from "@test/fixtures";
import { makeFileNameFromLayerName } from "./from-layer";

describe("makeFileNameFromLayerName", () => {
  test("returns the layer name when there are no parents and no flags", () => {
    expect(makeFileNameFromLayerName(mockLayer("hero"), "_", false, false, 0)).toBe("hero");
  });

  test("prepends parent groups when withGroup is true", () => {
    // parents are root-most last; legacy joins root-most first
    var layer = mockLayer("hero", ["inner", "outer"]);
    expect(makeFileNameFromLayerName(layer, "_", false, true, 0)).toBe("outer_inner_hero");
  });

  test("ignores parents when withGroup is false", () => {
    var layer = mockLayer("hero", ["outer"]);
    expect(makeFileNameFromLayerName(layer, "_", false, false, 0)).toBe("hero");
  });

  test("strips a trailing extension when stripExt is true", () => {
    expect(makeFileNameFromLayerName(mockLayer("hero.png"), "_", true, false, 0)).toBe("hero");
  });

  test("does not strip an extension when stripExt is false", () => {
    expect(makeFileNameFromLayerName(mockLayer("hero.png"), "_", false, false, 0)).toBe("hero.png");
  });

  test("falls back to padded index when sanitized name is empty", () => {
    expect(makeFileNameFromLayerName(mockLayer(""), "_", false, false, 5)).toBe("0005");
  });

  test("sanitizes illegal characters in the layer name", () => {
    expect(makeFileNameFromLayerName(mockLayer("a/b"), "_", false, false, 0)).toBe("a_b");
  });
});
