import { describe, expect, it } from "vitest";
import { createGameEngine } from "../domain/gameEngine";
import { loadGame, SAVE_KEY, saveGame } from "./localSave";

class MapStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe("local save", () => {
  it("round-trips a complete snapshot", () => {
    const storage = new MapStorage();
    const game = createGameEngine({ seed: 1, startingScraps: 42 });
    const snapshot = game.getSnapshot();

    saveGame(storage, snapshot);
    expect(loadGame(storage)).toEqual(snapshot);
  });

  it("returns null for corrupt or incompatible data", () => {
    const storage = new MapStorage();
    storage.setItem(SAVE_KEY, "{broken");
    expect(loadGame(storage)).toBeNull();

    storage.setItem(SAVE_KEY, JSON.stringify({ schemaVersion: 99 }));
    expect(loadGame(storage)).toBeNull();
  });
});
