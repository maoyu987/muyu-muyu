import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrowserAudioEngine } from "../audio/audioEngine";
import {
  createGameEngine,
  GameEngine,
  type DebugPatch,
} from "../domain/gameEngine";
import type {
  ActionResult,
  DeckId,
  GameSnapshot,
  MaterialId,
  TapResult,
} from "../domain/types";
import { vibrateForTap } from "../haptics/vibration";
import { loadGame, saveGame } from "../storage/localSave";

function createEngine(): GameEngine {
  if (typeof window === "undefined") return createGameEngine();
  const saved = loadGame(window.localStorage);
  const engine = createGameEngine({
    seed: Date.now(),
    initialSnapshot: saved ?? undefined,
  });
  if (saved) engine.advance(Date.now());
  return engine;
}

export function useGame() {
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) engineRef.current = createEngine();

  const engine = engineRef.current;
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => engine.getSnapshot());
  const [lastResult, setLastResult] = useState<TapResult | null>(null);
  const audio = useMemo(() => new BrowserAudioEngine(), []);

  const persist = useCallback((next: GameSnapshot) => {
    setSnapshot(next);
    if (typeof window !== "undefined") saveGame(window.localStorage, next);
  }, []);

  const commitAction = useCallback(
    (action: () => ActionResult): ActionResult => {
      const result = action();
      const next = engine.getSnapshot();
      persist(next);
      return result;
    },
    [engine, persist],
  );

  const tap = useCallback(
    (hit: boolean): TapResult => {
      audio.setMuted(snapshot.settings.muted);
      audio.start();
      const result = engine.tap(Date.now(), hit);
      setLastResult(result);
      if (result.accepted) {
        audio.strike(snapshot.equippedMaterial, snapshot.combo.level);
        vibrateForTap(snapshot.equippedMaterial, snapshot.combo.level);
        persist(engine.getSnapshot());
      } else {
        setSnapshot(engine.getSnapshot());
      }
      return result;
    },
    [audio, engine, persist, snapshot.combo.level, snapshot.equippedMaterial, snapshot.settings.muted],
  );

  const equipMaterial = useCallback(
    (materialId: MaterialId) => commitAction(() => engine.equipMaterial(materialId)),
    [commitAction, engine],
  );

  const unlockMaterial = useCallback(
    (materialId: MaterialId) => commitAction(() => engine.unlockMaterial(materialId)),
    [commitAction, engine],
  );

  const reforgeMaterial = useCallback(
    (materialId: MaterialId) => commitAction(() => engine.reforgeMaterial(materialId)),
    [commitAction, engine],
  );

  const buyMaterialAtFullPrice = useCallback(
    (materialId: MaterialId) =>
      commitAction(() => engine.buyMaterialAtFullPrice(materialId)),
    [commitAction, engine],
  );

  const upgradeMallet = useCallback(
    () => commitAction(() => engine.upgradeMallet()),
    [commitAction, engine],
  );

  const selectDeck = useCallback(
    (deckId: DeckId) => {
      engine.selectDeck(deckId);
      persist(engine.getSnapshot());
    },
    [engine, persist],
  );

  const setMuted = useCallback(
    (muted: boolean) => {
      engine.setMuted(muted);
      audio.setMuted(muted);
      persist(engine.getSnapshot());
    },
    [audio, engine, persist],
  );

  const setReducedMotion = useCallback(
    (reducedMotion: boolean) => {
      engine.setReducedMotion(reducedMotion);
      persist(engine.getSnapshot());
    },
    [engine, persist],
  );

  const debugPatch = useCallback(
    (patch: DebugPatch) => {
      engine.debugPatch(patch);
      persist(engine.getSnapshot());
    },
    [engine, persist],
  );

  useEffect(() => {
    audio.setMuted(snapshot.settings.muted);
  }, [audio, snapshot.settings.muted]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const before = engine.getSnapshot().combo.level;
      engine.advance(Date.now());
      const next = engine.getSnapshot();
      if (next.combo.level !== before) {
        setSnapshot(next);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [engine]);

  return {
    snapshot,
    lastResult,
    tap,
    equipMaterial,
    unlockMaterial,
    reforgeMaterial,
    buyMaterialAtFullPrice,
    upgradeMallet,
    selectDeck,
    setMuted,
    setReducedMotion,
    debugPatch,
  };
}
