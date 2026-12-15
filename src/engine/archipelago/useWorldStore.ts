import { create } from "zustand";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import {
  architectureRegistry,
  type ProjectSlug,
} from "@/data/architectures";
import {
  canTransitionCamera,
  type CameraMode,
  type IslandId,
  type ScenicViewId,
} from "@/engine/archipelago/cameraMachine";
import type {
  EnvironmentPresetId,
  QualityTier,
} from "@/engine/archipelago/environmentPresets";

export type { IslandId, CameraMode, ScenicViewId };

interface WorldState {
  activeIsland: IslandId;
  activeProjectSlug: ProjectSlug;
  activePostSlug: string | null;
  resumeDrawerOpen: boolean;
  hoveredIsland: IslandId | null;
  activeGrowthStage: string | null;

  scenicView: ScenicViewId;
  cameraMode: CameraMode;
  cameraRequestId: number;
  environmentPreset: EnvironmentPresetId;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  sceneFallback2D: boolean;
  sceneError: string | null;

  flyToIsland: (island: IslandId) => void;
  setScenicView: (view: ScenicViewId) => void;
  selectProject: (slug: ProjectSlug, flyToPortfolio?: boolean) => void;
  setGrowthStage: (stageId: string | null) => void;
  openBlogPost: (slug: string | null) => void;
  setResumeDrawerOpen: (open: boolean) => void;
  setHoveredIsland: (island: IslandId | null) => void;
  jumpFromPostToNode: (
    projectSlug: ProjectSlug,
    nodeId: string,
    scenarioId?: string
  ) => void;

