import { create } from "zustand";
import type { ArchitectureSpec } from "@/schemas/architecture.schema";

export type ArchViewMode = "3d" | "2d";

export interface ArchViewerState {
  viewMode: ArchViewMode;
  expandedMacroId: string | null;
  selectedSubId: string | null;
  hoveredId: string | null;
  activeScenarioId: string | null;
  currentStepIndex: number;
  isPlaying: boolean;

  setViewMode: (mode: ArchViewMode) => void;
  focusMacro: (macroId: string | null) => void;
  selectSubModule: (macroId: string, subId: string | null) => void;
  setHovered: (id: string | null) => void;
  startScenario: (scenarioId: string | null) => void;
  nextStep: (spec: ArchitectureSpec) => void;
  prevStep: () => void;
  setPlaying: (playing: boolean) => void;
  resetOverview: () => void;
  applyDeepLink: (
    spec: ArchitectureSpec,
    nodeQuery?: string | null,
    scenarioQuery?: string | null
  ) => void;
}

export const useArchStore = create<ArchViewerState>((set, get) => ({
  viewMode: "3d",
  expandedMacroId: null,
  selectedSubId: null,
  hoveredId: null,
  activeScenarioId: null,
  currentStepIndex: 0,
  isPlaying: false,

  setViewMode: (mode) => set({ viewMode: mode }),

  focusMacro: (macroId) =>
    set((state) => {
      if (macroId === null) {
        return {
          expandedMacroId: null,
          selectedSubId: null,
        };
      }
      const isSame = state.expandedMacroId === macroId;
      return {
        expandedMacroId: macroId,
        selectedSubId: isSame ? state.selectedSubId : null,
        isPlaying: false,
      };
    }),

  selectSubModule: (macroId, subId) =>
    set({
      expandedMacroId: macroId,
      selectedSubId: subId,
      isPlaying: false,
    }),

  setHovered: (id) => set({ hoveredId: id }),

  startScenario: (scenarioId) =>
    set({
      activeScenarioId: scenarioId,
      currentStepIndex: 0,
      isPlaying: scenarioId !== null,
      expandedMacroId: null,
      selectedSubId: null,
    }),

  nextStep: (spec) => {
    const { activeScenarioId, currentStepIndex } = get();
    if (!activeScenarioId) return;
    const scenario = spec.scenarios.find((s) => s.id === activeScenarioId);
    if (!scenario) return;
    if (currentStepIndex + 1 < scenario.steps.length) {
      set({ currentStepIndex: currentStepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () =>
    set((state) => ({
      currentStepIndex: Math.max(0, state.currentStepIndex - 1),
      isPlaying: false,
    })),

  setPlaying: (playing) => set({ isPlaying: playing }),

  resetOverview: () =>
    set({
      expandedMacroId: null,
      selectedSubId: null,
      activeScenarioId: null,
      currentStepIndex: 0,
      isPlaying: false,
    }),

  applyDeepLink: (spec, nodeQuery, scenarioQuery) => {
    if (scenarioQuery && spec.scenarios.some((s) => s.id === scenarioQuery)) {
      set({
        activeScenarioId: scenarioQuery,
        currentStepIndex: 0,
        isPlaying: false,
      });
    }
    if (nodeQuery) {
      const directMacro = spec.macroModules.find((m) => m.id === nodeQuery);
      if (directMacro) {
        set({ expandedMacroId: directMacro.id, selectedSubId: null });
        return;
      }
      for (const m of spec.macroModules) {
        const sub = m.subModules.find((s) => s.id === nodeQuery);
        if (sub) {
          set({ expandedMacroId: m.id, selectedSubId: sub.id });
          return;
        }
      }
    }
  },
}));
