export const GRID_W = 132;
export const GRID_H = 36;
export const GRID_D = 112;
export const VOXEL_SIZE = 0.5;
export const SEA_LEVEL = 3;
export const CHUNK_SIZE = 20;

export const enum VoxelId {
  AIR = 0,
  GRASS = 1,
  GRASS_DARK = 2,
  MOSS = 3,
  DIRT = 4,
  SAND = 5,
  WET_SAND = 6,
  SANDSTONE = 7,
  STONE = 8,
  COBBLESTONE = 9,
  ANDESITE = 10,
  SLATE = 11,
  PEAK_STONE = 12,
  WATER_SHALLOW = 13,
  WATER_DEEP = 14,
  WATER_FOAM = 15,
  STONE_BRICK = 16,
  OAK_PLANK = 17,
  SPRUCE_LOG = 18,
  SPRUCE_PLANK = 19,
  BIRCH_PLASTER = 20,
  TERRACE_TILE = 21,
  GLASS = 22,
  WARM_LIGHT = 23,
  ROOF_SLATE = 24,
  FENCE_WOOD = 25,
  LEAF_PLANTER = 26,
}

export const VOXEL_PALETTE: Record<VoxelId, string> = {
  [VoxelId.AIR]: "#000000",
  [VoxelId.GRASS]: "#588148",
  [VoxelId.GRASS_DARK]: "#3D6238",
  [VoxelId.MOSS]: "#738B63",
  [VoxelId.DIRT]: "#825E41",
  [VoxelId.SAND]: "#E2CFA4",
  [VoxelId.WET_SAND]: "#CBB382",
  [VoxelId.SANDSTONE]: "#D4BC8B",
  [VoxelId.STONE]: "#858A86",
  [VoxelId.COBBLESTONE]: "#727874",
  [VoxelId.ANDESITE]: "#979B96",
  [VoxelId.SLATE]: "#5A6266",
  [VoxelId.PEAK_STONE]: "#B8BCB8",
  [VoxelId.WATER_SHALLOW]: "#42A5AA",
  [VoxelId.WATER_DEEP]: "#216A7D",
  [VoxelId.WATER_FOAM]: "#D8F1F2",
  [VoxelId.STONE_BRICK]: "#9E9B91",
  [VoxelId.OAK_PLANK]: "#A87B4F",
  [VoxelId.SPRUCE_LOG]: "#583E28",
  [VoxelId.SPRUCE_PLANK]: "#6E4E33",
  [VoxelId.BIRCH_PLASTER]: "#EAE4D6",
  [VoxelId.TERRACE_TILE]: "#C5B9A1",
  [VoxelId.GLASS]: "#A9D8E2",
  [VoxelId.WARM_LIGHT]: "#FFE09E",
  [VoxelId.ROOF_SLATE]: "#343D40",
  [VoxelId.FENCE_WOOD]: "#89613D",
  [VoxelId.LEAF_PLANTER]: "#335B3A",
};

export function isWaterVoxel(id: number): boolean {
  return (
    id === VoxelId.WATER_SHALLOW ||
    id === VoxelId.WATER_DEEP ||
    id === VoxelId.WATER_FOAM
  );
}

export function isGlassVoxel(id: number): boolean {
  return id === VoxelId.GLASS;
}

export function isEmissiveVoxel(id: number): boolean {
  return id === VoxelId.WARM_LIGHT;
}

export function isOpaqueVoxel(id: number): boolean {
  return (
    id !== VoxelId.AIR &&
    !isWaterVoxel(id) &&
    !isGlassVoxel(id) &&
    !isEmissiveVoxel(id)
  );
}

export function voxelIndex(x: number, y: number, z: number): number {
  return x + z * GRID_W + y * GRID_W * GRID_D;
}

export function voxelToWorld(
  vx: number,
  vy: number,
  vz: number,
  voxelSize = VOXEL_SIZE
): [number, number, number] {
  return [
    (vx - GRID_W / 2 + 0.5) * voxelSize,
    vy * voxelSize,
    (vz - GRID_D / 2 + 0.5) * voxelSize,
  ];
}