  skipIntro: () => void;
  completeIntro: () => void;
  setCameraMode: (mode: CameraMode) => void;
  returnToOverview: () => void;
  setEnvironmentPreset: (preset: EnvironmentPresetId) => void;
  setQualityTier: (tier: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  setSceneFallback2D: (fallback: boolean) => void;
  reportSceneError: (message: string | null) => void;
  handleEscape: () => void;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  activeIsland: "world",
  activeProjectSlug: "ml-tutor",
  activePostSlug: null,
  resumeDrawerOpen: false,
  hoveredIsland: null,
  activeGrowthStage: null,

  scenicView: "overview",
  cameraMode: "intro",
  cameraRequestId: 0,
  environmentPreset: "day",
  qualityTier: "high",
  reducedMotion: false,
  sceneFallback2D: false,
  sceneError: null,

  setGrowthStage: (stageId) =>
    set((state) => ({
      activeGrowthStage: stageId,
      activeIsland: "growth",
      scenicView: "mountains",
      cameraMode: "focus",
      cameraRequestId: state.cameraRequestId + 1,
    })),

  flyToIsland: (island) => {
    useArchStore.getState().resetOverview();
    set((state) => {
      const nextMode: CameraMode =
        island === "world"
          ? state.activeIsland === "world"
            ? "overview"
            : "return"
          : "focus";
      const nextScenic: ScenicViewId =
        island === "hub"
          ? "residence"
          : island === "growth"
            ? "mountains"
            : "overview";
      return {
        activeIsland: island,
        activePostSlug: null,
        resumeDrawerOpen: false,
        scenicView: nextScenic,
        cameraMode: canTransitionCamera(state.cameraMode, nextMode)
          ? nextMode
          : "overview",
        cameraRequestId: state.cameraRequestId + 1,
      };
    });
  },

  setScenicView: (view) =>
    set((state) => ({
      activeIsland: "world",
      activePostSlug: null,
      resumeDrawerOpen: false,
      scenicView: view,
      cameraMode: view === "overview" ? "overview" : "focus",
      cameraRequestId: state.cameraRequestId + 1,
    })),

  selectProject: (slug, flyToPortfolio = true) => {
    useArchStore.getState().resetOverview();
    set((state) => ({
      activeProjectSlug: slug,
      activeIsland: flyToPortfolio ? "portfolio" : state.activeIsland,
      activePostSlug: null,
      resumeDrawerOpen: false,
      cameraMode: flyToPortfolio ? "focus" : state.cameraMode,
      cameraRequestId: flyToPortfolio
        ? state.cameraRequestId + 1
        : state.cameraRequestId,
    }));
  },

  openBlogPost: (slug) =>
    set((state) => ({
      activeIsland: "library",
      activePostSlug: slug,
      resumeDrawerOpen: false,
      cameraMode: slug ? "content" : "focus",
      cameraRequestId: state.cameraRequestId + 1,
    })),

  setResumeDrawerOpen: (open) =>
    set((state) => ({
      resumeDrawerOpen: open,
      activePostSlug: null,
      cameraMode: open
        ? "content"
        : state.activeIsland === "world"
          ? state.scenicView === "overview"
            ? "overview"
            : "focus"
          : "focus",
      cameraRequestId: state.cameraRequestId + 1,
    })),

  setHoveredIsland: (island) => set({ hoveredIsland: island }),

  jumpFromPostToNode: (projectSlug, nodeId, scenarioId) => {
    const spec = architectureRegistry[projectSlug];
    useArchStore.getState().resetOverview();
    if (spec) {
      useArchStore.getState().applyDeepLink(spec, nodeId, scenarioId ?? null);
    }
    set((state) => ({
      activeIsland: "portfolio",
      activeProjectSlug: projectSlug,
      activePostSlug: null,
      resumeDrawerOpen: false,
      cameraMode: "focus",
      cameraRequestId: state.cameraRequestId + 1,
    }));
  },

  skipIntro: () =>
    set((state) => {
      if (state.cameraMode !== "intro") return state;
      return {
        cameraMode: "overview",
        cameraRequestId: state.cameraRequestId + 1,
      };
    }),

  completeIntro: () =>
    set((state) => {
      if (state.cameraMode !== "intro") return state;
      return { cameraMode: "overview" };
    }),

  setCameraMode: (mode) =>
    set((state) => {
      if (!canTransitionCamera(state.cameraMode, mode)) return state;
      return { cameraMode: mode };
    }),

  returnToOverview: () => {
    useArchStore.getState().resetOverview();
    set((state) => ({
      activeIsland: "world",
      activePostSlug: null,
      resumeDrawerOpen: false,
      scenicView: "overview",
      cameraMode:
        state.activeIsland === "world" && state.scenicView === "overview"
          ? "overview"
          : "return",
      cameraRequestId: state.cameraRequestId + 1,
    }));
  },

  setEnvironmentPreset: (preset) => set({ environmentPreset: preset }),

  setQualityTier: (tier) => set({ qualityTier: tier }),

  setReducedMotion: (reduced) =>
    set((state) => ({
      reducedMotion: reduced,
      cameraMode:
        reduced && state.cameraMode === "intro"
          ? "overview"
          : state.cameraMode,
    })),

  setSceneFallback2D: (fallback) =>
    set((state) => ({
      sceneFallback2D: fallback,
      sceneError: fallback ? state.sceneError : null,
      cameraMode: fallback ? "error" : "overview",
      cameraRequestId: state.cameraRequestId + 1,
    })),

  reportSceneError: (message) =>
    set({
      sceneError: message,
      sceneFallback2D: Boolean(message),
      cameraMode: message ? "error" : "overview",
    }),

  handleEscape: () => {
    const state = get();
    if (state.resumeDrawerOpen) {
      state.setResumeDrawerOpen(false);
      return;
    }
    if (state.activePostSlug) {
      state.openBlogPost(null);
      return;
    }
    const archState = useArchStore.getState();
    if (
      state.activeIsland === "portfolio" &&
      (archState.expandedMacroId !== null ||
        archState.activeScenarioId !== null ||
        archState.activeInsightId !== null)
    ) {
      archState.resetOverview();
      set((s) => ({ cameraRequestId: s.cameraRequestId + 1 }));
      return;
    }
    if (state.activeIsland !== "world" || state.scenicView !== "overview") {
      state.returnToOverview();
      return;
    }
    if (state.cameraMode === "intro") {
      state.skipIntro();
    }
  },
}));
