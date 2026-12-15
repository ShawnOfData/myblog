import { beforeEach, describe, expect, it } from "vitest";
import {
  ISLAND_CENTERS,
  SCENIC_VIEW_META,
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
      scenicView: "overview",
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

  it("computes deterministic camera targets for main island zones and scenic viewpoints", () => {
    const hub = computeCameraTarget({
      activeIsland: "hub",
      activeProjectSlug: "ml-tutor",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 1440,
      height: 900,
    });
    expect(hub.target).toEqual(ISLAND_CENTERS.hub);

    const harbor = computeCameraTarget({
      activeIsland: "world",
      activeProjectSlug: "ml-tutor",
      expandedMacroId: null,
      cameraMode: "focus",
      scenicView: "harbor",
      width: 1440,
      height: 900,
    });
    expect(harbor.target).toEqual(SCENIC_VIEW_META.harbor.target);
    expect(harbor.zoom).toBeGreaterThan(30);

    const portfolioDesktop = computeCameraTarget({
      activeIsland: "portfolio",
      activeProjectSlug: "veteran-platform",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 1440,
      height: 900,
    });
    expect(portfolioDesktop.target[0]).toBeGreaterThan(ISLAND_CENTERS.portfolio[0]);

    const portfolioMobile = computeCameraTarget({
      activeIsland: "portfolio",
      activeProjectSlug: "veteran-platform",
      expandedMacroId: null,
      cameraMode: "focus",
      width: 390,
      height: 844,
    });
    expect(portfolioMobile.target).toEqual(ISLAND_CENTERS.portfolio);
  });

  it("handles ESC in strict layered order from content/drilldown back to overview", () => {
    // Layer 5: intro -> skipIntro -> overview
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().cameraMode).toBe("overview");

    // Scenic view -> return to overview
    useWorldStore.getState().setScenicView("harbor");
    expect(useWorldStore.getState().scenicView).toBe("harbor");
    useWorldStore.getState().handleEscape();
    expect(useWorldStore.getState().scenicView).toBe("overview");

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
