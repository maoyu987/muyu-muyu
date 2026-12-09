import type {
  ComboState,
  DeckId,
  FishState,
  GameSnapshot,
  MaterialId,
  MaterialState,
  PhraseBagState,
  SettingsState,
} from "../domain/types";

export const SAVE_KEY = "muyu-muyu:v1";

interface StorageWriter {
  setItem(key: string, value: string): void;
}

interface StorageReader {
  getItem(key: string): string | null;
}

const MATERIAL_IDS: MaterialId[] = ["wood", "bamboo", "stone", "metal"];
const DECK_IDS: DeckId[] = ["calm", "exam"];

export function saveGame(storage: StorageWriter, snapshot: GameSnapshot): void {
  storage.setItem(SAVE_KEY, JSON.stringify(snapshot));
}

export function loadGame(storage: StorageReader): GameSnapshot | null {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isGameSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isGameSnapshot(value: unknown): value is GameSnapshot {
  if (!isRecord(value) || value.schemaVersion !== 1) return false;
  if (!isFiniteNumber(value.scraps) || value.scraps < 0) return false;
  if (
    typeof value.malletLevel !== "number" ||
    !Number.isInteger(value.malletLevel) ||
    value.malletLevel < 0 ||
    value.malletLevel > 4
  ) {
    return false;
  }
  if (!isMaterialId(value.equippedMaterial)) return false;
  if (!isFishes(value.fishes)) return false;
  if (!isMaterials(value.materials)) return false;
  if (!isCombo(value.combo)) return false;
  if (!isDeckId(value.deckId)) return false;
  if (value.currentPhrase !== null && typeof value.currentPhrase !== "string") return false;
  if (!isPhraseBags(value.phraseBags)) return false;
  if (!isSettings(value.settings)) return false;
  return true;
}

function isFishes(value: unknown): value is Record<MaterialId, FishState | null> {
  if (!isRecord(value)) return false;
  return MATERIAL_IDS.every((id) => {
    const fish = value[id];
    if (fish === null) return true;
    return isRecord(fish) &&
      isFiniteNumber(fish.durability) &&
      fish.durability >= 0 &&
      isFiniteNumber(fish.maxDurability) &&
      fish.maxDurability > 0;
  });
}

function isMaterials(value: unknown): value is Record<MaterialId, MaterialState> {
  if (!isRecord(value)) return false;
  return MATERIAL_IDS.every((id) => {
    const material = value[id];
    return isRecord(material) &&
      typeof material.unlocked === "boolean" &&
      isNonNegativeInteger(material.residualCount) &&
      isNonNegativeInteger(material.breakCount);
  });
}

function isCombo(value: unknown): value is ComboState {
  if (!isRecord(value)) return false;
  return Number.isInteger(value.level) &&
    (value.level as number) >= 0 &&
    (value.level as number) <= 5 &&
    isFiniteNumber(value.heat) &&
    value.heat >= 0 &&
    (value.lastTapAt === null || isFiniteNumber(value.lastTapAt)) &&
    Array.isArray(value.recentIntervals) &&
    value.recentIntervals.every((interval) => isFiniteNumber(interval) && interval >= 0) &&
    (value.graceUntil === null || isFiniteNumber(value.graceUntil));
}

function isPhraseBags(value: unknown): value is Record<DeckId, PhraseBagState> {
  if (!isRecord(value)) return false;
  return DECK_IDS.every((id) => {
    const bag = value[id];
    return isRecord(bag) &&
      Array.isArray(bag.remaining) &&
      bag.remaining.every((phrase) => typeof phrase === "string") &&
      (bag.lastFromPreviousBag === null || typeof bag.lastFromPreviousBag === "string");
  });
}

function isSettings(value: unknown): value is SettingsState {
  return isRecord(value) &&
    typeof value.muted === "boolean" &&
    typeof value.reducedMotion === "boolean" &&
    typeof value.hasStarted === "boolean";
}

function isMaterialId(value: unknown): value is MaterialId {
  return typeof value === "string" && MATERIAL_IDS.includes(value as MaterialId);
}

function isDeckId(value: unknown): value is DeckId {
  return typeof value === "string" && DECK_IDS.includes(value as DeckId);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
