import { beforeEach, describe, expect, it } from "vitest";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

describe("useArchStore Progressive Disclosure & Scenario State Machine", () => {
  beforeEach(() => {
    useArchStore.getState().resetOverview();
    useArchStore.getState().setViewMode("3d");
  });

  it("starts in clean L0 overview state with no expanded submodules", () => {
    const s = useArchStore.getState();
    expect(s.viewMode).toBe("3d");
    expect(s.expandedMacroId).toBeNull();
    expect(s.selectedSubId).toBeNull();
    expect(s.activeScenarioId).toBeNull();
  });

  it("expands macro module on focus and pauses active scenario playback when inspecting a submodule", () => {
    useArchStore.getState().startScenario("online-qa");
    expect(useArchStore.getState().isPlaying).toBe(true);

    useArchStore.getState().selectSubModule("rag-engine", "hybrid-rrf");
    const s = useArchStore.getState();
    expect(s.expandedMacroId).toBe("rag-engine");
    expect(s.selectedSubId).toBe("hybrid-rrf");
    expect(s.isPlaying).toBe(false);
  });

  it("advances scenario steps safely and stops playing at the final step", () => {
    useArchStore.getState().startScenario("honest-refusal");
    const total =
      mlTutorArchSpec.scenarios.find((x) => x.id === "honest-refusal")!.steps
        .length;

    for (let i = 0; i < total; i++) {
      useArchStore.getState().nextStep(mlTutorArchSpec);
    }
    const s = useArchStore.getState();
    expect(s.currentStepIndex).toBe(total - 1);
    expect(s.isPlaying).toBe(false);

    useArchStore.getState().prevStep();
    expect(useArchStore.getState().currentStepIndex).toBe(total - 2);
  });

  it("resolves deep-links from blog articles to either macro modules or nested submodules", () => {
    useArchStore
      .getState()
      .applyDeepLink(mlTutorArchSpec, "deterministic-kg", "offline-build");
    const s = useArchStore.getState();
    expect(s.expandedMacroId).toBe("kb-pipeline");
    expect(s.selectedSubId).toBe("deterministic-kg");
    expect(s.activeScenarioId).toBe("offline-build");
  });
});
