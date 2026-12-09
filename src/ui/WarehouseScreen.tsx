import { PackageOpen, Repeat2, Sparkles } from "lucide-react";
import { MATERIALS } from "../domain/config";
import type { ActionResult, GameSnapshot, MaterialId } from "../domain/types";
import { MATERIAL_ASSETS } from "./materialAssets";

interface WarehouseScreenProps {
  snapshot: GameSnapshot;
  onEquip: (id: MaterialId) => ActionResult;
  onReforge: (id: MaterialId) => ActionResult;
}

const MATERIAL_ORDER: MaterialId[] = ["wood", "bamboo", "stone", "metal"];

export function WarehouseScreen({
  snapshot,
  onEquip,
  onReforge,
}: WarehouseScreenProps) {
  const hasResidual = (["bamboo", "stone", "metal"] as MaterialId[]).some(
    (id) => snapshot.materials[id].residualCount > 0,
  );
  return (
    <main className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">整理一下</p>
          <h1>仓库</h1>
        </div>
        <span className="balance">
          <Sparkles size={16} aria-hidden="true" />
          {Math.floor(snapshot.scraps).toLocaleString("zh-CN")}
        </span>
      </header>

      <section className="warehouse-section">
        <div className="section-title">
          <h2>待用木鱼</h2>
          <span>{MATERIAL_ORDER.filter((id) => snapshot.fishes[id]).length} 只</span>
        </div>
        <div className="fish-inventory">
          {MATERIAL_ORDER.map((id) => {
            const fish = snapshot.fishes[id];
            if (!fish) return null;
            const asset = MATERIAL_ASSETS[id];
            const equipped = snapshot.equippedMaterial === id;
            return (
              <article
                key={id}
                className={equipped ? "inventory-fish equipped" : "inventory-fish"}
              >
                <img src={asset.hero} alt="" />
                <div>
                  <strong>{asset.name}</strong>
                  <small>
                    耐久 {Math.ceil(fish.durability).toLocaleString("zh-CN")}
                  </small>
                </div>
                <button
                  type="button"
                  className="mini-button"
                  disabled={equipped}
                  aria-label={`装备${asset.name}`}
                  onClick={() => onEquip(id)}
                >
                  {equipped ? "使用中" : "装备"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="warehouse-section">
        <div className="section-title">
          <h2>材质残骸</h2>
          <span>半价再制</span>
        </div>
        <div className="residual-stack">
          {hasResidual && (["bamboo", "stone", "metal"] as MaterialId[]).map((id) => {
            const state = snapshot.materials[id];
            const config = MATERIALS[id];
            const asset = MATERIAL_ASSETS[id];
            const canReforge =
              state.unlocked &&
              state.residualCount > 0 &&
              !snapshot.fishes[id] &&
              snapshot.scraps >= config.reforgePrice;
            return (
              <article
                key={id}
                className={state.residualCount > 0 ? "residual-card has-item" : "residual-card"}
              >
                <img src={asset.hero} alt="" />
                <div>
                  <strong>{asset.name}残骸</strong>
                  <small>持有 {state.residualCount} · 再制 {config.reforgePrice}</small>
                </div>
                {state.residualCount > 0 ? (
                  <button
                    type="button"
                    className="mini-button"
                    aria-label={`再制${asset.name}`}
                    disabled={!canReforge}
                    onClick={() => onReforge(id)}
                  >
                    <Repeat2 size={15} aria-hidden="true" />
                    {snapshot.fishes[id]
                      ? "已有"
                      : snapshot.scraps < config.reforgePrice
                        ? "不足"
                        : "再制"}
                  </button>
                ) : (
                  <span className="residual-zero">暂无</span>
                )}
              </article>
            );
          })}
          {!hasResidual && (
            <div className="empty-state">
              <PackageOpen size={24} aria-hidden="true" />
              <p>敲碎有材质的木鱼，残骸会放进这里。</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
