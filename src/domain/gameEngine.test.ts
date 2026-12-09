import { describe, expect, it } from "vitest";
import { createGameEngine } from "./gameEngine";

describe("GameEngine tap loop", () => {
  it("ignores taps outside the woodfish hitbox", () => {
    const game = createGameEngine({ seed: 1 });
    const before = game.getSnapshot();
    const result = game.tap(0, false);

    expect(result.accepted).toBe(false);
    expect(result.reason).toBe("miss");
    expect(game.getSnapshot().scraps).toBe(before.scraps);
  });

  it("accepts one tap after the 90ms wood cooldown", () => {
    const game = createGameEngine({ seed: 1 });

    expect(game.tap(0, true).accepted).toBe(true);
    expect(game.tap(50, true).reason).toBe("cooldown");
    expect(game.tap(100, true).accepted).toBe(true);
  });

  it("breaks base wood at 5,000 accepted taps and auto-equips a fresh woodfish", () => {
    const game = createGameEngine({ seed: 1 });

    for (let index = 0; index < 5_000; index += 1) {
      game.tap(index * 100, true);
    }

    const snapshot = game.getSnapshot();
    expect(snapshot.materials.wood.breakCount).toBe(1);
    expect(snapshot.materials.wood.residualCount).toBe(0);
    expect(snapshot.fishes.wood?.durability).toBe(5_000);
  });

  it("keeps combo across a fracture", () => {
    const game = createGameEngine({ seed: 1, startingComboLevel: 3 });
    for (let index = 0; index < 5_000; index += 1) {
      game.tap(index * 100, true);
    }

    expect(game.getSnapshot().combo.level).toBeGreaterThanOrEqual(3);
  });

  it("decays one or more combo levels after a long pause", () => {
    const game = createGameEngine({ seed: 1, startingComboLevel: 3 });
    game.advance(5_000);
    expect(game.getSnapshot().combo.level).toBeLessThan(3);
  });

  it("replaces one short phrase on every accepted tap without history", () => {
    const game = createGameEngine({ seed: 7 });
    const first = game.tap(0, true);
    const second = game.tap(100, true);

    expect(first.phrase).not.toBeNull();
    expect(first.phrase!.length).toBeGreaterThanOrEqual(2);
    expect(first.phrase!.length).toBeLessThanOrEqual(10);
    expect(game.getSnapshot().currentPhrase).toBe(second.phrase);
    expect(game.getSnapshot()).not.toHaveProperty("phraseHistory");
  });

  it("does not repeat inside a deterministic phrase bag", () => {
    const game = createGameEngine({
      seed: 7,
      phraseDeck: ["心安", "加油", "上岸"],
    });
    const seen = [0, 1, 2].map((index) => game.tap(index * 100, true).phrase);
    expect(new Set(seen).size).toBe(3);
  });
});
