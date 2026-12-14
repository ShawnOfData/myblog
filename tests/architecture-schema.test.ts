import { describe, expect, it } from "vitest";
import { validateArchitectureSpec } from "@/schemas/architecture.schema";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

describe("Two-Tier Progressive Architecture Schema & ML-Tutor Graph", () => {
  it("validates ML-Tutor architecture spec with zero topological or spatial collisions", () => {
    const result = validateArchitectureSpec(mlTutorArchSpec, 3.0, 1.2);
    expect(result.issues).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("keeps default L0 overview concise (5 core macro modules) for instant visual clarity", () => {
    expect(mlTutorArchSpec.macroModules.length).toBe(5);
    const totalSubModules = mlTutorArchSpec.macroModules.reduce(
      (acc, m) => acc + m.subModules.length,
      0
    );
    expect(totalSubModules).toBeGreaterThanOrEqual(15);
  });

  it("ensures all submodule code paths follow clean ml_tutor/* or web/* conventions", () => {
    for (const macro of mlTutorArchSpec.macroModules) {
      for (const sub of macro.subModules) {
        expect(
          sub.modulePath.startsWith("ml_tutor/") ||
            sub.modulePath.startsWith("web/")
        ).toBe(true);
      }
    }
  });

  it("detects dangling edges, macro spatial collisions, and invalid scenario references", () => {
    const broken = structuredClone(mlTutorArchSpec);
    // Force a spatial collision between macro module 0 and 1
    broken.macroModules[1].position = [...broken.macroModules[0].position];
    // Add a dangling edge
    broken.edges.push({
      id: "e-broken",
      from: "client-tier",
      to: "non-existent-macro",
      label: "broken",
      kind: "primary",
    });
    // Add invalid scenario ref
    broken.scenarios[0].steps[0].activeEdgeIds.push("missing-edge");

    const res = validateArchitectureSpec(broken, 3.0, 1.2);
    expect(res.valid).toBe(false);
    const codes = res.issues.map((i) => i.code);
    expect(codes).toContain("MACRO_COLLISION");
    expect(codes).toContain("DANGLING_EDGE");
    expect(codes).toContain("INVALID_SCENARIO_REF");
  });
});
