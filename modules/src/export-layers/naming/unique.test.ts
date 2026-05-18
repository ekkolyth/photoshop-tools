import { describe, expect, test } from "bun:test";
import { getUniqueFileName } from "./unique";

describe("getUniqueFileName", () => {
  test("returns the candidate unchanged on first use", () => {
    var seen: { [key: string]: true } = {};
    expect(getUniqueFileName("hero", seen)).toBe("hero");
  });

  test("appends _2 on second use of the same candidate", () => {
    var seen: { [key: string]: true } = {};
    getUniqueFileName("hero", seen);
    expect(getUniqueFileName("hero", seen)).toBe("hero_2");
  });

  test("appends _3 on third use", () => {
    var seen: { [key: string]: true } = {};
    getUniqueFileName("hero", seen);
    getUniqueFileName("hero", seen);
    expect(getUniqueFileName("hero", seen)).toBe("hero_3");
  });

  test("records every chosen name in the seen set", () => {
    var seen: { [key: string]: true } = {};
    getUniqueFileName("hero", seen);
    getUniqueFileName("hero", seen);
    expect(seen.hero).toBe(true);
    expect(seen.hero_2).toBe(true);
  });

  test("treats unrelated candidates independently", () => {
    var seen: { [key: string]: true } = {};
    getUniqueFileName("hero", seen);
    expect(getUniqueFileName("villain", seen)).toBe("villain");
  });
});
