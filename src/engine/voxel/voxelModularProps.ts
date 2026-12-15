import * as THREE from "three";
import { buildVoxelGeometryFromGrid } from "@/engine/voxel/voxelMesher";
import { VoxelId } from "@/engine/voxel/voxelTypes";

export interface ModularPropGeometries {
  pine: THREE.BufferGeometry;
  oak: THREE.BufferGeometry;
  shrub: THREE.BufferGeometry;
  rock: THREE.BufferGeometry;
  boatOpaque: THREE.BufferGeometry;
  boatLight?: THREE.BufferGeometry;
}

function createMicroGrid(
  w: number,
  h: number,
  d: number,
  fill: (set: (x: number, y: number, z: number, id: VoxelId) => void) => void
): THREE.BufferGeometry {
  const grid = new Uint8Array(w * h * d);
  const set = (x: number, y: number, z: number, id: VoxelId) => {
    if (x < 0 || x >= w || y < 0 || y >= h || z < 0 || z >= d) return;
    grid[x + z * w + y * w * d] = id;
  };
  fill(set);

  const built = buildVoxelGeometryFromGrid(
    grid,
    { w, h, d },
    { x0: 0, x1: w, y0: 0, y1: h, z0: 0, z1: d },
    [-w * 0.5 * 0.36, 0, -d * 0.5 * 0.36],
    0.36
  );

  return built.opaque ?? new THREE.BoxGeometry(0.36, 0.36, 0.36);
}

