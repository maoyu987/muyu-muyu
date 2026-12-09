import type { CSSProperties } from "react";

export interface VisiblePhrase {
  id: number;
  text: string;
  x: number;
  y: number;
  rare: boolean;
}

interface PhraseLayerProps {
  phrase: VisiblePhrase | null;
}

export function PhraseLayer({ phrase }: PhraseLayerProps) {
  if (!phrase) return null;
  const style = {
    "--phrase-x": `${phrase.x}%`,
    "--phrase-y": `${phrase.y}%`,
  } as CSSProperties;

  return (
    <span
      key={phrase.id}
      className={phrase.rare ? "floating-phrase rare" : "floating-phrase"}
      style={style}
      data-testid="phrase"
      aria-live="off"
    >
      {phrase.text}
    </span>
  );
}
