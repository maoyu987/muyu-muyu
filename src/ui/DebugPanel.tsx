import { useState } from "react";
import { Bug, RotateCcw, X } from "lucide-react";
import type { DebugPatch } from "../domain/gameEngine";
import type { GameSnapshot } from "../domain/types";
import { SAVE_KEY } from "../storage/localSave";

interface DebugPanelProps {
  snapshot: GameSnapshot;
  onPatch: (patch: DebugPatch) => void;
}

export function isDebugAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (new URLSearchParams(window.location.search).get("debug") === "0") return false;
  if (import.meta.env.DEV) return true;
  return ["localhost", "127.0.0.1"].includes(window.location.hostname);
}

export function DebugPanel({ snapshot, onPatch }: DebugPanelProps) {
  const [open, setOpen] = useState(false);
  const [scraps, setScraps] = useState(Math.floor(snapshot.scraps).toString());
  const [durability, setDurability] = useState(
    Math.ceil(snapshot.fishes[snapshot.equippedMaterial]?.durability ?? 0).toString(),
  );
  const [malletLevel, setMalletLevel] = useState(snapshot.malletLevel.toString());

  if (!open) {
    return (
      <button
        type="button"
        className="debug-fab"
        aria-label="打开开发调试面板"
        onClick={() => setOpen(true)}
      >
        <Bug size={18} aria-hidden="true" />
      </button>
    );
  }

  return (
    <aside className="debug-panel" aria-label="开发调试面板">
      <header>
        <strong>开发调试</strong>
        <button type="button" aria-label="关闭调试面板" onClick={() => setOpen(false)}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <label>
        碎屑
        <input
          inputMode="numeric"
          value={scraps}
          onChange={(event) => setScraps(event.target.value)}
        />
      </label>
      <label>
        当前耐久
        <input
          inputMode="numeric"
          value={durability}
          onChange={(event) => setDurability(event.target.value)}
        />
      </label>
      <label>
        木槌等级
        <input
          inputMode="numeric"
          value={malletLevel}
          onChange={(event) => setMalletLevel(event.target.value)}
        />
      </label>
      <div className="debug-actions">
        <button
          type="button"
          onClick={() =>
            onPatch({
              scraps: Number(scraps),
              durability: Number(durability),
              malletLevel: Number(malletLevel),
            })
          }
        >
          应用
        </button>
        <button type="button" onClick={() => onPatch({ durability: 1 })}>
          一击碎裂
        </button>
        <button
          type="button"
          className="danger"
          onClick={() => {
            localStorage.removeItem(SAVE_KEY);
            window.location.reload();
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          重置存档
        </button>
      </div>
    </aside>
  );
}