export function createModularVoxelProps(): ModularPropGeometries {
  // 1. Layered Voxel Pine (5x11x5 micro-grid)
  const pine = createMicroGrid(5, 11, 5, (set) => {
    for (let y = 0; y <= 7; y++) set(2, y, 2, VoxelId.SPRUCE_LOG);
    // Lower skirt (y=2..4)
    for (let z = 0; z <= 4; z++) {
      for (let x = 0; x <= 4; x++) {
        const manhattan = Math.abs(x - 2) + Math.abs(z - 2);
        if (manhattan <= 2) set(x, 2, z, VoxelId.GRASS_DARK);
        if (manhattan <= 2 && !(x === 0 && z === 0)) set(x, 3, z, VoxelId.LEAF_PLANTER);
      }
    }
    // Mid tier (y=4..6)
    for (let z = 1; z <= 3; z++) {
      for (let x = 1; x <= 3; x++) {
        set(x, 4, z, VoxelId.GRASS_DARK);
        if (Math.abs(x - 2) + Math.abs(z - 2) <= 2) {
          set(x, 5, z, VoxelId.LEAF_PLANTER);
        }
      }
    }
    set(2, 6, 2, VoxelId.GRASS_DARK);
    set(1, 6, 2, VoxelId.MOSS);
    set(3, 6, 2, VoxelId.MOSS);
    set(2, 6, 1, VoxelId.MOSS);
    set(2, 6, 3, VoxelId.MOSS);
    // Top crown (y=7..9)
    set(2, 7, 2, VoxelId.LEAF_PLANTER);
    set(2, 8, 2, VoxelId.MOSS);
    set(2, 9, 2, VoxelId.MOSS);
  });

  // 2. Natural Rounded Broadleaf Oak (5x8x5 micro-grid)
  const oak = createMicroGrid(5, 8, 5, (set) => {
    for (let y = 0; y <= 4; y++) set(2, y, 2, VoxelId.SPRUCE_LOG);
    set(1, 3, 2, VoxelId.SPRUCE_LOG);
    // Lush irregular canopy (y=3..6)
    for (let y = 3; y <= 6; y++) {
      const r = y === 3 || y === 6 ? 1.5 : 2.25;
      for (let z = 0; z <= 4; z++) {
        for (let x = 0; x <= 4; x++) {
          const d = Math.hypot(x - 2, z - 2);
          if (d <= r) {
            if (x === 0 && z === 0 && y === 5) continue;
            if (x === 4 && z === 4 && y === 3) continue;
            set(
              x,
              y,
              z,
              y >= 5 ? VoxelId.GRASS : (x + z) % 2 === 0 ? VoxelId.GRASS_DARK : VoxelId.MOSS
            );
          }
        }
      }
    }
    set(2, 7, 2, VoxelId.GRASS);
    set(2, 7, 1, VoxelId.MOSS);
  });

  // 3. Low Moss & Berry Shrub (3x3x3 micro-grid)
  const shrub = createMicroGrid(3, 3, 3, (set) => {
    for (let z = 0; z <= 2; z++) {
      for (let x = 0; x <= 2; x++) {
        if (Math.abs(x - 1) + Math.abs(z - 1) <= 2) {
          set(x, 0, z, (x + z) % 2 === 0 ? VoxelId.GRASS_DARK : VoxelId.MOSS);
        }
      }
    }
    set(1, 1, 1, VoxelId.GRASS);
    set(0, 1, 1, VoxelId.LEAF_PLANTER);
    set(1, 1, 2, VoxelId.MOSS);
  });

  // 4. Layered Coastal & Mossy Rock Cluster (4x3x4 micro-grid)
  const rock = createMicroGrid(4, 3, 4, (set) => {
    for (let z = 0; z <= 3; z++) {
      for (let x = 0; x <= 3; x++) {
        if (Math.hypot(x - 1.5, z - 1.5) <= 1.9) {
          set(x, 0, z, (x + z) % 2 === 0 ? VoxelId.STONE : VoxelId.SLATE);
        }
      }
    }
    set(1, 1, 1, VoxelId.ANDESITE);
    set(2, 1, 1, VoxelId.STONE);
    set(1, 1, 2, VoxelId.STONE);
    set(2, 1, 2, VoxelId.MOSS);
    set(1, 2, 1, VoxelId.ANDESITE);
  });

  // 5. Moored Wooden Voxel Sailboat (5x7x9 micro-grid)
  const boatGrid = new Uint8Array(5 * 7 * 9);
  const setBoat = (x: number, y: number, z: number, id: VoxelId) => {
    if (x < 0 || x >= 5 || y < 0 || y >= 7 || z < 0 || z >= 9) return;
    boatGrid[x + z * 5 + y * 5 * 9] = id;
  };
  // Hull bottom & ribs
  for (let z = 1; z <= 7; z++) {
    setBoat(2, 0, z, VoxelId.SPRUCE_LOG);
    if (z >= 2 && z <= 6) {
      setBoat(1, 0, z, VoxelId.SPRUCE_PLANK);
      setBoat(3, 0, z, VoxelId.SPRUCE_PLANK);
      setBoat(1, 1, z, VoxelId.OAK_PLANK);
      setBoat(3, 1, z, VoxelId.OAK_PLANK);
    }
  }
  setBoat(2, 1, 1, VoxelId.SPRUCE_LOG);
  setBoat(2, 1, 7, VoxelId.SPRUCE_LOG);
  setBoat(2, 0, 0, VoxelId.OAK_PLANK);
  setBoat(2, 0, 8, VoxelId.OAK_PLANK);
  // Deck & Mast
  for (let z = 2; z <= 6; z++) setBoat(2, 0, z, VoxelId.OAK_PLANK);
  for (let y = 1; y <= 6; y++) setBoat(2, y, 4, VoxelId.SPRUCE_LOG);
  // Crisp white/cream sail
  for (let y = 3; y <= 5; y++) {
    for (let x = 1; x <= 3; x++) {
      setBoat(x, y, 3, VoxelId.BIRCH_PLASTER);
    }
  }
  // Stern lantern
  setBoat(2, 2, 7, VoxelId.WARM_LIGHT);

  const boatBuilt = buildVoxelGeometryFromGrid(
    boatGrid,
    { w: 5, h: 7, d: 9 },
    { x0: 0, x1: 5, y0: 0, y1: 7, z0: 0, z1: 9 },
    [-2.5 * 0.34, 0, -4.5 * 0.34],
    0.34
  );

  return {
    pine,
    oak,
    shrub,
    rock,
    boatOpaque: boatBuilt.opaque ?? new THREE.BoxGeometry(1, 1, 1),
    boatLight: boatBuilt.emissive,
  };
}
