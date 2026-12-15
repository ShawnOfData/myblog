import { beforeEach, describe, expect, it } from "vitest";
import { portfolioProjects } from "@/data/architectures";
import { useWorldStore } from "@/engine/archipelago/useWorldStore";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";

describe("useWorldStore unified Portfolio zone & cross-island navigation", () => {
  beforeEach(() => {
    useWorldStore.getState().flyToIsland("world");
    useWorldStore.getState().selectProject("ml-tutor", false);
  });

  it("contains both projects in portfolioProjects with unique slugs and valid colors", () => {
    const slugs = portfolioProjects.map((p) => p.slug);
    expect(slugs).toEqual(["ml-tutor", "veteran-platform"]);
    for (const p of portfolioProjects) {
      expect(p.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.spec.slug).toBe(p.slug);
    }
  });

  it("switches active project inside the unified portfolio zone and resets 3D drill-down state", () => {
    useWorldStore.getState().selectProject("ml-tutor", true);
    useArchStore.getState().selectSubModule("rag-engine", "hybrid-rrf");
    expect(useArchStore.getState().expandedMacroId).toBe("rag-engine");

    useWorldStore.getState().selectProject("veteran-platform", true);
    expect(useWorldStore.getState().activeIsland).toBe("portfolio");
    expect(useWorldStore.getState().activeProjectSlug).toBe("veteran-platform");
    expect(useArchStore.getState().expandedMacroId).toBeNull();
    expect(useArchStore.getState().selectedSubId).toBeNull();
  });

  it("deep-links from an engineering post straight to the target project inside portfolio", () => {
    useWorldStore.getState().openBlogPost("hybrid-rrf-and-graph-retrieval");
    expect(useWorldStore.getState().activeIsland).toBe("library");

    useWorldStore
      .getState()
      .jumpFromPostToNode("ml-tutor", "hybrid-rrf", "online-qa");
    expect(useWorldStore.getState().activeIsland).toBe("portfolio");
    expect(useWorldStore.getState().activeProjectSlug).toBe("ml-tutor");
    expect(useWorldStore.getState().activePostSlug).toBeNull();
    expect(useArchStore.getState().expandedMacroId).toBe("rag-engine");
    expect(useArchStore.getState().selectedSubId).toBe("hybrid-rrf");
  });
});
