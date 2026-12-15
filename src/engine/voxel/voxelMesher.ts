import * as THREE from "three";
import {
  CHUNK_SIZE,
  GRID_D,
  GRID_H,
  GRID_W,
  VOXEL_PALETTE,
  VOXEL_SIZE,
  VoxelId,
  isEmissiveVoxel,
  isGlassVoxel,
  isOpaqueVoxel,
  isWaterVoxel,
} from "@/engine/voxel/voxelTypes";

export type VoxelMaterialBucket = "opaque" | "water" | "glass" | "emissive";

export interface ChunkMeshSet {
  key: string;
  opaque?: THREE.BufferGeometry;
  water?: THREE.BufferGeometry;
  glass?: THREE.BufferGeometry;
  emissive?: THREE.BufferGeometry;
}

export interface VoxelMeshBuildResult {
  chunks: ChunkMeshSet[];
  stats: {
    chunkCount: number;
    drawCalls: number;
    totalVertices: number;
    totalTriangles: number;
  };
}

interface FaceDef {
  dir: [number, number, number];
  normal: [number, number, number];
  /** 4 corner offsets in [0..1] unit cube, ordered CCW from outside */
  corners: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  /** Two tangent axes on the face plane for AO neighbor sampling */
  uAxis: [number, number, number];
  vAxis: [number, number, number];
  /** Directional face shade multiplier for crisp voxel readability */
  shade: number;
}

const FACES: FaceDef[] = [
  // +Y top
  {
    dir: [0, 1, 0],
    normal: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    uAxis: [1, 0, 0],
    vAxis: [0, 0, 1],
    shade: 1.0,
  },
  // -Y bottom
  {
    dir: [0, -1, 0],
    normal: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    uAxis: [1, 0, 0],
    vAxis: [0, 0, 1],
    shade: 0.65,
  },
  // +X east
  {
    dir: [1, 0, 0],
    normal: [1, 0, 0],
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    uAxis: [0, 1, 0],
    vAxis: [0, 0, 1],
    shade: 0.88,
  },
  // -X west
  {
    dir: [-1, 0, 0],
    normal: [-1, 0, 0],
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    uAxis: [0, 1, 0],
    vAxis: [0, 0, 1],
    shade: 0.78,
  },
  // +Z south
  {
    dir: [0, 0, 1],
    normal: [0, 0, 1],
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    uAxis: [1, 0, 0],
    vAxis: [0, 1, 0],
    shade: 0.92,
  },
  // -Z north
  {
    dir: [0, 0, -1],
    normal: [0, 0, -1],
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
    uAxis: [1, 0, 0],
    vAxis: [0, 1, 0],
    shade: 0.75,
  },
];

const AO_CURVE = [0.56, 0.73, 0.87, 1.0];

class GeometryBucketBuilder {
  positions: number[] = [];
  normals: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  vertexCount = 0;

  pushQuad(
    wx: number,
    wy: number,
    wz: number,
    size: number,
    face: FaceDef,
    baseColor: THREE.Color,
    aoValues: [number, number, number, number],
    jitter: number,
    topInset = 0
  ) {
    const baseIdx = this.vertexCount;
    for (let i = 0; i < 4; i++) {
      const c = face.corners[i];
      const yOffset = c[1] === 1 ? 1 - topInset : c[1];
      this.positions.push(
        wx + c[0] * size,
        wy + yOffset * size,
        wz + c[2] * size
      );
      this.normals.push(face.normal[0], face.normal[1], face.normal[2]);

      const mult = face.shade * aoValues[i] * (1 + jitter);
      this.colors.push(
        Math.min(1, Math.max(0, baseColor.r * mult)),
        Math.min(1, Math.max(0, baseColor.g * mult)),
        Math.min(1, Math.max(0, baseColor.b * mult))
      );
    }

    // Flip quad diagonal when AO differs across diagonals to avoid interpolation artifacts
    if (aoValues[0] + aoValues[2] > aoValues[1] + aoValues[3]) {
      this.indices.push(
        baseIdx,
        baseIdx + 1,
        baseIdx + 2,
        baseIdx,
        baseIdx + 2,
        baseIdx + 3
      );
    } else {
      this.indices.push(
        baseIdx + 1,
        baseIdx + 2,
        baseIdx + 3,
        baseIdx + 1,
        baseIdx + 3,
        baseIdx
      );
    }

    this.vertexCount += 4;
  }

