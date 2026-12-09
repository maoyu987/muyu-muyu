import { useState } from "react";
import { Fish, Hammer, Sparkles } from "lucide-react";
import { MALLET_MULTIPLIERS, MALLET_UPGRADE_PRICES, MATERIALS } from "../domain/config";
import type { ActionResult, GameSnapshot, MaterialId } from "../domain/types";
import { MaterialCard } from "./MaterialCard";

interface ShopScreenProps {
  snapshot: GameSnapshot;
  onUnlock: (id: MaterialId) => ActionResult;
  onEquip: (id: MaterialId) => ActionResult;
  onFullPrice: (id: MaterialId) => ActionResult;
  onUpgradeMallet: () => ActionResult;
}

export function ShopScreen({
  snapshot,
  onUnlock,
  onEquip,
  onFullPrice,
  onUpgradeMallet,
}: ShopScreenProps) {
  const [segment, setSegment] = useState<"materials" | "mallet">("materials");
  const nextPrice =
    snapshot.malletLevel < 4 ? MALLET_UPGRADE_PRICES[snapshot.malletLevel] : null;

  return (
    <main className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">逛一逛</p>
          <h1>商店</h1>
        </div>
        <span className="balance">
          <Sparkles size={16} aria-hidden="true" />
          {Math.floor(snapshot.scraps).toLocaleString("zh-CN")}
        </span>
      </header>

      <div className="segmented" role="tablist" aria-label="商店分类">
        <button
          type="button"
          role="tab"
          aria-selected={segment === "materials"}
          className={segment === "materials" ? "active" : ""}
          onClick={() => setSegment("materials")}
        >
          <Fish size={17} aria-hidden="true" />
          木鱼
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === "mallet"}
          className={segment === "mallet" ? "active" : ""}
          onClick={() => setSegment("mallet")}
        >
          <Hammer size={17} aria-hidden="true" />
          木槌
        </button>
      </div>

      {segment === "materials" ? (
        <section className="card-stack" aria-label="木鱼材质">
          {(["wood", "bamboo", "stone", "metal"] as MaterialId[]).map((id) => (
            <MaterialCard
              key={id}
              materialId={id}
              snapshot={snapshot}
              onUnlock={onUnlock}
              onEquip={onEquip}
              onFullPrice={onFullPrice}
            />
          ))}
        </section>
      ) : (
        <section className="mallet-panel" aria-label="木槌升级">
          <div className="mallet-hero">
            <div className="mallet-illustration" aria-hidden="true">
              <Hammer size={48} strokeWidth={2.3} />
            </div>
            <div>
              <p className="material-kicker">当前木槌</p>
              <h2 data-testid="mallet-level">Lv.{snapshot.malletLevel}</h2>
              <p>敲击力与收益倍率 ×{MALLET_MULTIPLIERS[snapshot.malletLevel]}</p>
            </div>
          </div>
          <div className="mallet-ladder">
            {MALLET_MULTIPLIERS.map((multiplier, level) => (
              <div
                key={level}
                className={
                  level === snapshot.malletLevel
                    ? "ladder-row current"
                    : level < snapshot.malletLevel
                      ? "ladder-row completed"
                      : "ladder-row"
                }
              >
                <span>Lv.{level}</span>
                <strong>×{multiplier}</strong>
                <small>
                  {level === 0
                    ? "初始"
                    : `${MALLET_UPGRADE_PRICES[level - 1].toLocaleString("zh-CN")} 碎屑`}
                </small>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="action-button primary-action"
            aria-label="升级木槌"
            disabled={nextPrice === null || snapshot.scraps < nextPrice}
            onClick={() => onUpgradeMallet()}
          >
            {nextPrice === null
              ? "已满级"
              : snapshot.scraps >= nextPrice
                ? `升级木槌 · ${nextPrice.toLocaleString("zh-CN")} 碎屑`
                : `还差 ${Math.ceil(nextPrice - snapshot.scraps).toLocaleString("zh-CN")} 碎屑`}
          </button>
          <p className="panel-note">
            当前材质：{MATERIALS[snapshot.equippedMaterial].name}
          </p>
        </section>
      )}
    </main>
  );
}
