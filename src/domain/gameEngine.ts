import { DEFAULT_DECK, MALLET_MULTIPLIERS, MALLET_UPGRADE_PRICES, MATERIALS } from "./config";
import { PHRASES } from "./phrases";
import type {
  ActionResult,
  DeckId,
  GameSnapshot,
  MaterialId,
  MaterialState,
  TapResult,
} from "./types";

interface EngineOptions {
  seed?: number;
  rng?: () => number;
  startingScraps?: number;
  startingComboLevel?: number;
  residualCounts?: Partial<Record<MaterialId, number>>;
  phraseDeck?: string[];
  initialSnapshot?: GameSnapshot;
}

export interface DebugPatch {
  scraps?: number;
  durability?: number;
  malletLevel?: number;
}

const rejected = (reason: "miss" | "cooldown"): TapResult => ({
  accepted: false,
  reason,
  broke: false,
  phrase: null,
  rare: false,
  scrapGain: 0,
});

const freshMaterial = (unlocked: boolean, residualCount = 0): MaterialState => ({
  unlocked,
  residualCount,
  breakCount: 0,
});

export class GameEngine {
  private readonly state: GameSnapshot;
  private readonly rng: () => number;
  private readonly phraseDeck?: string[];
  private lastTapAt: number | null = null;
  private lastRareAt = -Infinity;

  constructor(options: EngineOptions = {}) {
    this.rng = options.rng ?? createSeededRandom(options.seed ?? Date.now());
    this.phraseDeck = options.phraseDeck;
    this.state = options.initialSnapshot
      ? structuredClone(options.initialSnapshot)
      : this.createInitialState(options);
  }

  tap(now: number, hit: boolean): TapResult {
    this.advance(now);
    if (!hit) return rejected("miss");

    const material = MATERIALS[this.state.equippedMaterial];
    if (this.lastTapAt !== null && now - this.lastTapAt < material.cooldownMs) {
      return rejected("cooldown");
    }

    const fish = this.state.fishes[this.state.equippedMaterial];
    if (!fish) return rejected("miss");

    const multiplier = MALLET_MULTIPLIERS[this.state.malletLevel];
    const scrapGain = this.comboScrapMultiplier(material.comboCap) * material.scrapPerTap * multiplier;
    const phrase = this.drawPhrase();
    const rare = this.maybeRare(now);

    fish.durability -= multiplier;
    this.state.scraps += scrapGain;
    this.state.currentPhrase = phrase;
    this.lastTapAt = now;
    this.updateCombo(now, material.comboGrowth);

    let broke = false;
    if (fish.durability <= 0) {
      broke = true;
      this.breakWoodfish(now);
    }

    return {
      accepted: true,
      reason: "accepted",
      broke,
      phrase,
      rare,
      scrapGain,
    };
  }

  advance(now: number): void {
    const combo = this.state.combo;
    if (combo.graceUntil === null) return;

    while (combo.level > 0 && now >= combo.graceUntil) {
      combo.level -= 1;
      combo.heat = 0;
      combo.graceUntil += 800;
    }
    if (combo.level === 0) {
      combo.graceUntil = null;
    }
  }

  upgradeMallet(): ActionResult {
    if (this.state.malletLevel >= 4) return { ok: false, reason: "max-level" };
    const price = MALLET_UPGRADE_PRICES[this.state.malletLevel];
    if (this.state.scraps < price) {
      return { ok: false, reason: "insufficient-scraps" };
    }

    this.state.scraps -= price;
    this.state.malletLevel += 1;
    return { ok: true };
  }

  unlockMaterial(materialId: MaterialId): ActionResult {
    const material = MATERIALS[materialId];
    if (this.state.materials[materialId].unlocked) {
      return { ok: false, reason: "already-owned" };
    }
    if (this.state.scraps < material.unlockPrice) {
      return { ok: false, reason: "insufficient-scraps" };
    }

    this.state.scraps -= material.unlockPrice;
    this.state.materials[materialId].unlocked = true;
    this.state.fishes[materialId] = {
      durability: material.ttk,
      maxDurability: material.ttk,
    };
    return { ok: true };
  }