  toBufferGeometry(): THREE.BufferGeometry | undefined {
    if (this.vertexCount === 0) return undefined;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.positions, 3)
    );
    geom.setAttribute(
      "normal",
      new THREE.Float32BufferAttribute(this.normals, 3)
    );
    geom.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(this.colors, 3)
    );
    geom.setIndex(this.indices);
    geom.computeBoundingSphere();
    return geom;
  }
}

const COLOR_CACHE = new Map<number, THREE.Color>();
function getVoxelColor(id: number): THREE.Color {
  let c = COLOR_CACHE.get(id);
  if (!c) {
    const hex = VOXEL_PALETTE[id as VoxelId] ?? "#FFFFFF";
    c = new THREE.Color(hex);
    COLOR_CACHE.set(id, c);
  }
  return c;
}

function hashJitter(x: number, y: number, z: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return ((n - Math.floor(n)) - 0.5) * 0.055;
}

export function buildVoxelGeometryFromGrid(
  grid: Uint8Array,
  dims: { w: number; h: number; d: number },
  bounds: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number },
  originOffset: [number, number, number],
  voxelSize: number
): Partial<Record<VoxelMaterialBucket, THREE.BufferGeometry>> {
  const { w, h, d } = dims;
  const getAt = (x: number, y: number, z: number): number => {
    if (x < 0 || x >= w || y < 0 || y >= h || z < 0 || z >= d) return VoxelId.AIR;
    return grid[x + z * w + y * w * d];
  };

  const buckets: Record<VoxelMaterialBucket, GeometryBucketBuilder> = {
    opaque: new GeometryBucketBuilder(),
    water: new GeometryBucketBuilder(),
    glass: new GeometryBucketBuilder(),
    emissive: new GeometryBucketBuilder(),
  };

  for (let y = bounds.y0; y < bounds.y1; y++) {
    for (let z = bounds.z0; z < bounds.z1; z++) {
      for (let x = bounds.x0; x < bounds.x1; x++) {
        const id = getAt(x, y, z);
        if (id === VoxelId.AIR) continue;

        const isWater = isWaterVoxel(id);
        const isGlass = isGlassVoxel(id);
        const isEmissive = isEmissiveVoxel(id);
        const bucketKey: VoxelMaterialBucket = isWater
          ? "water"
          : isGlass
            ? "glass"
            : isEmissive
              ? "emissive"
              : "opaque";

        const baseColor = getVoxelColor(id);
        const jitter = isEmissive || isGlass ? 0 : hashJitter(x, y, z);
        const wx = originOffset[0] + x * voxelSize;
        const wy = originOffset[1] + y * voxelSize;
        const wz = originOffset[2] + z * voxelSize;
        const topInset = isWater && !isWaterVoxel(getAt(x, y + 1, z)) ? 0.14 : 0;

        for (const face of FACES) {
          const nx = x + face.dir[0];
          const ny = y + face.dir[1];
          const nz = z + face.dir[2];
          const nb = getAt(nx, ny, nz);

          // Hidden-face culling rules by material type
          if (bucketKey === "opaque") {
            if (isOpaqueVoxel(nb)) continue;
          } else if (bucketKey === "water") {
            if (isWaterVoxel(nb) || isOpaqueVoxel(nb)) continue;
          } else if (bucketKey === "glass") {
            if (isGlassVoxel(nb) || isOpaqueVoxel(nb)) continue;
          } else if (bucketKey === "emissive") {
            if (isEmissiveVoxel(nb) || isOpaqueVoxel(nb)) continue;
          }

          // Compute 4-corner Voxel AO for opaque blocks
          const ao: [number, number, number, number] = [1, 1, 1, 1];
          if (bucketKey === "opaque") {
            for (let cIdx = 0; cIdx < 4; cIdx++) {
              const corner = face.corners[cIdx];
              const su =
                (corner[0] * face.uAxis[0] +
                  corner[1] * face.uAxis[1] +
                  corner[2] * face.uAxis[2]) > 0
                  ? 1
                  : -1;
              const sv =
                (corner[0] * face.vAxis[0] +
                  corner[1] * face.vAxis[1] +
                  corner[2] * face.vAxis[2]) > 0
                  ? 1
                  : -1;

              const s1 = isOpaqueVoxel(
                getAt(
                  nx + face.uAxis[0] * su,
                  ny + face.uAxis[1] * su,
                  nz + face.uAxis[2] * su
                )
              )
                ? 1
                : 0;
              const s2 = isOpaqueVoxel(
                getAt(
                  nx + face.vAxis[0] * sv,
                  ny + face.vAxis[1] * sv,
                  nz + face.vAxis[2] * sv
                )
              )
                ? 1
                : 0;
              const cr = isOpaqueVoxel(
                getAt(
                  nx + face.uAxis[0] * su + face.vAxis[0] * sv,
                  ny + face.uAxis[1] * su + face.vAxis[1] * sv,
                  nz + face.uAxis[2] * su + face.vAxis[2] * sv
                )
              )
                ? 1
                : 0;

              const occ = s1 && s2 ? 0 : 3 - (s1 + s2 + cr);
              ao[cIdx] = AO_CURVE[occ];
            }
          }

          buckets[bucketKey].pushQuad(
            wx,
            wy,
            wz,
            voxelSize,
            face,
            baseColor,
            ao,
            jitter,
            isWater ? topInset : 0
          );
        }
      }
    }
  }

  return {
    opaque: buckets.opaque.toBufferGeometry(),
    water: buckets.water.toBufferGeometry(),
    glass: buckets.glass.toBufferGeometry(),
    emissive: buckets.emissive.toBufferGeometry(),
  };
}

