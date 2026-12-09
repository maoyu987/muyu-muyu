import type { DeckId, MaterialConfig, MaterialId } from "./types";

export const MALLET_MULTIPLIERS = [1, 1.15, 1.35, 1.6, 2] as const;
export const MALLET_UPGRADE_PRICES = [300, 1_200, 4_000, 12_000] as const;

export const MATERIALS: Record<MaterialId, MaterialConfig> = {
  wood: {
    id: "wood",
    name: "木质",
    ttk: 5_000,
    scrapPerTap: 1,
    breakBonus: 500,
    cooldownMs: 90,
    unlockPrice: 0,
    reforgePrice: 0,
    comboGrowth: 1,
    comboCap: 0.25,
  },
  bamboo: {
    id: "bamboo",
    name: "竹质",
    ttk: 4_000,
    scrapPerTap: 1,
    breakBonus: 350,
    cooldownMs: 60,
    unlockPrice: 600,
    reforgePrice: 300,
    comboGrowth: 1,
    comboCap: 0.25,
  },
  stone: {
    id: "stone",
    name: "石质",
    ttk: 7_500,
    scrapPerTap: 2,
    breakBonus: 1_500,
    cooldownMs: 110,
    unlockPrice: 2_000,
    reforgePrice: 1_000,
    comboGrowth: 0.8,
    comboCap: 0.2,
  },
  metal: {
    id: "metal",
    name: "金属",
    ttk: 4_500,
    scrapPerTap: 1,
    breakBonus: 500,
    cooldownMs: 80,
    unlockPrice: 6_000,
    reforgePrice: 3_000,
    comboGrowth: 1.5,
    comboCap: 0.5,
  },
};

export const DEFAULT_DECK: DeckId = "calm";
