import { describe, expect, it } from "vitest";
import { buildChunkedVoxelMeshes } from "@/engine/voxel/voxelMesher";
import { createModularVoxelProps } from "@/engine/voxel/voxelModularProps";
import {
  GRID_D,
  GRID_H,
  GRID_W,
  SEA_LEVEL,
  VOXEL_SIZE,
  VoxelId,
  voxelIndex,
} from "@/engine/voxel/voxelTypes";
import { generateVoxelMainIsland } from "@/engine/voxel/voxelWorldGen";

describe("VoxelMainIsland Round 2 procedural world & chunked mesher", () => {
  const world = generateVoxelMainIsland();

  it("expands the island ~1.7-2x with multi-peak mountains, beaches, water, residence, dock & reserved clearings", () => {
    expect(world.stats.landColumns).toBeGreaterThan(3000);
    expect(world.stats.widthSpanVoxels).toBeGreaterThan(75);
    expect(world.stats.maxElevation).toBeGreaterThanOrEqual(24);
    expect(world.stats.houseVoxels).toBeGreaterThan(200);
    expect(world.stats.dockVoxels).toBeGreaterThan(40);
    expect(world.reservedClearings).toHaveLength(4);

    // Corners must remain deep sea (organic non-rectangular island surrounded by ocean)
    expect(world.heights[0]).toBe(0);
    expect(world.heights[GRID_W - 1]).toBe(0);
    expect(world.heights[(GRID_D - 1) * GRID_W]).toBe(0);
    expect(world.heights[GRID_D * GRID_W - 1]).toBe(0);

    // Central lawn plateau sits at y=8
    expect(world.heights[66 + 60 * GRID_W]).toBe(8);

    let glassCount = 0;
    let warmLightCount = 0;
    let sandCount = 0;
    for (let i = 0; i < world.grid.length; i++) {
      if (world.grid[i] === VoxelId.GLASS) glassCount += 1;
      if (world.grid[i] === VoxelId.WARM_LIGHT) warmLightCount += 1;
      if (world.grid[i] === VoxelId.SAND) sandCount += 1;
    }
    expect(glassCount).toBeGreaterThan(20);
    expect(warmLightCount).toBeGreaterThanOrEqual(6);
    expect(sandCount).toBeGreaterThan(100);

    // Verify east valley waterfall cascade & splash pool
    expect(world.waterfallParticles.length).toBeGreaterThanOrEqual(6);
    expect(
      world.grid[voxelIndex(81, SEA_LEVEL, 45)] === VoxelId.WATER_FOAM ||
        world.grid[voxelIndex(81, SEA_LEVEL, 45)] === VoxelId.WATER_SHALLOW
    ).toBe(true);
  });

  it("keeps trees clear of the expanded central lawn, residence, and 4 reserved clearings", () => {
    const allTrees = [
      ...world.treeAnchors.pine,
      ...world.treeAnchors.oak,
      ...world.treeAnchors.shrub,
    ];
    expect(world.treeAnchors.pine.length).toBeGreaterThan(25);
    expect(world.treeAnchors.oak.length).toBeGreaterThan(15);

    const [rx, , rz] = world.landmarks.residenceCenter;
    for (const t of allTrees) {
      const d = Math.hypot(t.position[0] - rx, t.position[2] - rz);
      expect(d).toBeGreaterThan(5.0);

      for (const clr of world.reservedClearings) {
        const dc = Math.hypot(
          t.position[0] - clr.worldCenter[0],
          t.position[2] - clr.worldCenter[2]
        );
        expect(dc).toBeGreaterThan(clr.radiusVoxels * VOXEL_SIZE);
      }
    }
  });

  it("builds chunked hidden-face culled BufferGeometries with valid AO vertex colors and controlled draw calls", () => {
    const meshed = buildChunkedVoxelMeshes(world.grid, {
      w: GRID_W,
      h: GRID_H,
      d: GRID_D,
    });

    expect(meshed.stats.chunkCount).toBeGreaterThan(10);
    expect(meshed.stats.drawCalls).toBeLessThan(120);
    expect(meshed.stats.totalTriangles).toBeGreaterThan(8000);

    for (const chunk of meshed.chunks) {
      for (const geom of [
        chunk.opaque,
        chunk.water,
        chunk.glass,
        chunk.emissive,
      ]) {
        if (!geom) continue;
        const pos = geom.getAttribute("position");
        const col = geom.getAttribute("color");
        expect(pos.count).toBeGreaterThan(0);
        for (let i = 0; i < Math.min(300, col.array.length); i++) {
          const v = col.array[i];
          expect(Number.isFinite(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
        geom.dispose();
      }
    }

    const props = createModularVoxelProps();
    expect(props.pine.getAttribute("position").count).toBeGreaterThan(20);
    expect(props.oak.getAttribute("position").count).toBeGreaterThan(20);
    expect(props.boatOpaque.getAttribute("position").count).toBeGreaterThan(20);
    props.pine.dispose();
    props.oak.dispose();
    props.shrub.dispose();
    props.rock.dispose();
    props.boatOpaque.dispose();
    props.boatLight?.dispose();
  });
});
