import { create } from "zustand";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import {
  architectureRegistry,
  type ProjectSlug,
} from "@/data/architectures";

export type IslandId =
  | "world"
  | "hub"
  | "portfolio"
  | "growth"
  | "library";

interface WorldState {
  activeIsland: IslandId;
  activeProjectSlug: ProjectSlug;
  activePostSlug: string | null;
  resumeDrawerOpen: boolean;
  hoveredIsland: IslandId | null;
  activeGrowthStage: string | null;

  flyToIsland: (island: IslandId) => void;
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
}

export const useWorldStore = create<WorldState>((set) => ({
  activeIsland: "world",
  activeProjectSlug: "ml-tutor",
  activePostSlug: null,
  resumeDrawerOpen: false,
  hoveredIsland: null,
  activeGrowthStage: null,

  setGrowthStage: (stageId) =>
    set({ activeGrowthStage: stageId, activeIsland: "growth" }),

  flyToIsland: (island) => {
    useArchStore.getState().resetOverview();
    set({
      activeIsland: island,
      activePostSlug: null,
      resumeDrawerOpen: false,
    });
  },

  selectProject: (slug, flyToPortfolio = true) => {
    useArchStore.getState().resetOverview();
    set((state) => ({
      activeProjectSlug: slug,
      activeIsland: flyToPortfolio ? "portfolio" : state.activeIsland,
      activePostSlug: null,
      resumeDrawerOpen: false,
    }));
  },

  openBlogPost: (slug) =>
    set({
      activeIsland: "library",
      activePostSlug: slug,
      resumeDrawerOpen: false,
    }),

  setResumeDrawerOpen: (open) =>
    set({
      resumeDrawerOpen: open,
      activePostSlug: null,
    }),

  setHoveredIsland: (island) => set({ hoveredIsland: island }),

  jumpFromPostToNode: (projectSlug, nodeId, scenarioId) => {
    const spec = architectureRegistry[projectSlug];
    useArchStore.getState().resetOverview();
    if (spec) {
      useArchStore.getState().applyDeepLink(spec, nodeId, scenarioId ?? null);
    }
    set({
      activeIsland: "portfolio",
      activeProjectSlug: projectSlug,
      activePostSlug: null,
      resumeDrawerOpen: false,
    });
  },
}));
