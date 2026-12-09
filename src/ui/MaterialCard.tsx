import { Check, Coins, LockKeyhole } from "lucide-react";
import { MATERIALS } from "../domain/config";
import type { ActionResult, GameSnapshot, MaterialId } from "../domain/types";
import { MATERIAL_ASSETS } from "./materialAssets";

interface MaterialCardProps {
  materialId: MaterialId;
  snapshot: GameSnapshot;
  onUnlock: (id: MaterialId) => ActionResult;
  onEquip: (id: MaterialId) => ActionResult;
  onFullPrice: (id: MaterialId) => ActionResult;
}

export function MaterialCard({
  materialId,
  snapshot,
  onUnlock,
  onEquip,
  onFullPrice,
}: MaterialCardProps) {
  const config = MATERIALS[materialId];
  const asset = MATERIAL_ASSETS[materialId];
  const material = snapshot.materials[materialId];
  const fish = snapshot.fishes[materialId];
  const equipped = snapshot.equippedMaterial === materialId;
  const canAffordUnlock = snapshot.scraps >= config.unlockPrice;

  let actionLabel = "已拥有";
  let action: (() => ActionResult) | null = null;
  let disabled = false;

  if (!material.unlocked) {
    actionLabel = canAffordUnlock
      ? `解锁 ${config.unlockPrice.toLocaleString("zh-CN")}`
      : `还差 ${Math.ceil(config.unlockPrice - snapshot.scraps).toLocaleString("zh-CN")} 碎屑`;
    action = () => onUnlock(materialId);
    disabled = !canAffordUnlock;
  } else if (fish && !equipped) {
    actionLabel = "装备";
    action = () => onEquip(materialId);
  } else if (fish && equipped) {
    actionLabel = "使用中";
    disabled = true;
  } else if (!fish) {
    actionLabel =
      snapshot.scraps >= config.unlockPrice
        ? `全价重购 ${config.unlockPrice.toLocaleString("zh-CN")}`
        : `还差 ${Math.ceil(config.unlockPrice - snapshot.scraps).toLocaleString("zh-CN")} 碎屑`;
    action = () => onFullPrice(materialId);
    disabled = snapshot.scraps < config.unlockPrice;
  }

  return (
    <article
      className={[
        "material-card",
        material.unlocked ? "is-unlocked" : "is-locked",
        equipped ? "is-equipped" : "",
      ].join(" ")}
      style={{ "--card-accent": asset.accent, "--card-ink": asset.ink } as React.CSSProperties}
    >
      <div className="material-image">
        <img src={asset.card} alt={`${asset.name}木鱼卡面`} loading="lazy" />
        {!material.unlocked && (
          <span className="lock-badge">
            <LockKeyhole size={15} aria-hidden="true" />
            未解锁
          </span>
        )}
        {equipped && (
          <span className="equipped-badge">
            <Check size={15} aria-hidden="true" />
            使用中
          </span>
        )}
      </div>
      <div className="material-copy">
        <div>
          <p className="material-kicker">{asset.name}</p>
          <h3>{asset.title}</h3>
        </div>
        <p>{asset.trait}</p>
        <div className="material-meta">
          <span>TTK {config.ttk.toLocaleString("zh-CN")}</span>
          <span>单次 +{config.scrapPerTap}</span>
        </div>
        <button
          type="button"
          className="action-button card-action"
          disabled={disabled || !action}
          onClick={() => action?.()}
        >
          {!disabled && actionLabel.includes("重购") ? (
            <Coins size={16} aria-hidden="true" />
          ) : null}
          {actionLabel}
        </button>
        {material.unlocked && !fish && material.residualCount > 0 && (
          <p className="reforge-hint">仓库里有残骸，可半价再制</p>
        )}
      </div>
    </article>
  );
}
