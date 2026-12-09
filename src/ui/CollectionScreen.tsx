import { BookOpen, LockKeyhole } from "lucide-react";
import type { GameSnapshot, MaterialId } from "../domain/types";
import { MATERIAL_ASSETS } from "./materialAssets";

interface CollectionScreenProps {
  snapshot: GameSnapshot;
}

const MATERIAL_ORDER: MaterialId[] = ["wood", "bamboo", "stone", "metal"];

export function CollectionScreen({ snapshot }: CollectionScreenProps) {
  return (
    <main className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">慢慢收齐</p>
          <h1>图鉴</h1>
        </div>
        <BookOpen size={22} aria-hidden="true" />
      </header>
      <div className="collection-grid">
        {MATERIAL_ORDER.map((id) => {
          const material = snapshot.materials[id];
          const asset = MATERIAL_ASSETS[id];
          const unlocked = material.unlocked;
          return (
            <article
              key={id}
              className={
                unlocked
                  ? "collection-card unlocked"
                  : "collection-card locked"
              }
              style={
                {
                  "--collection-accent": asset.accent,
                  "--collection-ink": asset.ink,
                } as React.CSSProperties
              }
            >
              <img src={asset.card} alt={`${asset.name}图鉴卡`} loading="lazy" />
              <div className="collection-overlay">
                {!unlocked && <LockKeyhole size={18} aria-hidden="true" />}
                <div>
                  <strong>{unlocked ? asset.title : "未解锁"}</strong>
                  <small>
                    {unlocked
                      ? material.breakCount > 0
                        ? `碎裂 ${material.breakCount} 次`
                        : "完整"
                      : asset.name}
                  </small>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="collection-note">每一次碎裂，都算数。</p>
    </main>
  );
}
