import {
  GraduationCap,
  Leaf,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from "lucide-react";
import type { DeckId, GameSnapshot, TapResult } from "../domain/types";
import { WoodfishStage } from "./WoodfishStage";

interface MainScreenProps {
  snapshot: GameSnapshot;
  onTap: (hit: boolean) => TapResult;
  onSelectDeck: (deckId: DeckId) => void;
  onSetMuted: (muted: boolean) => void;
  onSetReducedMotion: (reducedMotion: boolean) => void;
}

export function MainScreen({
  snapshot,
  onTap,
  onSelectDeck,
  onSetMuted,
  onSetReducedMotion,
}: MainScreenProps) {
  return (
    <main className="main-screen">
      <header className="game-header">
        <div>
          <p className="eyebrow">木鱼木语</p>
          <h1>今天，也慢慢来</h1>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            aria-label={snapshot.settings.muted ? "开启声音" : "静音"}
            onClick={() => onSetMuted(!snapshot.settings.muted)}
          >
            {snapshot.settings.muted ? (
              <VolumeX size={20} aria-hidden="true" />
            ) : (
              <Volume2 size={20} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={snapshot.settings.reducedMotion ? "恢复动态效果" : "减少动态效果"}
            onClick={() => onSetReducedMotion(!snapshot.settings.reducedMotion)}
          >
            <Waves size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="resource-strip" aria-label="当前状态">
        <span className="resource-pill" data-testid="scrap-count">
          <Sparkles size={17} aria-hidden="true" />
          {Math.floor(snapshot.scraps).toLocaleString("zh-CN")}
          <small>碎屑</small>
        </span>
        <span className="resource-pill combo" data-testid="combo-level">
          禅意 {snapshot.combo.level}
          <small>连击</small>
        </span>
      </div>

      <WoodfishStage snapshot={snapshot} onTap={onTap} />

      <div className="deck-switch" aria-label="主题词库">
        <button
          type="button"
          className={snapshot.deckId === "calm" ? "deck-chip active" : "deck-chip"}
          onClick={() => onSelectDeck("calm")}
        >
          <Leaf size={17} aria-hidden="true" />
          静心
        </button>
        <button
          type="button"
          className={snapshot.deckId === "exam" ? "deck-chip active" : "deck-chip"}
          onClick={() => onSelectDeck("exam")}
        >
          <GraduationCap size={17} aria-hidden="true" />
          考试加油
        </button>
      </div>
    </main>
  );
}
