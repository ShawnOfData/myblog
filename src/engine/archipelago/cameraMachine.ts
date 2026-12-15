import type { ProjectSlug } from "@/data/architectures";

export type IslandId =
  | "world"
  | "hub"
  | "portfolio"
  | "growth"
  | "library";

export type ScenicViewId =
  | "overview"
  | "residence"
  | "mountains"
  | "harbor";

export type CameraMode =
  | "intro"
  | "overview"
  | "focus"
  | "content"
  | "return"
  | "error";

export const ISLAND_CENTERS: Record<
  Exclude<IslandId, "world">,
  [number, number, number]
> = {
  hub: [0, 5.8, -1.0],
  portfolio: [7.2, 4.4, 3.6],
  growth: [-1.5, 7.2, -12.0],
  library: [8.5, 4.8, -4.5],
};

export const SCENIC_VIEW_META: Record<
  ScenicViewId,
  { label: string; target: [number, number, number]; zoomDivW: number; zoomDivH: number }
> = {
  overview: {
    label: "全岛全景",
    target: [0.6, 3.2, 0.2],
    zoomDivW: 74,
    zoomDivH: 46,
  },
  residence: {
    label: "中央住宅",
    target: [0.0, 6.2, -1.0],
    zoomDivW: 24,
    zoomDivH: 15,
  },
  mountains: {
    label: "山脉森林",
    target: [-1.5, 7.4, -10.5],
    zoomDivW: 36,
    zoomDivH: 22,
  },
  harbor: {
    label: "海岸码头",
    target: [4.2, 2.5, 7.6],
    zoomDivW: 31,
    zoomDivH: 19,
  },
};

export const CAMERA_TRANSITIONS: Record<CameraMode, CameraMode[]> = {
  intro: ["overview", "focus", "content", "error"],
  overview: ["focus", "content", "return", "error"],
  focus: ["focus", "content", "return", "overview", "error"],
  content: ["focus", "return", "overview", "error"],
  return: ["overview", "focus", "content", "error"],
  error: ["overview", "focus"],
};

export function canTransitionCamera(from: CameraMode, to: CameraMode): boolean {
  if (from === to) return true;
  return CAMERA_TRANSITIONS[from].includes(to);
}

export interface CameraComputeInput {
  activeIsland: IslandId;
  activeProjectSlug: ProjectSlug;
  expandedMacroId: string | null;
  cameraMode: CameraMode;
  scenicView?: ScenicViewId;
  width: number;
  height: number;
}

export interface CameraComputeOutput {
  target: [number, number, number];
  zoom: number;
}

export function computeCameraTarget({
  activeIsland,
  cameraMode,
  scenicView = "overview",
  width,
  height,
}: CameraComputeInput): CameraComputeOutput {
  const w = Math.max(320, width);
  const h = Math.max(320, height);

  if (cameraMode === "intro" && activeIsland === "world" && scenicView === "overview") {
    const z = Math.min(w / 78, h / 48);
    return {
      target: [0.8, 3.6, -0.4],
      zoom: Math.max(11, Math.min(18, z)),
    };
  }

  if (activeIsland === "world") {
    const preset = SCENIC_VIEW_META[scenicView];
    const z = Math.min(w / preset.zoomDivW, h / preset.zoomDivH);
    const minZ = scenicView === "overview" ? 11 : 24;
    const maxZ = scenicView === "overview" ? 25 : 66;
    return {
      target: [...preset.target],
      zoom: Math.max(minZ, Math.min(maxZ, z)),
    };
  }

  if (activeIsland === "hub") {
    const z = Math.min(w / 24, h / 15.5);
    return {
      target: [...ISLAND_CENTERS.hub],
      zoom: Math.max(26, Math.min(64, z)),
    };
  }

  if (activeIsland === "growth") {
    const z = Math.min(w / 32, h / 20);
    return {
      target: [...ISLAND_CENTERS.growth],
      zoom: Math.max(22, Math.min(54, z)),
    };
  }

  if (activeIsland === "library") {
    const z = Math.min(w / 28, h / 18);
    return {
      target: [...ISLAND_CENTERS.library],
      zoom: Math.max(24, Math.min(56, z)),
    };
  }

  const availW = w >= 1024 ? w - 360 : w;
  const z = Math.min(availW / 28, h / 18);
  return {
    target: w >= 1024 ? [8.0, 4.4, 2.8] : [...ISLAND_CENTERS.portfolio],
    zoom: Math.max(20, Math.min(50, z)),
  };
}
