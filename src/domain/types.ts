export type MaterialId = "wood" | "bamboo" | "stone" | "metal";
export type DeckId = "calm" | "exam";
export type TapReason = "accepted" | "cooldown" | "miss";

export interface FishState {
  durability: number;
  maxDurability: number;
}

export interface MaterialState {
  unlocked: boolean;
  residualCount: number;
  breakCount: number;
}

export interface ComboState {
  level: number;
  heat: number;
  lastTapAt: number | null;
  recentIntervals: number[];
  graceUntil: number | null;
}

export interface PhraseBagState {
  remaining: string[];
  lastFromPreviousBag: string | null;
}

export interface SettingsState {
  muted: boolean;
  reducedMotion: boolean;
  hasStarted: boolean;
}

export interface GameSnapshot {
  schemaVersion: 1;
  scraps: number;
  malletLevel: number;
  equippedMaterial: MaterialId;
  fishes: Record<MaterialId, FishState | null>;
  materials: Record<MaterialId, MaterialState>;
  combo: ComboState;
  deckId: DeckId;
  currentPhrase: string | null;
  phraseBags: Record<DeckId, PhraseBagState>;
  settings: SettingsState;
}

export interface TapResult {
  accepted: boolean;
  reason: TapReason;
  broke: boolean;
  phrase: string | null;
  rare: boolean;
  scrapGain: number;
}

export interface MaterialConfig {
  id: MaterialId;
  name: string;
  ttk: number;
  scrapPerTap: number;
  breakBonus: number;
  cooldownMs: number;
  unlockPrice: number;
  reforgePrice: number;
  comboGrowth: number;
  comboCap: number;
}

export type ActionResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "insufficient-scraps"
        | "already-owned"
        | "not-unlocked"
        | "missing-residual"
        | "missing-fish"
        | "max-level";
    };
