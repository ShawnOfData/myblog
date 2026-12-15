import {
  portfolioProjectMap,
  type ProjectSlug,
} from "@/data/architectures";

export type IslandId =
  | "world"
  | "hub"
  | "portfolio"
  | "growth"
  | "library";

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
  hub: [0, 0, 0],
  portfolio: [12.5, 0, -12.5],
  library: [-11.5, 0, -11.5],
  growth: [-11.5, 0, 11.5],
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
  width: number;
  height: number;
}

export interface CameraComputeOutput {
  target: [number, number, number];
  zoom: number;
}

export function computeCameraTarget({
  activeIsland,
  activeProjectSlug,
  expandedMacroId,
  cameraMode,
  width,
  height,
}: CameraComputeInput): CameraComputeOutput {
  const w = Math.max(320, width);
  const h = Math.max(320, height);

  if (cameraMode === "intro" && activeIsland === "world") {
    const z = Math.min(w / 62, h / 29);
    return {
      target: [1.5, 1.2, -3.5],
      zoom: Math.max(13, Math.min(24, z)),
    };
  }

  if (activeIsland === "world") {
    const z = Math.min(w / 54, h / 25);
    return {
      target: [0.5, 0, -2.5],
      zoom: Math.max(15, Math.min(29, z)),
    };
  }

  if (activeIsland === "growth") {
    const [cx, , cz] = ISLAND_CENTERS.growth;
    const z = Math.min(w / 19, h / 14);
    // Nudge toward screen-up so the bottom timeline card never covers the stairs
    return {
      target: [cx + 1.3, 0.6, cz + 1.3],
      zoom: Math.max(36, Math.min(60, z)),
    };
  }

  if (activeIsland === "hub") {
    const z = Math.min(w / 14, h / 10.5);
    return {
      target: [0, 0.3, 0],
      zoom: Math.max(46, Math.min(82, z)),
    };
  }

  if (activeIsland === "library") {
    const [cx, , cz] = ISLAND_CENTERS.library;
    const z = Math.min(w / 15.5, h / 11);
    return {
      target: [cx, 0.5, cz],
      zoom: Math.max(42, Math.min(72, z)),
    };
  }

  // Focused on the unified Portfolio Exhibition Island
  const center = ISLAND_CENTERS.portfolio;
  const spec = portfolioProjectMap[activeProjectSlug].spec;
  let tx = center[0];
  let ty = 0.25;
  let tz = center[2];

  if (expandedMacroId) {
    const mod = spec.macroModules.find((m) => m.id === expandedMacroId);
    if (mod) {
      tx = center[0] + mod.position[0] * 0.55 - 0.5;
      ty = 0.55;
      tz = center[2] + mod.position[2] * 0.55 - 0.5;
    }
  }

  // Shift target along +screenRight (+x, -z) on desktop so the right sidebar never overlaps the 5 diamonds
  const availW = w >= 1024 ? w - 360 : w;
  if (w >= 1024 && !expandedMacroId) {
    tx += 2.25;
    tz -= 2.25;
  }
  const z = Math.min(availW / 20.5, h / 14.8);
  return {
    target: [tx, ty, tz],
    zoom: Math.max(24, Math.min(48, z)),
  };
}