  buyMaterialAtFullPrice(materialId: MaterialId): ActionResult {
    const material = MATERIALS[materialId];
    if (!this.state.materials[materialId].unlocked) {
      return { ok: false, reason: "not-unlocked" };
    }
    if (this.state.fishes[materialId]) {
      return { ok: false, reason: "already-owned" };
    }
    if (this.state.scraps < material.unlockPrice) {
      return { ok: false, reason: "insufficient-scraps" };
    }

    this.state.scraps -= material.unlockPrice;
    this.state.fishes[materialId] = {
      durability: material.ttk,
      maxDurability: material.ttk,
    };
    return { ok: true };
  }

  reforgeMaterial(materialId: MaterialId): ActionResult {
    const material = MATERIALS[materialId];
    const state = this.state.materials[materialId];
    if (!state.unlocked) return { ok: false, reason: "not-unlocked" };
    if (this.state.fishes[materialId]) {
      return { ok: false, reason: "already-owned" };
    }
    if (state.residualCount < 1) {
      return { ok: false, reason: "missing-residual" };
    }
    if (this.state.scraps < material.reforgePrice) {
      return { ok: false, reason: "insufficient-scraps" };
    }

    this.state.scraps -= material.reforgePrice;
    state.residualCount -= 1;
    this.state.fishes[materialId] = {
      durability: material.ttk,
      maxDurability: material.ttk,
    };
    return { ok: true };
  }

  equipMaterial(materialId: MaterialId): ActionResult {
    if (!this.state.fishes[materialId]) {
      return { ok: false, reason: "missing-fish" };
    }
    this.state.equippedMaterial = materialId;
    return { ok: true };
  }

  selectDeck(deckId: DeckId): void {
    if (this.state.deckId !== deckId) {
      this.state.deckId = deckId;
      this.state.currentPhrase = null;
      this.state.phraseBags[deckId] = {
        remaining: [],
        lastFromPreviousBag: null,
      };
    }
    this.state.settings.hasStarted = true;
  }

  setMuted(muted: boolean): void {
    this.state.settings.muted = muted;
  }

  setReducedMotion(reducedMotion: boolean): void {
    this.state.settings.reducedMotion = reducedMotion;
  }

  debugPatch(patch: DebugPatch): void {
    if (patch.scraps !== undefined && Number.isFinite(patch.scraps)) {
      this.state.scraps = Math.max(0, patch.scraps);
    }
    if (patch.malletLevel !== undefined && Number.isFinite(patch.malletLevel)) {
      this.state.malletLevel = Math.min(4, Math.max(0, Math.round(patch.malletLevel)));
    }
    const fish = this.state.fishes[this.state.equippedMaterial];
    if (fish && patch.durability !== undefined && Number.isFinite(patch.durability)) {
      fish.durability = Math.min(fish.maxDurability, Math.max(1, patch.durability));
    }
  }

  getSnapshot(): GameSnapshot {
    return structuredClone(this.state);
  }

  private createInitialState(options: EngineOptions): GameSnapshot {
    const residualCounts = options.residualCounts ?? {};
    return {
      schemaVersion: 1,
      scraps: options.startingScraps ?? 0,
      malletLevel: 0,
      equippedMaterial: "wood",
      fishes: {
        wood: { durability: MATERIALS.wood.ttk, maxDurability: MATERIALS.wood.ttk },
        bamboo: null,
        stone: null,
        metal: null,
      },
      materials: {
        wood: freshMaterial(true, residualCounts.wood ?? 0),
        bamboo: freshMaterial(
          (residualCounts.bamboo ?? 0) > 0,
          residualCounts.bamboo ?? 0,
        ),
        stone: freshMaterial(
          (residualCounts.stone ?? 0) > 0,
          residualCounts.stone ?? 0,
        ),
        metal: freshMaterial(
          (residualCounts.metal ?? 0) > 0,
          residualCounts.metal ?? 0,
        ),
      },
      combo: {
        level: Math.min(5, options.startingComboLevel ?? 0),
        heat: 0,
        lastTapAt: null,
        recentIntervals: [],
        graceUntil: (options.startingComboLevel ?? 0) > 0 ? 1_500 : null,
      },
      deckId: DEFAULT_DECK,
      currentPhrase: null,
      phraseBags: {
        calm: { remaining: [], lastFromPreviousBag: null },
        exam: { remaining: [], lastFromPreviousBag: null },
      },
      settings: {
        muted: false,
        reducedMotion: false,
        hasStarted: false,
      },
    };
  }

