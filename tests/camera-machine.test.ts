import { beforeEach, describe, expect, it } from "vitest";
import {
  ISLAND_CENTERS,
  canTransitionCamera,
  computeCameraTarget,
} from "@/engine/archipelago/cameraMachine";
import { useWorldStore } from "@/engine/archipelago/useWorldStore";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";

describe("cameraMachine & layered ESC state machine", () => {
  beforeEach(() => {
    useArchStore.getState().resetOverview();
    useWorldStore.setState({
      activeIsland: "world",
      activeProjectSlug: "ml-tutor",
      activePostSlug: null,
      resumeDrawerOpen: false,
      cameraMode: "intro",
      sceneFallback2D: false,
      sceneError: null,
    });
  });

  it("validates legal and illegal camera state transitions", () => {
    expect(canTransitionCamera("intro", "overview")).toBe(true);
    expect(canTransitionCamera("overview", "focus")).toBe(true);
    expect(canTransitionCamera("focus", "content")).toBe(true);
    expect(canTransitionCamera("content", "return")).toBe(true);
    expect(canTransitionCamera("return", "overview")).toBe(true);
    expect(canTransitionCamera("error", "content")).toBe(false);
  });

  it("computes deterministic camera targets for all 4 islands and desktop sidebar offset", () => {
    const hub = computeCameraTarget({
      activeIsland: "hub",
      activeProjectSlug: "ml-tutor",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 1440,
      height: 900,
    });
    expect(hub.target).toEqual([0, 0.3, 0]);

    const growth = computeCameraTarget({
      activeIsland: "growth",
      activeProjectSlug: "ml-tutor",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 1440,
      height: 900,
    });
    expect(growth.target[0]).toBeCloseTo(ISLAND_CENTERS.growth[0] + 1.3);
    expect(growth.target[2]).toBeCloseTo(ISLAND_CENTERS.growth[2] + 1.3);

    const portfolioDesktop = computeCameraTarget({
      activeIsland: "portfolio",
      activeProjectSlug: "veteran-platform",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 1440,
      height: 900,
    });
    expect(portfolioDesktop.target[0]).toBeCloseTo(ISLAND_CENTERS.portfolio[0] + 2.25);
    expect(portfolioDesktop.target[2]).toBeCloseTo(ISLAND_CENTERS.portfolio[2] - 2.25);

    const portfolioMobile = computeCameraTarget({
      activeIsland: "portfolio",
      activeProjectSlug: "veteran-platform",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 390,
      height: 844,
    });
    expect(portfolioMobile.target[0]).toBe(ISLAND_CENTERS.portfolio[0]);
  });

  it("handles ESC in strict layered order from content/drilldown back to overview", () => {
    // Layer 5: intro -> skipIntro -> overview
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().cameraMode).toBe("overview");

    // Enter portfolio -> expand module -> open resume drawer
    useWorldStore.getState().selectProject("ml-tutor", true);
    useArchStore.getState().focusMacro("rag-engine");
    useWorldStore.getState().setResumeDrawerOpen(true);
    expect(useWorldStore.getState().cameraMode).toBe("content");

    // Layer 1: close resume drawer first
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().resumeDrawerOpen).toBe(false);
    expect(useArchStore.getState().expandedMacroId).toBe("rag-engine");

    // Layer 3: collapse expanded 3D macro module
    useWorldStore.getState().handleEscape();
    expect(useArchStore.getState().expandedMacroId).toBeNull();
    expect(useWorldStore.getState().activeIsland).toBe("portfolio");

    // Layer 4: return to world overview
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().activeIsland).toBe("world");
    expect(useWorldStore.getState().cameraMode).toBe("return");

    // Layer 2: blog post drawer closes back to library island
    useWorldStore.getState().openBlogPost("textbook-rag-pipeline");
    expect(useWorldStore.getState().activePostSlug).toBe("textbook-rag-pipeline");
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().activePostSlug).toBeNull();
    expect(useWorldStore.getState().activeIsland).toBe("library");
  });
});
