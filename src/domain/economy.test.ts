import { describe, expect, it } from "vitest";
import { createGameEngine } from "./gameEngine";

describe("GameEngine economy", () => {
  it("purchases a material only once and creates one unbroken fish", () => {
    const game = createGameEngine({ seed: 1, startingScraps: 600 });

    expect(game.unlockMaterial("bamboo")).toEqual({ ok: true });
    expect(game.unlockMaterial("bamboo").ok).toBe(false);
    expect(game.getSnapshot().fishes.bamboo?.durability).toBe(4_000);
  });

  it("switching woodfish preserves each remaining durability", () => {
    const game = createGameEngine({ seed: 1, startingScraps: 600 });
    game.unlockMaterial("bamboo");
    game.tap(0, true);
    game.equipMaterial("bamboo");
    game.tap(100, true);
    game.equipMaterial("wood");

    expect(game.getSnapshot().fishes.wood?.durability).toBe(4_999);
  });

  it("consumes one residual and half price when reforging", () => {
    const game = createGameEngine({
      seed: 1,
      startingScraps: 1_000,
      residualCounts: { bamboo: 1 },
    });

    expect(game.reforgeMaterial("bamboo")).toEqual({ ok: true });
    expect(game.getSnapshot().materials.bamboo.residualCount).toBe(0);
    expect(game.getSnapshot().scraps).toBe(700);
  });

  it("applies the level-one mallet to damage and tap scrap", () => {
    const game = createGameEngine({ seed: 1, startingScraps: 300 });
    game.upgradeMallet();
    const result = game.tap(0, true);

    expect(result.scrapGain).toBeCloseTo(1.15, 2);
    expect(game.getSnapshot().fishes.wood?.durability).toBeCloseTo(4_998.85, 2);
  });

  it("keeps residuals when buying the same material at full price", () => {
    const game = createGameEngine({
      seed: 1,
      startingScraps: 600,
      residualCounts: { bamboo: 1 },
    });

    expect(game.buyMaterialAtFullPrice("bamboo")).toEqual({ ok: true });
    expect(game.getSnapshot().materials.bamboo.residualCount).toBe(1);
  });
});
