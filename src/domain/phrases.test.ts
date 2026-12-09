import { describe, expect, it } from "vitest";
import { PHRASES } from "./phrases";

describe("phrase decks", () => {
  it("contains 50 concise phrases in each deck", () => {
    for (const phrases of Object.values(PHRASES)) {
      expect(phrases).toHaveLength(50);
      for (const phrase of phrases) {
        expect(phrase.length).toBeGreaterThanOrEqual(2);
        expect(phrase.length).toBeLessThanOrEqual(10);
      }
    }
  });
});
