import { useRef, useState, type CSSProperties } from "react";
import { Hammer } from "lucide-react";
import { MATERIALS } from "../domain/config";
import type { GameSnapshot, TapResult } from "../domain/types";
import { MATERIAL_ASSETS } from "./materialAssets";
import { PhraseLayer, type VisiblePhrase } from "./PhraseLayer";

const SAFE_POSITIONS = [
  { x: 20, y: 15 },
  { x: 80, y: 15 },
  { x: 20, y: 38 },
  { x: 80, y: 38 },
  { x: 20, y: 68 },
  { x: 80, y: 68 },
];

interface Burst {
  id: number;
  x: number;
  y: number;
}

interface WoodfishStageProps {
  snapshot: GameSnapshot;
  onTap: (hit: boolean) => TapResult;
}

export function WoodfishStage({ snapshot, onTap }: WoodfishStageProps) {
  const materialId = snapshot.equippedMaterial;
  const material = MATERIALS[materialId];
  const asset = MATERIAL_ASSETS[materialId];
  const fish = snapshot.fishes[materialId];
  const damage = fish ? Math.min(1, Math.max(0, 1 - fish.durability / fish.maxDurability)) : 0;
  const fishRef = useRef<HTMLImageElement>(null);
  const malletRef = useRef<HTMLSpanElement>(null);
  const phraseIndex = useRef(0);
  const burstIndex = useRef(0);
  const [phrase, setPhrase] = useState<VisiblePhrase | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const handleTap = () => {
    const result = onTap(true);
    if (!result.accepted) return;

    phraseIndex.current += 1;
    const position =
      SAFE_POSITIONS[Math.floor(Math.random() * SAFE_POSITIONS.length)];
    setPhrase({
      id: phraseIndex.current,
      text: result.phrase ?? "心安",
      x: position.x,
      y: position.y,
      rare: result.rare,
    });

    burstIndex.current += 1;
    const id = burstIndex.current;
    setBursts((current) => [...current.slice(-3), { id, x: 50, y: 47 }]);
    window.setTimeout(() => {
      setBursts((current) => current.filter((burst) => burst.id !== id));
    }, 460);

    if (!snapshot.settings.reducedMotion) {
      fishRef.current?.animate(
        [
          { transform: "scale(1) rotate(0deg)" },
          { transform: "scale(0.92, 0.96) rotate(-1.6deg)" },
          { transform: "scale(1.025, 0.985) rotate(0.7deg)" },
          { transform: "scale(1) rotate(0deg)" },
        ],
        { duration: 170, easing: "ease-out" },
      );
      malletRef.current?.animate(
        [
          { transform: "translate(18px, -24px) rotate(18deg)" },
          { transform: "translate(-6px, 2px) rotate(-34deg)" },
          { transform: "translate(18px, -24px) rotate(18deg)" },
        ],
        { duration: 145, easing: "ease-in-out" },
      );
    }
  };

  const style = {
    "--material-accent": asset.accent,
    "--material-ink": asset.ink,
    "--damage": damage,
  } as CSSProperties;

  return (
    <section className="woodfish-stage" style={style} aria-label="敲击区">
      <div className="stage-rings" aria-hidden="true" />
      <div className="stage-watermark" aria-hidden="true">
        {snapshot.deckId === "calm" ? "静心" : "上岸"}
      </div>
      <PhraseLayer phrase={phrase} />
      <button
        type="button"
        className="woodfish-hitbox"
        data-testid="woodfish-hitbox"
        aria-label="敲木鱼"
        onPointerDown={(event) => {
          event.preventDefault();
          handleTap();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleTap();
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="mallet" ref={malletRef} aria-hidden="true">
          <Hammer size={46} strokeWidth={2.4} />
        </span>
        <span className={`woodfish-medallion material-${materialId}`}>
          <img
            src={asset.cutout}
            className="woodfish-cutout"
            alt={`${asset.name}木鱼`}
            draggable={false}
            ref={fishRef}
          />
          <span className="woodfish-shadow" aria-hidden="true" />
          <CrackOverlay damage={damage} />
        </span>
        <span className="tap-hint">轻敲一下</span>
      </button>
      {bursts.map((burst) => (
        <span
          key={burst.id}
          className="paper-burst"
          style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
          aria-hidden="true"
        >
          {Array.from({ length: 7 }, (_, index) => (
            <i key={index} style={{ "--particle": index } as CSSProperties} />
          ))}
        </span>
      ))}
      <div className="stage-caption">
        <span>{asset.title}</span>
        <strong>{material.name}</strong>
        <small>{asset.trait}</small>
      </div>
    </section>
  );
}

function CrackOverlay({ damage }: { damage: number }) {
  const paths = [
    "M150 34 L143 75 L151 103 L138 140",
    "M150 34 L172 65 L168 101 L185 124",
    "M143 75 L112 88 L98 111",
    "M168 101 L199 93 L217 105",
    "M138 140 L116 170 L122 201",
    "M150 132 L174 162 L170 204",
    "M98 111 L75 128",
    "M217 105 L239 125",
  ];
  return (
    <svg className="crack-overlay" viewBox="0 0 300 240" aria-hidden="true">
      {paths.map((path, index) => {
        const threshold = index * 0.045;
        const local = Math.max(0, Math.min(1, (damage - threshold) / 0.28));
        return (
          <path
            key={path}
            d={path}
            pathLength="120"
            strokeDasharray="120"
            strokeDashoffset={120 - local * 120}
            opacity={local}
          />
        );
      })}
    </svg>
  );
}
