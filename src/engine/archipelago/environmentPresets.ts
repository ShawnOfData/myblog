export type EnvironmentPresetId = "dawn" | "day" | "sunset" | "night";

export type QualityTier = "high" | "medium" | "low";

export interface EnvironmentPresetConfig {
  id: EnvironmentPresetId;
  label: string;
  enLabel: string;
  atmosphereHint: string;
  background: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  waterColor: string;
  waterOpacity: number;
  gridCellColor: string;
  gridSectionColor: string;
  ambientColor: string;
  ambientIntensity: number;
  directionalPosition: [number, number, number];
  directionalColor: string;
  directionalIntensity: number;
  fillColor: string;
  fillIntensity: number;
  lightformers: [string, string, string];
  emissiveBoost: number;
  isDarkScene: boolean;
}

export const ENVIRONMENT_PRESETS: Record<
  EnvironmentPresetId,
  EnvironmentPresetConfig
> = {
  dawn: {
    id: "dawn",
    label: "晨曦",
    enLabel: "Dawn",
    atmosphereHint: "柔和冷暖交界 · 薄雾",
    background: "#EAE7E1",
    fogColor: "#EAE7E1",
    fogNear: 34,
    fogFar: 92,
    waterColor: "#B8C7C4",
    waterOpacity: 0.42,
    gridCellColor: "#DED9CE",
    gridSectionColor: "#CFC8B8",
    ambientColor: "#DCE7F5",
    ambientIntensity: 0.72,
    directionalPosition: [22, 18, 16],
    directionalColor: "#FFD9B8",
    directionalIntensity: 0.88,
    fillColor: "#B7D0EC",
    fillIntensity: 0.38,
    lightformers: ["#F6F3EC", "#FFE1C4", "#CBDDF2"],
    emissiveBoost: 0.35,
    isDarkScene: false,
  },
  day: {
    id: "day",
    label: "白昼",
    enLabel: "Day",
    atmosphereHint: "自然明亮 · 清晰",
    background: "#F3F1E9",
    fogColor: "#F3F1E9",
    fogNear: 42,
    fogFar: 108,
    waterColor: "#B8D0CE",
    waterOpacity: 0.36,
    gridCellColor: "#E6E2D7",
    gridSectionColor: "#D8D2C4",
    ambientColor: "#FFFFFF",
    ambientIntensity: 0.78,
    directionalPosition: [18, 28, 20],
    directionalColor: "#FFFDF7",
    directionalIntensity: 0.98,
    fillColor: "#DCEAF7",
    fillIntensity: 0.25,
    lightformers: ["#FFFFFF", "#FFF8EB", "#EFF6FF"],
    emissiveBoost: 0.15,
    isDarkScene: false,
  },
  sunset: {
    id: "sunset",
    label: "日落",
    enLabel: "Sunset",
    atmosphereHint: "金色侧光 · 长阴影",
    background: "#EFE4D4",
    fogColor: "#EFE4D4",
    fogNear: 32,
    fogFar: 90,
    waterColor: "#C5B49F",
    waterOpacity: 0.44,
    gridCellColor: "#E0D1BE",
    gridSectionColor: "#CFBBA3",
    ambientColor: "#F4D6BA",
    ambientIntensity: 0.65,
    directionalPosition: [26, 12, 16],
    directionalColor: "#FFB677",
    directionalIntensity: 1.12,
    fillColor: "#A9B5D9",
    fillIntensity: 0.35,
    lightformers: ["#F7E8D6", "#FFC187", "#C6CCE3"],
    emissiveBoost: 0.55,
    isDarkScene: false,
  },
  night: {
    id: "night",
    label: "静夜",
    enLabel: "Night",
    atmosphereHint: "深蓝环境光 · 建筑暖光",
    background: "#172126",
    fogColor: "#172126",
    fogNear: 30,
    fogFar: 86,
    waterColor: "#13222B",
    waterOpacity: 0.62,
    gridCellColor: "#24343C",
    gridSectionColor: "#2F444E",
    ambientColor: "#6384A6",
    ambientIntensity: 0.52,
    directionalPosition: [-14, 24, 18],
    directionalColor: "#9EC2EA",
    directionalIntensity: 0.68,
    fillColor: "#3A5470",
    fillIntensity: 0.35,
    lightformers: ["#415A75", "#FFCF96", "#2B445E"],
    emissiveBoost: 1.0,
    isDarkScene: true,
  },
};

export const ENVIRONMENT_PRESET_ORDER: EnvironmentPresetId[] = [
  "dawn",
  "day",
  "sunset",
  "night",
];

export interface QualityTierConfig {
  id: QualityTier;
  label: string;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  contactShadows: boolean;
  envResolution: number;
  treeDensity: number;
  rockDensity: number;
  enableWaterRipple: boolean;
  enableNightParticles: boolean;
}

export const QUALITY_CONFIGS: Record<QualityTier, QualityTierConfig> = {
  high: {
    id: "high",
    label: "高画质",
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 1024,
    contactShadows: true,
    envResolution: 256,
    treeDensity: 1.0,
    rockDensity: 1.0,
    enableWaterRipple: true,
    enableNightParticles: true,
  },
  medium: {
    id: "medium",
    label: "中画质",
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 512,
    contactShadows: false,
    envResolution: 128,
    treeDensity: 0.55,
    rockDensity: 0.55,
    enableWaterRipple: true,
    enableNightParticles: true,
  },
  low: {
    id: "low",
    label: "低功耗",
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 256,
    contactShadows: false,
    envResolution: 0,
    treeDensity: 0.25,
    rockDensity: 0.25,
    enableWaterRipple: false,
    enableNightParticles: false,
  },
};

export const QUALITY_TIER_ORDER: QualityTier[] = ["high", "medium", "low"];

export function detectDefaultQualityTier(opts?: {
  width?: number;
  cores?: number;
  reducedMotion?: boolean;
}): QualityTier {
  if (!opts && typeof window === "undefined") {
    return "high";
  }

  const width =
    opts?.width ?? (typeof window !== "undefined" ? window.innerWidth : 1440);
  const cores =
    opts?.cores ??
    (typeof navigator !== "undefined" && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 8);
  const reducedMotion =
    opts?.reducedMotion ??
    (typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false);

  if (reducedMotion || width < 768 || cores <= 4) {
    return width < 640 ? "low" : "medium";
  }
  if (width < 1024) {
    return "medium";
  }
  return "high";
}
