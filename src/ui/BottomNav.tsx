import { BookOpen, Fish, PackageOpen, Store } from "lucide-react";

export type AppTab = "tap" | "shop" | "warehouse" | "collection";

const ITEMS = [
  { id: "tap" as const, label: "敲击", Icon: Fish },
  { id: "shop" as const, label: "商店", Icon: Store },
  { id: "warehouse" as const, label: "仓库", Icon: PackageOpen },
  { id: "collection" as const, label: "图鉴", Icon: BookOpen },
];

interface BottomNavProps {
  active: AppTab;
  onChange: (tab: AppTab) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="主要导航">
      {ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={active === id ? "nav-item active" : "nav-item"}
          aria-current={active === id ? "page" : undefined}
          aria-label={label}
          onClick={() => onChange(id)}
        >
          <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
