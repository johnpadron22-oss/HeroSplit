const DIFFICULTY_ORDER = ["Beginner", "Intermediate", "Advanced", "Elite"];

/** True when a workout is harder than the user's experience level should start with. */
export function isTooAdvanced(difficulty: string, level?: string): boolean {
  if (!level || level === "advanced" || level === "veteran") return false;
  // The catalog says "Elite"; older rows may say "Elite Level".
  const diffIdx = DIFFICULTY_ORDER.indexOf(difficulty.replace(/ level$/i, ""));
  if (level === "beginner") return diffIdx >= 2; // warn on Advanced+
  if (level === "intermediate") return diffIdx >= 3; // warn on Elite only
  return false;
}
