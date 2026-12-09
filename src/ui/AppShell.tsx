import { useState } from "react";
import { useGame } from "../app/useGame";
import { AppTab, BottomNav } from "./BottomNav";
import { CollectionScreen } from "./CollectionScreen";
import { DebugPanel, isDebugAllowed } from "./DebugPanel";
import { MainScreen } from "./MainScreen";
import { Onboarding } from "./Onboarding";
import { ShopScreen } from "./ShopScreen";
import { WarehouseScreen } from "./WarehouseScreen";

export function AppShell() {
  const game = useGame();
  const [tab, setTab] = useState<AppTab>("tap");

  if (!game.snapshot.settings.hasStarted) {
    return <Onboarding onStart={game.selectDeck} />;
  }

  return (
    <div className="game-app">
      <div className="screen-viewport">
        {tab === "tap" && (
          <MainScreen
            snapshot={game.snapshot}
            onTap={game.tap}
            onSelectDeck={game.selectDeck}
            onSetMuted={game.setMuted}
            onSetReducedMotion={game.setReducedMotion}
          />
        )}
        {tab === "shop" && (
          <ShopScreen
            snapshot={game.snapshot}
            onUnlock={game.unlockMaterial}
            onEquip={game.equipMaterial}
            onFullPrice={game.buyMaterialAtFullPrice}
            onUpgradeMallet={game.upgradeMallet}
          />
        )}
        {tab === "warehouse" && (
          <WarehouseScreen
            snapshot={game.snapshot}
            onEquip={game.equipMaterial}
            onReforge={game.reforgeMaterial}
          />
        )}
        {tab === "collection" && <CollectionScreen snapshot={game.snapshot} />}
      </div>
      <BottomNav active={tab} onChange={setTab} />
      {isDebugAllowed() && (
        <DebugPanel snapshot={game.snapshot} onPatch={game.debugPatch} />
      )}
    </div>
  );
}
