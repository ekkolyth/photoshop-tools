import { describe, expect, test } from "bun:test";
import { assertNever, unreachable } from "./assert";

describe("assert", () => {
  test("assertNever throws with the value", () => {
    expect(() => assertNever("foo" as never)).toThrow("Unreachable: unexpected value foo");
  });

  test("unreachable throws with the message", () => {
    expect(() => unreachable("nope")).toThrow("Unreachable: nope");
  });
});