export function buildChunkedVoxelMeshes(
  grid: Uint8Array,
  dims: { w: number; h: number; d: number } = { w: GRID_W, h: GRID_H, d: GRID_D },
  voxelSize = VOXEL_SIZE
): VoxelMeshBuildResult {
  const chunks: ChunkMeshSet[] = [];
  const originOffset: [number, number, number] = [
    (-dims.w / 2) * voxelSize,
    0,
    (-dims.d / 2) * voxelSize,
  ];

  let drawCalls = 0;
  let totalVertices = 0;
  let totalTriangles = 0;

  for (let cz = 0; cz < dims.d; cz += CHUNK_SIZE) {
    for (let cx = 0; cx < dims.w; cx += CHUNK_SIZE) {
      const built = buildVoxelGeometryFromGrid(
        grid,
        dims,
        {
          x0: cx,
          x1: Math.min(dims.w, cx + CHUNK_SIZE),
          y0: 0,
          y1: dims.h,
          z0: cz,
          z1: Math.min(dims.d, cz + CHUNK_SIZE),
        },
        originOffset,
        voxelSize
      );

      const hasAny =
        built.opaque || built.water || built.glass || built.emissive;
      if (!hasAny) continue;

      const chunk: ChunkMeshSet = {
        key: `chunk-${cx}-${cz}`,
        ...built,
      };
      chunks.push(chunk);

      for (const g of [built.opaque, built.water, built.glass, built.emissive]) {
        if (!g) continue;
        drawCalls += 1;
        const posAttr = g.getAttribute("position");
        totalVertices += posAttr ? posAttr.count : 0;
        const idx = g.getIndex();
        totalTriangles += idx ? idx.count / 3 : 0;
      }
    }
  }

  return {
    chunks,
    stats: {
      chunkCount: chunks.length,
      drawCalls,
      totalVertices,
      totalTriangles,
    },
  };
}