  private comboScrapMultiplier(cap: number): number {
    return 1 + Math.min(cap, this.state.combo.level * 0.05);
  }

  private updateCombo(now: number, growth: number): void {
    const combo = this.state.combo;
    const previousTap = combo.lastTapAt;
    let interval: number | null = null;
    let stable = true;

    if (previousTap !== null) {
      interval = now - previousTap;
      if (combo.recentIntervals.length >= 2) {
        const average =
          combo.recentIntervals.reduce((total, value) => total + value, 0) /
          combo.recentIntervals.length;
        stable = Math.abs(interval - average) <= Math.max(30, average * 0.35);
      }
    }

    combo.heat = stable
      ? combo.heat + growth
      : Math.max(0, combo.heat - 2);

    while (combo.heat >= 10 && combo.level < 5) {
      combo.heat -= 10;
      combo.level += 1;
    }
    combo.lastTapAt = now;
    combo.graceUntil = combo.level > 0 ? now + 1_500 : null;

    if (interval !== null) {
      combo.recentIntervals = [...combo.recentIntervals.slice(-3), interval];
    }
  }

  private drawPhrase(): string {
    const deck = this.phraseDeck ?? [...PHRASES[this.state.deckId]];
    const bag = this.state.phraseBags[this.state.deckId];
    if (bag.remaining.length === 0) {
      bag.remaining = this.shuffle(deck);
      if (
        bag.remaining.length > 1 &&
        bag.remaining[0] === bag.lastFromPreviousBag
      ) {
        [bag.remaining[0], bag.remaining[1]] = [
          bag.remaining[1],
          bag.remaining[0],
        ];
      }
    }

    const phrase = bag.remaining.shift()!;
    if (bag.remaining.length === 0) {
      bag.lastFromPreviousBag = phrase;
    }
    return phrase;
  }

  private shuffle(values: string[]): string[] {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(this.rng() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  private maybeRare(now: number): boolean {
    if (now - this.lastRareAt < 1_000) return false;
    if (this.rng() >= 0.03) return false;
    this.lastRareAt = now;
    return true;
  }

  private breakWoodfish(now: number): void {
    const materialId = this.state.equippedMaterial;
    const material = MATERIALS[materialId];
    this.state.scraps +=
      material.breakBonus *
      MALLET_MULTIPLIERS[this.state.malletLevel] *
      this.comboScrapMultiplier(material.comboCap);
    this.state.materials[materialId].breakCount += 1;

    if (materialId === "wood") {
      this.state.fishes.wood = {
        durability: MATERIALS.wood.ttk,
        maxDurability: MATERIALS.wood.ttk,
      };
      this.state.combo.graceUntil = now + 1_500;
      return;
    }

    this.state.materials[materialId].residualCount += 1;
    this.state.fishes[materialId] = null;
    this.state.equippedMaterial = "wood";
    if (!this.state.fishes.wood) {
      this.state.fishes.wood = {
        durability: MATERIALS.wood.ttk,
        maxDurability: MATERIALS.wood.ttk,
      };
    }
    this.state.combo.graceUntil = now + 1_500;
  }
}

export function createGameEngine(options: EngineOptions = {}): GameEngine {
  return new GameEngine(options);
}

function createSeededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1_664_525 + 1_013_904_223) >>> 0;
    return value / 0x1_0000_0000;
  };
}
