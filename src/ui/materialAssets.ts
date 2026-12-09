import onboarding from "../assets/reference/onboarding.jpg";
import cutoutBamboo from "../assets/reference/cutout-bamboo.png";
import cutoutMetal from "../assets/reference/cutout-metal.png";
import cutoutStone from "../assets/reference/cutout-stone.png";
import cutoutWood from "../assets/reference/cutout-wood.png";
import tileBamboo from "../assets/reference/tile-bamboo.jpg";
import tileMetal from "../assets/reference/tile-metal.jpg";
import tileStone from "../assets/reference/tile-stone.jpg";
import tileWood from "../assets/reference/tile-wood.jpg";
import type { MaterialId } from "../domain/types";

interface MaterialAsset {
  name: string;
  title: string;
  trait: string;
  card: string;
  hero: string;
  cutout: string;
  accent: string;
  ink: string;
}

export const ONBOARDING_IMAGE = onboarding;

export const MATERIAL_ASSETS: Record<MaterialId, MaterialAsset> = {
  wood: {
    name: "木质",
    title: "稳稳当当",
    trait: "速度与收益均衡",
    card: tileWood,
    hero: tileWood,
    cutout: cutoutWood,
    accent: "#e8a04b",
    ink: "#70431e",
  },
  bamboo: {
    name: "竹质",
    title: "轻快上岸",
    trait: "碎得更快，节奏更轻",
    card: tileBamboo,
    hero: tileBamboo,
    cutout: cutoutBamboo,
    accent: "#a8c86f",
    ink: "#38552c",
  },
  stone: {
    name: "石质",
    title: "厚重有回响",
    trait: "更耐敲，单次收益更高",
    card: tileStone,
    hero: tileStone,
    cutout: cutoutStone,
    accent: "#d58d9c",
    ink: "#673847",
  },
  metal: {
    name: "金属",
    title: "连击生金",
    trait: "连击更快，收益上限更高",
    card: tileMetal,
    hero: tileMetal,
    cutout: cutoutMetal,
    accent: "#e0ad45",
    ink: "#6b4316",
  },
};
