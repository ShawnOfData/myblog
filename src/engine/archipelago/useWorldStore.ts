import { create } from "zustand";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import { architectureRegistry } from "@/data/architectures";

export type IslandId =
  | "world"
  | "hub"
  | "growth"
  | "ml-tutor"
  | "veteran-platform"
  | "library";

interface WorldState {
  activeIsland: IslandId;
  activePostSlug: string | null;
  resumeDrawerOpen: boolean;
  hoveredIsland: IslandId | null;
  activeGrowthStage: string | null;

  flyToIsland: (island: IslandId) => void;
  setGrowthStage: (stageId: string | null) => void;
  openBlogPost: (slug: string | null) => void;
  setResumeDrawerOpen: (open: boolean) => void;
  setHoveredIsland: (island: IslandId | null) => void;
  jumpFromPostToNode: (
    projectSlug: "ml-tutor" | "veteran-platform",
    nodeId: string,
    scenarioId?: string
  ) => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  activeIsland: "world",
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
      activePostSlug: island === "library" ? null : null,
      resumeDrawerOpen: false,
    });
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
      activePostSlug: open ? null : null,
    }),

  setHoveredIsland: (island) => set({ hoveredIsland: island }),

  jumpFromPostToNode: (projectSlug, nodeId, scenarioId) => {
    const spec = architectureRegistry[projectSlug];
    useArchStore.getState().resetOverview();
    if (spec) {
      useArchStore.getState().applyDeepLink(spec, nodeId, scenarioId ?? null);
    }
    set({
      activeIsland: projectSlug,
      activePostSlug: null,
      resumeDrawerOpen: false,
    });
  },
}));
