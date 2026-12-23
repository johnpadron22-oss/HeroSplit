import { describe, expect, it } from "vitest";
import { isTooAdvanced } from "../../client/src/lib/difficulty";

describe("isTooAdvanced", () => {
  it.each([
    ["Beginner", "beginner", false],
    ["Intermediate", "beginner", false],
    ["Advanced", "beginner", true],
    ["Elite", "beginner", true],
    ["Elite Level", "beginner", true],
    ["Advanced", "intermediate", false],
    ["Elite", "intermediate", true],
    ["Elite Level", "intermediate", true],
    ["Elite", "advanced", false],
    ["Elite", "veteran", false],
    ["Elite", undefined, false],
    ["Something new", "beginner", false],
  ])("%s workout, %s lifter → %s", (difficulty, level, expected) => {
    expect(isTooAdvanced(difficulty, level)).toBe(expected);
  });
});
