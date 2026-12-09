import type { MaterialId } from "../domain/types";

const BASE_DURATION: Record<MaterialId, number> = {
  wood: 10,
  bamboo: 7,
  stone: 16,
  metal: 12,
};

export function vibrateForTap(material: MaterialId, comboLevel: number): void {
  if (typeof navigator.vibrate !== "function") return;
  const duration = BASE_DURATION[material] + Math.min(6, comboLevel * 2);
  try {
    navigator.vibrate(duration);
  } catch {
    // Vibration is an optional enhancement.
  }
}
