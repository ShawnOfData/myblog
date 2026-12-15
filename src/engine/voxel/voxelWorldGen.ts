import {
  GRID_D,
  GRID_H,
  GRID_W,
  SEA_LEVEL,
  VOXEL_SIZE,
  VoxelId,
  voxelIndex,
  voxelToWorld,
} from "@/engine/voxel/voxelTypes";

export interface PropAnchor {
  position: [number, number, number];
  scale: number;
  scaleVec?: [number, number, number];
  rotationY: number;
  tint: string;
}

export interface ReservedClearing {
  id: string;
  label: string;
  gridCenter: [number, number];
  worldCenter: [number, number, number];
  radiusVoxels: number;
}

export interface VoxelWorldData {
  grid: Uint8Array;
  heights: Int16Array;
  landmarks: {
    residenceCenter: [number, number, number];
    mountainsCenter: [number, number, number];
    harborCenter: [number, number, number];
    waterfallCenter: [number, number, number];
    beachCenter: [number, number, number];
  };
  reservedClearings: ReservedClearing[];
  treeAnchors: {
    pine: PropAnchor[];
    oak: PropAnchor[];
    shrub: PropAnchor[];
  };
  rockAnchors: PropAnchor[];
  boatAnchor: {
    position: [number, number, number];
    rotationY: number;
  };
  waterfallParticles: [number, number, number][];
  stats: {
    landColumns: number;
    maxElevation: number;
    houseVoxels: number;
    dockVoxels: number;
    widthSpanVoxels: number;
    depthSpanVoxels: number;
  };
}

function hash2D(ix: number, iz: number, seed = 42): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function valueNoise2D(x: number, z: number, seed = 42): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);

  const v00 = hash2D(ix, iz, seed);
  const v10 = hash2D(ix + 1, iz, seed);
  const v01 = hash2D(ix, iz + 1, seed);
  const v11 = hash2D(ix + 1, iz + 1, seed);

  const a = v00 + (v10 - v00) * fx;
  const b = v01 + (v11 - v01) * fx;
  return a + (b - a) * fz;
}

function fbm2D(x: number, z: number, octaves = 4, seed = 42): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function dist2D(x1: number, z1: number, x2: number, z2: number): number {
  return Math.hypot(x1 - x2, z1 - z2);
}

function smoothGaussian(
  x: number,
  z: number,
  cx: number,
  cz: number,
  rx: number,
  rz: number
): number {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  return Math.exp(-(dx * dx + dz * dz));
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): { dist: number; t: number } {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq === 0) return { dist: dist2D(px, pz, ax, az), t: 0 };
  const t = Math.max(
    0,
    Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)
  );
  return {
    dist: dist2D(px, pz, ax + abx * t, az + abz * t),
    t,
  };
}

function samplePolylinePoints(
  controls: [number, number][],
  subdivisions = 14
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < controls.length - 1; i++) {
    const p0 = controls[Math.max(0, i - 1)];
    const p1 = controls[i];
    const p2 = controls[i + 1];
    const p3 = controls[Math.min(controls.length - 1, i + 2)];

    for (let s = 0; s < subdivisions; s++) {
      const t = s / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      // Catmull-Rom spline for organic curved paths
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const z =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      pts.push([x, z]);
    }
  }
  pts.push(controls[controls.length - 1]);
  return pts;
}

function distanceToPolyline(
  px: number,
  pz: number,
  poly: [number, number][]
): { dist: number; t: number } {
  let bestDist = Infinity;
  let bestT = 0;
  const totalSegs = Math.max(1, poly.length - 1);
  for (let i = 0; i < poly.length - 1; i++) {
    const seg = distToSegment(
      px,
      pz,
      poly[i][0],
      poly[i][1],
      poly[i + 1][0],
      poly[i + 1][1]
    );
    if (seg.dist < bestDist) {
      bestDist = seg.dist;
      bestT = (i + seg.t) / totalSegs;
    }
  }
  return { dist: bestDist, t: bestT };
}

export function generateVoxelMainIsland(): VoxelWorldData {
  const grid = new Uint8Array(GRID_W * GRID_H * GRID_D);
  const heights = new Int16Array(GRID_W * GRID_D);

  const CX = 66;
  const CZ = 56;
  const HOUSE_CX = 66;
  const HOUSE_CZ = 54;

  const inBounds = (x: number, y: number, z: number) =>
    x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && z >= 0 && z < GRID_D;

  const setVoxel = (x: number, y: number, z: number, id: VoxelId) => {
    if (!inBounds(x, y, z)) return;
    grid[voxelIndex(x, y, z)] = id;
  };

  const fillBox = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    id: VoxelId
  ) => {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          setVoxel(x, y, z, id);
        }
      }
    }
  };

  // Precompute 4 winding organic paths connecting central lawn with harbor, beach, west forest & east valley
  const pathToHarbor = samplePolylinePoints([
    [68, 63],
    [73, 66],
    [72, 70],
    [76, 74],
  ]);
  const pathToBeach = samplePolylinePoints([
    [63, 63],
    [58, 66],
    [55, 72],
    [57, 77],
  ]);
  const pathToWestClearing = samplePolylinePoints([
    [57, 56],
    [49, 55],
    [43, 58],
    [37, 56],
  ]);
  const pathToEastValley = samplePolylinePoints([
    [75, 55],
    [80, 56],
    [84, 54],
    [90, 52],
  ]);
  // 2 natural forest branch trails (narrower stepping-stone paths into woods & coastal meadow)
  const branchNorthFoothill = samplePolylinePoints([
    [45, 56],
    [44, 49],
    [47, 43],
    [50, 39],
  ]);
  const branchSouthMeadow = samplePolylinePoints([
    [56, 68],
    [52, 71],
    [48, 72],
    [44, 71],
  ]);

  // 4 flat natural grass clearings reserved for future functional buildings (no buildings generated in this phase)
  const reservedClearingsSpec: {
    id: string;
    label: string;
    cx: number;
    cz: number;
    radius: number;
    elevation: number;
  }[] = [
    {
      id: "clearing-west-forest",
      label: "西侧林间预留空地",
      cx: 35,
      cz: 56,
      radius: 4.4,
      elevation: 8,
    },
    {
      id: "clearing-east-valley",
      label: "东侧山谷预留空地",
      cx: 92,
      cz: 51,
      radius: 4.2,
      elevation: 7,
    },
    {
      id: "clearing-north-foothill",
      label: "北麓山谷预留空地",
      cx: 50,
      cz: 38,
      radius: 4.0,
      elevation: 10,
    },
    {
      id: "clearing-sw-meadow",
      label: "西南海岸草坪空地",
      cx: 43,
      cz: 71,
      radius: 4.0,
      elevation: 6,
    },
  ];

  // Zone tags: 0=sea, 1=land, 2=beach, 3=cliff, 4=stream, 5=plateau, 6=path
  const zoneMap = new Uint8Array(GRID_W * GRID_D);
  const cliffExposure = new Float32Array(GRID_W * GRID_D);
  let landColumns = 0;
  let maxElevation = 0;
  let minLandX = GRID_W;
  let maxLandX = 0;
  let minLandZ = GRID_D;
  let maxLandZ = 0;

  // 1. Expanded, laterally elongated organic island terrain & mountain/valley relief
  for (let z = 0; z < GRID_D; z++) {
    for (let x = 0; x < GRID_W; x++) {
      const dx = x - CX;
      const dz = z - CZ;

      // Isometric screen horizontal (u) & depth (v) coordinates
      const u = (dx - dz) * 0.7071;
      const v = (dx + dz) * 0.7071;
      const angle = Math.atan2(v, u);

      // Elongated lateral island footprint (~1.8x wider & organically curved)
      const rNorm = Math.hypot(u / 43.0, v / 30.0);
      const coastNoise = (fbm2D(x * 0.068, z * 0.068, 4, 101) - 0.5) * 0.28;
      const lobe =
        Math.sin(angle * 3 + 0.5) * 0.065 +
        Math.cos(angle * 5 - 1.2) * 0.042;

      // 3 protruding rocky headlands & 3 natural bays/coves
      const capeSW = smoothGaussian(x, z, 36, 76, 8.5, 7.5) * 0.19;
      const capeEast = smoothGaussian(x, z, 100, 44, 8.5, 8.0) * 0.21;
      const capeNW = smoothGaussian(x, z, 32, 38, 8.5, 8.0) * 0.16;

      const baySE = smoothGaussian(x, z, 78, 77, 8.5, 7.2) * 0.24; // sheltered harbor cove
      const baySouth = smoothGaussian(x, z, 56, 80, 9.0, 6.2) * 0.13; // sandy crescent bay
      const bayWest = smoothGaussian(x, z, 28, 63, 7.5, 7.0) * 0.15; // shallow west cove

      const signedNorm =
        1.0 -
        rNorm +
        coastNoise +
        lobe +
        capeSW +
        capeEast +
        capeNW -
        baySE -
        baySouth -
        bayWest;

      const coastDist = signedNorm * 34.0;

      if (coastDist <= -4.5) {
        heights[x + z * GRID_W] = 0;
        zoneMap[x + z * GRID_W] = 0;
        continue;
      }

      if (coastDist <= 0.35) {
        const t = (coastDist + 4.5) / 4.85;
        heights[x + z * GRID_W] = Math.max(1, Math.round(t * 2.3));
        zoneMap[x + z * GRID_W] = 0;
        continue;
      }

      // Smooth organic rise from shoreline (breaks any rectangular stone wall!)
      const coastalEase = smoothstep(Math.min(1, coastDist / 11.5));
      const baseUndulation = fbm2D(x * 0.062, z * 0.062, 4, 207) * 3.8;
      let h = 3.5 + coastalEase * 3.8 + baseUndulation * 0.6;

      // 6 staggered mountain peaks behind the central residence + 2 natural valleys between them
      const peakWNW = smoothGaussian(x, z, 36, 41, 8.5, 7.5) * 12.8;
      const peakNW = smoothGaussian(x, z, 46, 29, 8.2, 7.2) * 17.5;
      const peakN1 = smoothGaussian(x, z, 60, 23, 8.8, 7.0) * 21.8;
      const peakN2 = smoothGaussian(x, z, 76, 26, 8.6, 7.2) * 19.6;
      const peakNE = smoothGaussian(x, z, 91, 34, 8.4, 7.4) * 14.5;
      const peakFarW = smoothGaussian(x, z, 28, 49, 7.0, 7.5) * 9.2;

      const mountainRidge =
        Math.max(peakWNW, peakNW, peakN1, peakN2, peakNE, peakFarW) +
        (peakWNW + peakNW + peakN1 + peakN2 + peakNE) * 0.13;

      // Carve 2 deeper natural valleys between peaks + subtle foothill depression
      const valleyPassWest = smoothGaussian(x, z, 52, 33, 4.8, 9.2) * 8.4;
      const valleyPassEast = smoothGaussian(x, z, 82, 31, 4.8, 10.0) * 8.6;

      h += Math.max(0, mountainRidge - valleyPassWest - valleyPassEast);
      if (v < -14) {
        h += fbm2D(x * 0.13, z * 0.13, 3, 313) * 2.4;
      }

      // Pronounced rolling side hills & small grassy knolls (stronger contrast with central lawn)
      const hillWest = smoothGaussian(x, z, 35, 59, 10.2, 9.2) * 5.8;
      const hillEast = smoothGaussian(x, z, 94, 54, 8.6, 8.6) * 5.2;
      const knollNW = smoothGaussian(x, z, 43, 46, 5.2, 4.8) * 2.6;
      const knollSW = smoothGaussian(x, z, 46, 68, 5.4, 4.8) * 2.1;
      const knollSE = smoothGaussian(x, z, 89, 64, 5.2, 4.6) * 2.4;
      // Subtle grassy swales separating central lawn from surrounding hills
      const swaleWest = smoothGaussian(x, z, 49, 55, 4.2, 7.5) * 1.3;
      const swaleNorth = smoothGaussian(x, z, 65, 40, 9.5, 3.8) * 1.5;
      h += hillWest + hillEast + knollNW + knollSW + knollSE - swaleWest - swaleNorth;

      // Protruding rocky headlands (local steep cliffs only at the 3 capes)
      const cliffSW = smoothGaussian(x, z, 37, 74, 5.2, 5.0) * 4.8;
      const cliffE = smoothGaussian(x, z, 99, 44, 5.2, 5.2) * 4.4;
      const cliffNW = smoothGaussian(x, z, 32, 38, 4.8, 4.8) * 3.8;
      const localCliff = Math.max(cliffSW, cliffE, cliffNW);
      h += localCliff;
      cliffExposure[x + z * GRID_W] = localCliff;

      // Expanded Central Highlands Lawn around (HOUSE_CX=66, HOUSE_CZ=54) at y = 8 with organic domain-warped rim
      const lawnWarp = (fbm2D(x * 0.11, z * 0.11, 2, 619) - 0.5) * 0.24;
      const lawnDist =
        Math.hypot((x - HOUSE_CX) / 14.5, (z - (HOUSE_CZ + 1)) / 12.4) + lawnWarp;
      if (lawnDist < 1.38) {
        const blend = smoothstep((1.38 - lawnDist) / 0.58);
        h = h * (1 - blend) + 8.0 * blend;
        if (lawnDist < 0.92) {
          zoneMap[x + z * GRID_W] = 5;
        }
      }

      // 4 Reserved Clearings (flat natural grass meadows, no trees/buildings yet)
      for (const clr of reservedClearingsSpec) {
        const cd = dist2D(x, z, clr.cx, clr.cz);
        if (cd < clr.radius + 2.5) {
          const blend = smoothstep((clr.radius + 2.5 - cd) / 2.6);
          h = h * (1 - blend) + clr.elevation * blend;
        }
      }

      // East Valley Mountain Spring Pool, Waterfall Cascade & Stream into SE bay
      const poolDist = dist2D(x, z, 81, 33);
      if (poolDist < 3.8) {
        h = Math.min(h, 14.0);
      }

      const fallChannel = distToSegment(x, z, 81, 34, 81, 44);
      if (fallChannel.dist < 3.2) {
        const targetCascade =
          fallChannel.t < 0.34 ? 10.5 : fallChannel.t < 0.68 ? 7.0 : 4.2;
        const blend = smoothstep(1 - fallChannel.dist / 3.2);
        h = h * (1 - blend) + targetCascade * blend;
      }

      // Open the east waterfall valley sightline toward (+X, +Z) camera
      if (x >= 82 && x <= 88 && z >= 35 && z <= 47) {
        h = Math.min(h, 5.6 + (x - 82) * 0.42);
      }

      if (dist2D(x, z, 81, 45) < 3.6) {
        h = Math.min(h, 2);
        zoneMap[x + z * GRID_W] = 4;
      }

      const s1 = distToSegment(x, z, 81, 46, 83, 55);
      const s2 = distToSegment(x, z, 83, 55, 79, 68);
      const streamDist = Math.min(s1.dist, s2.dist);
      if (streamDist < 2.2) {
        h = Math.min(h, 2);
        zoneMap[x + z * GRID_W] = 4;
      } else if (streamDist < 4.0 && zoneMap[x + z * GRID_W] !== 5) {
        h = Math.min(h, 4.6);
      }

      // Natural gentle sandy beaches at South Bay & West Cove
      const southBeach = smoothGaussian(x, z, 57, 76, 13.5, 7.2);
      if (southBeach > 0.24 && cliffSW < 1.8) {
        h = Math.min(h, 3.85 + (1 - southBeach) * 1.15);
      }
      const westCoveBeach = smoothGaussian(x, z, 28, 63, 6.2, 6.2);
      if (westCoveBeach > 0.35 && cliffNW < 1.5) {
        h = Math.min(h, 3.9 + (1 - westCoveBeach) * 1.0);
      }

      // Carve 4 winding terrain-hugging main stone paths + 2 forest branch trails
      const dHarbor = distanceToPolyline(x, z, pathToHarbor);
      const dBeach = distanceToPolyline(x, z, pathToBeach);
      const dWest = distanceToPolyline(x, z, pathToWestClearing);
      const dEast = distanceToPolyline(x, z, pathToEastValley);
      const dBranchN = distanceToPolyline(x, z, branchNorthFoothill);
      const dBranchS = distanceToPolyline(x, z, branchSouthMeadow);

      const minPath = [
        { d: dHarbor, w: 1.5, h0: 8, h1: 4, isBranch: false },
        { d: dBeach, w: 1.4, h0: 8, h1: 4.5, isBranch: false },
        { d: dWest, w: 1.3, h0: 8, h1: 8, isBranch: false },
        { d: dEast, w: 1.3, h0: 8, h1: 7, isBranch: false },
        { d: dBranchN, w: 1.05, h0: 8, h1: 10, isBranch: true },
        { d: dBranchS, w: 1.05, h0: 5.5, h1: 6, isBranch: true },
      ].find((p) => p.d.dist < p.w);

      if (minPath && zoneMap[x + z * GRID_W] !== 4) {
        const targetPathH =
          minPath.h0 + (minPath.h1 - minPath.h0) * smoothstep(minPath.d.t);
        // Let paths follow existing terrain elevation smoothly without sharp trenching
        h = minPath.isBranch
          ? Math.round(h * 0.72 + targetPathH * 0.28)
          : Math.round(h * 0.52 + targetPathH * 0.48);
        if (!minPath.isBranch || hash2D(x, z, 823) > 0.26) {
          zoneMap[x + z * GRID_W] = 6;
        }
      }

      const finalH = Math.max(1, Math.min(GRID_H - 6, Math.round(h)));
      heights[x + z * GRID_W] = finalH;

      if (zoneMap[x + z * GRID_W] === 0) {
        if (localCliff >= 1.9 && finalH >= 6) {
          zoneMap[x + z * GRID_W] = 3; // exposed headland cliff
        } else if (
          finalH <= SEA_LEVEL + 1 &&
          ((z >= 64 && x >= 40 && x <= 82) || (x <= 36 && z >= 56))
        ) {
          zoneMap[x + z * GRID_W] = 2; // golden sandy beach
        } else {
          zoneMap[x + z * GRID_W] = 1; // lush island terrain
        }
      }

      if (finalH > SEA_LEVEL) {
        landColumns += 1;
        if (x < minLandX) minLandX = x;
        if (x > maxLandX) maxLandX = x;
        if (z < minLandZ) minLandZ = z;
        if (z > maxLandZ) maxLandZ = z;
      }
      if (finalH > maxElevation) maxElevation = finalH;
    }
  }

  // 2. Populate terrain voxel columns + organic shallow coastal water
  for (let z = 0; z < GRID_D; z++) {
    for (let x = 0; x < GRID_W; x++) {
      const h = heights[x + z * GRID_W];
      const zone = zoneMap[x + z * GRID_W];
      const localCliff = cliffExposure[x + z * GRID_W];

      const hL = x > 0 ? heights[x - 1 + z * GRID_W] : h;
      const hR = x < GRID_W - 1 ? heights[x + 1 + z * GRID_W] : h;
      const hU = z > 0 ? heights[x + (z - 1) * GRID_W] : h;
      const hD = z < GRID_D - 1 ? heights[x + (z + 1) * GRID_W] : h;
      const slope = Math.max(
        Math.abs(h - hL),
        Math.abs(h - hR),
        Math.abs(h - hU),
        Math.abs(h - hD)
      );

      for (let y = 0; y <= h; y++) {
        let id = VoxelId.STONE;

        if (y === 0) {
          id = VoxelId.SLATE;
        } else if (y < h - 2) {
          id = y > 15 ? VoxelId.SLATE : VoxelId.STONE;
        } else if (y < h) {
          id =
            zone === 2 || h <= SEA_LEVEL + 1
              ? VoxelId.SANDSTONE
              : zone === 3 || h >= 14 || (slope >= 3 && h >= 9)
                ? VoxelId.ANDESITE
                : VoxelId.DIRT;
        } else {
          // Top surface voxel (gentle slopes stay grass/sand instead of gray walls!)
          if (zone === 4) {
            id = VoxelId.COBBLESTONE;
          } else if (zone === 6) {
            const pRand = hash2D(x, z, 809);
            id =
              pRand > 0.62
                ? VoxelId.TERRACE_TILE
                : pRand > 0.28
                  ? VoxelId.STONE_BRICK
                  : VoxelId.ANDESITE;
          } else if (
            zone === 2 ||
            (h <= SEA_LEVEL + 1 && zone !== 3 && localCliff < 1.2)
          ) {
            id = h <= SEA_LEVEL ? VoxelId.WET_SAND : VoxelId.SAND;
          } else if (h >= 24) {
            id = VoxelId.PEAK_STONE;
          } else if (h >= 18) {
            id = slope >= 2 ? VoxelId.SLATE : VoxelId.ANDESITE;
          } else if (
            zone === 3 ||
            (slope >= 2 && (h >= 11 || localCliff > 0.9)) ||
            (h >= 8 &&
              zone !== 5 &&
              fbm2D(x * 0.17, z * 0.17, 3, 557) > 0.72)
          ) {
            id = h >= 13 ? VoxelId.SLATE : hash2D(x, z, 563) > 0.45 ? VoxelId.ANDESITE : VoxelId.STONE;
          } else if (h >= 12) {
            id =
              hash2D(x, z, 55) > 0.42 ? VoxelId.MOSS : VoxelId.GRASS_DARK;
          } else {
            id =
              hash2D(x, z, 77) > 0.7 ? VoxelId.GRASS_DARK : VoxelId.GRASS;
          }
        }

        setVoxel(x, y, z, id);
      }

      // Shallow turquoise coastal lagoon hugging organic shorelines
      if (h < SEA_LEVEL && (h >= 1 || zone === 4)) {
        for (let wy = h + 1; wy <= SEA_LEVEL; wy++) {
          const isShoreFoam =
            wy === SEA_LEVEL && h === SEA_LEVEL - 1 && hash2D(x, z, 91) > 0.5;
          setVoxel(
            x,
            wy,
            z,
            isShoreFoam ? VoxelId.WATER_FOAM : VoxelId.WATER_SHALLOW
          );
        }
      }
    }
  }

  // 3. Carve & fill East Valley Mountain Pool, Waterfall Cascade & Stream Water
  for (let z = 31; z <= 35; z++) {
    for (let x = 79; x <= 83; x++) {
      if (dist2D(x, z, 81, 33) <= 2.4) {
        setVoxel(x, 13, z, VoxelId.COBBLESTONE);
        setVoxel(x, 14, z, VoxelId.WATER_SHALLOW);
        setVoxel(x, 15, z, VoxelId.AIR);
      }
    }
  }

  const fallSteps: { z: number; yTop: number; yBot: number }[] = [
    { z: 36, yTop: 14, yBot: 11 },
    { z: 37, yTop: 13, yBot: 10 },
    { z: 38, yTop: 11, yBot: 8 },
    { z: 39, yTop: 10, yBot: 7 },
    { z: 40, yTop: 8, yBot: 5 },
    { z: 41, yTop: 7, yBot: 4 },
    { z: 42, yTop: 5, yBot: 3 },
    { z: 43, yTop: 4, yBot: 3 },
  ];
  const waterfallParticles: [number, number, number][] = [];
  for (const step of fallSteps) {
    for (let x = 80; x <= 82; x++) {
      for (let ay = step.yTop + 1; ay <= step.yTop + 5; ay++) {
        setVoxel(x, ay, step.z, VoxelId.AIR);
      }
      setVoxel(x, step.yBot - 1, step.z, VoxelId.SLATE);
      for (let wy = step.yBot; wy <= step.yTop; wy++) {
        setVoxel(
          x,
          wy,
          step.z,
          wy === step.yBot || x === 81
            ? VoxelId.WATER_FOAM
            : VoxelId.WATER_SHALLOW
        );
      }
      if (x === 81) {
        waterfallParticles.push(voxelToWorld(x, step.yTop, step.z, VOXEL_SIZE));
      }
    }
  }

  for (let z = 44; z <= 69; z++) {
    for (let x = 76; x <= 86; x++) {
      if (zoneMap[x + z * GRID_W] === 4) {
        const isFoam = dist2D(x, z, 81, 45) < 2.2;
        setVoxel(x, 2, z, VoxelId.COBBLESTONE);
        setVoxel(x, 3, z, isFoam ? VoxelId.WATER_FOAM : VoxelId.WATER_SHALLOW);
        for (let ay = 4; ay <= 11; ay++) {
          setVoxel(x, ay, z, VoxelId.AIR);
        }
      }
    }
  }

  // Wooden arched footbridge connecting central east path to East Valley Clearing (z=54..55, x=80..85)
  fillBox(80, 4, 54, 85, 4, 55, VoxelId.OAK_PLANK);
  setVoxel(80, 4, 53, VoxelId.SPRUCE_LOG);
  setVoxel(85, 4, 53, VoxelId.SPRUCE_LOG);
  setVoxel(80, 5, 54, VoxelId.FENCE_WOOD);
  setVoxel(85, 5, 54, VoxelId.FENCE_WOOD);
  setVoxel(80, 5, 55, VoxelId.FENCE_WOOD);
  setVoxel(85, 5, 55, VoxelId.FENCE_WOOD);

  // 4. Preserved Modern 2-Story Wood-Stone-Glass Central Residence on Expanded Open Lawn (y=8)
  let houseVoxels = 0;
  const setHouse = (x: number, y: number, z: number, id: VoxelId) => {
    setVoxel(x, y, z, id);
    if (id !== VoxelId.AIR) houseVoxels += 1;
  };

  // Level open lawn & courtyard pad around house (x=59..73, z=48..63, floor y=8)
  for (let z = 48; z <= 63; z++) {
    for (let x = 59; x <= 73; x++) {
      for (let y = 6; y <= 8; y++) {
        setVoxel(x, y, z, y === 8 ? VoxelId.GRASS : VoxelId.DIRT);
      }
      for (let y = 9; y <= 21; y++) {
        setVoxel(x, y, z, VoxelId.AIR);
      }
    }
  }

  // Front courtyard terrace & garden lanterns (z=57..62)
  fillBox(60, 8, 57, 72, 8, 61, VoxelId.TERRACE_TILE);
  fillBox(64, 8, 61, 68, 8, 63, VoxelId.STONE_BRICK);
  fillBox(60, 9, 60, 62, 9, 60, VoxelId.LEAF_PLANTER);
  fillBox(70, 9, 60, 72, 9, 60, VoxelId.LEAF_PLANTER);
  setHouse(63, 9, 61, VoxelId.FENCE_WOOD);
  setHouse(63, 10, 61, VoxelId.WARM_LIGHT);
  setHouse(69, 9, 61, VoxelId.FENCE_WOOD);
  setHouse(69, 10, 61, VoxelId.WARM_LIGHT);

  // --- First Floor (x=60..72, z=49..57, floor y=8, walls y=9..12, slab y=13) ---
  fillBox(60, 8, 49, 72, 8, 57, VoxelId.OAK_PLANK);
  for (let x = 60; x <= 72; x++) {
    setHouse(x, 8, 49, VoxelId.STONE_BRICK);
    setHouse(x, 8, 57, VoxelId.STONE_BRICK);
  }
  for (let z = 49; z <= 57; z++) {
    setHouse(60, 8, z, VoxelId.STONE_BRICK);
    setHouse(72, 8, z, VoxelId.STONE_BRICK);
  }

  const pillars1F: [number, number][] = [
    [60, 49],
    [66, 49],
    [72, 49],
    [60, 53],
    [72, 53],
    [60, 57],
    [64, 57],
    [68, 57],
    [72, 57],
  ];
  for (const [px, pz] of pillars1F) {
    for (let y = 9; y <= 12; y++) setHouse(px, y, pz, VoxelId.SPRUCE_LOG);
  }

  for (let x = 61; x <= 71; x++) {
    if (x === 66) continue;
    for (let y = 9; y <= 12; y++) {
      setHouse(
        x,
        y,
        49,
        y === 9 || x <= 63 ? VoxelId.STONE_BRICK : VoxelId.SPRUCE_PLANK
      );
    }
  }
  for (let z = 50; z <= 56; z++) {
    if (z === 53) continue;
    for (let y = 9; y <= 12; y++) {
      setHouse(
        60,
        y,
        z,
        z <= 52 ? VoxelId.STONE_BRICK : y === 9 ? VoxelId.STONE_BRICK : VoxelId.GLASS
      );
    }
  }
  for (let z = 50; z <= 56; z++) {
    if (z === 53) continue;
    setHouse(72, 9, z, VoxelId.STONE_BRICK);
    for (let y = 10; y <= 12; y++) setHouse(72, y, z, VoxelId.GLASS);
  }
  for (let x = 61; x <= 71; x++) {
    if (x === 64 || x === 68) continue;
    if (x >= 65 && x <= 67) {
      setHouse(x, 12, 57, VoxelId.SPRUCE_PLANK);
    } else {
      setHouse(x, 9, 57, VoxelId.STONE_BRICK);
      for (let y = 10; y <= 12; y++) setHouse(x, y, 57, VoxelId.GLASS);
    }
  }

  // 1F Interior warm lights
  setHouse(63, 12, 52, VoxelId.WARM_LIGHT);
  setHouse(69, 12, 52, VoxelId.WARM_LIGHT);
  setHouse(66, 12, 54, VoxelId.WARM_LIGHT);
  setHouse(63, 10, 51, VoxelId.WARM_LIGHT);

  // --- Floor 2 / Overhanging Terrace Slab (y=13) ---
  fillBox(60, 13, 49, 73, 13, 58, VoxelId.SPRUCE_PLANK);
  for (let x = 60; x <= 73; x++) setHouse(x, 13, 58, VoxelId.OAK_PLANK);
  for (let z = 49; z <= 58; z++) setHouse(73, 13, z, VoxelId.OAK_PLANK);

  // --- Second Floor (x=61..71, z=49..55, walls y=14..16, roof y=17..18) ---
  for (let x = 61; x <= 73; x++) setHouse(x, 14, 58, VoxelId.FENCE_WOOD);
  for (let z = 50; z <= 58; z++) setHouse(73, 14, z, VoxelId.FENCE_WOOD);

  const pillars2F: [number, number][] = [
    [61, 49],
    [71, 49],
    [61, 55],
    [71, 55],
    [66, 55],
  ];
  for (const [px, pz] of pillars2F) {
    for (let y = 14; y <= 16; y++) setHouse(px, y, pz, VoxelId.SPRUCE_LOG);
  }

  for (let x = 62; x <= 70; x++) {
    for (let y = 14; y <= 16; y++) {
      setHouse(
        x,
        y,
        49,
        x >= 64 && x <= 68 && y === 15 ? VoxelId.GLASS : VoxelId.BIRCH_PLASTER
      );
    }
  }
  for (let z = 50; z <= 54; z++) {
    for (let y = 14; y <= 16; y++) {
      setHouse(
        61,
        y,
        z,
        z === 52 && y >= 15 ? VoxelId.GLASS : VoxelId.BIRCH_PLASTER
      );
    }
  }
  for (let x = 62; x <= 70; x++) {
    if (x === 66) continue;
    setHouse(x, 14, 55, VoxelId.SPRUCE_PLANK);
    for (let y = 15; y <= 16; y++) setHouse(x, y, 55, VoxelId.GLASS);
  }
  for (let z = 50; z <= 54; z++) {
    setHouse(71, 14, z, VoxelId.BIRCH_PLASTER);
    for (let y = 15; y <= 16; y++) setHouse(71, y, z, VoxelId.GLASS);
  }

  setHouse(64, 16, 52, VoxelId.WARM_LIGHT);
  setHouse(68, 16, 52, VoxelId.WARM_LIGHT);

  // Overhanging Slate & Timber Roof
  fillBox(60, 17, 48, 72, 17, 56, VoxelId.ROOF_SLATE);
  fillBox(62, 18, 50, 70, 18, 54, VoxelId.ROOF_SLATE);
  for (let x = 60; x <= 72; x++) {
    setHouse(x, 17, 48, VoxelId.OAK_PLANK);
    setHouse(x, 17, 56, VoxelId.OAK_PLANK);
  }
  for (let z = 48; z <= 56; z++) {
    setHouse(60, 17, z, VoxelId.OAK_PLANK);
    setHouse(72, 17, z, VoxelId.OAK_PLANK);
  }
  for (let y = 9; y <= 19; y++) {
    setHouse(60, y, 51, VoxelId.STONE_BRICK);
    setHouse(61, y, 51, VoxelId.STONE_BRICK);
  }

  // 5. Preserved Southeast Harbor Quay & Wooden Pier Dock (x=75..83, z=73..83)
  let dockVoxels = 0;
  const setDock = (x: number, y: number, z: number, id: VoxelId) => {
    setVoxel(x, y, z, id);
    if (id !== VoxelId.AIR) dockVoxels += 1;
  };

  fillBox(75, 3, 73, 78, 4, 75, VoxelId.STONE_BRICK);
  for (let z = 75; z <= 81; z++) {
    for (let x = 77; x <= 80; x++) {
      for (let ay = 5; ay <= 9; ay++) setVoxel(x, ay, z, VoxelId.AIR);
      setDock(x, 4, z, VoxelId.OAK_PLANK);
    }
  }
  for (let z = 80; z <= 81; z++) {
    for (let x = 76; x <= 82; x++) {
      setDock(x, 4, z, VoxelId.OAK_PLANK);
    }
  }
  const pilings: [number, number][] = [
    [77, 76],
    [80, 76],
    [77, 78],
    [80, 78],
    [76, 80],
    [82, 80],
    [76, 81],
    [82, 81],
  ];
  for (const [px, pz] of pilings) {
    for (let y = 0; y <= 4; y++) {
      setDock(px, y, pz, VoxelId.SPRUCE_LOG);
    }
  }
  setDock(76, 5, 80, VoxelId.FENCE_WOOD);
  setDock(76, 6, 80, VoxelId.WARM_LIGHT);
  setDock(82, 5, 80, VoxelId.FENCE_WOOD);
  setDock(82, 6, 80, VoxelId.WARM_LIGHT);
  setDock(78, 5, 77, VoxelId.SPRUCE_PLANK);

  // 6. Expanded Layered Forest, Clearings, Outcrop Rocks & Coastal Sea Stacks
  const pine: PropAnchor[] = [];
  const oak: PropAnchor[] = [];
  const shrub: PropAnchor[] = [];
  const rockAnchors: PropAnchor[] = [];
  const placedPoints: [number, number, number][] = [];

  const canPlaceProp = (x: number, z: number, minDist: number): boolean => {
    // Generous open lawn & sightline around central residence
    if (x >= 54 && x <= 78 && z >= 43 && z <= 67) return false;
    const sightline = distToSegment(x, z, 67, 56, 80, 76);
    if (sightline.dist < 5.4) return false;

    // Keep harbor, sandy beach center, waterfall & stream clear
    if (x >= 73 && x <= 85 && z >= 71 && z <= 84) return false;
    if (x >= 50 && x <= 64 && z >= 68 && z <= 82) return false;
    if (x >= 78 && x <= 86 && z >= 30 && z <= 70) return false;

    // Keep all 4 main winding paths & 2 branch trails clear
    if (distanceToPolyline(x, z, pathToHarbor).dist < 2.2) return false;
    if (distanceToPolyline(x, z, pathToBeach).dist < 2.2) return false;
    if (distanceToPolyline(x, z, pathToWestClearing).dist < 2.1) return false;
    if (distanceToPolyline(x, z, pathToEastValley).dist < 2.1) return false;
    if (distanceToPolyline(x, z, branchNorthFoothill).dist < 1.6) return false;
    if (distanceToPolyline(x, z, branchSouthMeadow).dist < 1.6) return false;

    // Keep the 4 reserved forest/valley clearings open for future phases
    for (const clr of reservedClearingsSpec) {
      if (dist2D(x, z, clr.cx, clr.cz) < clr.radius + 0.8) return false;
    }

    for (const [px, pz, pr] of placedPoints) {
      if (dist2D(x, z, px, pz) < Math.max(minDist, pr)) return false;
    }
    return true;
  };

  for (let z = 12; z < GRID_D - 10; z += 1) {
    for (let x = 12; x < GRID_W - 10; x += 1) {
      const idx = x + z * GRID_W;
      const h = heights[idx];
      const zone = zoneMap[idx];
      if (h <= SEA_LEVEL || zone === 2 || zone === 4 || zone === 6) continue;

      const hL = heights[x - 1 + z * GRID_W];
      const hR = heights[x + 1 + z * GRID_W];
      const hU = heights[x + (z - 1) * GRID_W];
      const hD = heights[x + (z + 1) * GRID_W];
      const slope = Math.max(
        Math.abs(h - hL),
        Math.abs(h - hR),
        Math.abs(h - hU),
        Math.abs(h - hD)
      );
      if (slope > 2 || h >= 22) continue;

      // Organic non-uniform forest clustering & glade openings (breaks regular grid spacing)
      const forestClump = fbm2D(x * 0.085, z * 0.085, 3, 733);
      const rVal = hash2D(x, z, 419);
      const distHouse = dist2D(x, z, HOUSE_CX, HOUSE_CZ);
      const nearResidenceRing = distHouse < 21.5;

      // Open grassy forest clearings when clump noise is low
      if (forestClump < 0.41) {
        if (rVal > 0.91 && canPlaceProp(x, z, 2.4)) {
          const wp = voxelToWorld(x, h + 1, z, VOXEL_SIZE);
          placedPoints.push([x, z, 2.4]);
          shrub.push({
            position: [wp[0], (h + 1) * VOXEL_SIZE, wp[2]],
            scale: 0.72 + hash2D(x, z, 701) * 0.4,
            rotationY: Math.floor(hash2D(x, z, 709) * 4) * (Math.PI / 2),
            tint: "#FFFFFF",
          });
        }
        continue;
      }

      // Sparse transition around central residence lawn
      if (nearResidenceRing && rVal < 0.72) continue;

      const isDenseGrove = forestClump > 0.56 && !nearResidenceRing;
      const baseSpacing = nearResidenceRing
        ? 4.9
        : isDenseGrove
          ? 2.45
          : 4.15;

      const jx = x + (hash2D(x, z, 401) - 0.5) * 0.9;
      const jz = z + (hash2D(x, z, 409) - 0.5) * 0.9;
      const worldPos = voxelToWorld(jx, h + 1, jz, VOXEL_SIZE);

      if ((h >= 10 || z <= 42) && rVal > (isDenseGrove ? 0.58 : 0.74)) {
        if (canPlaceProp(jx, jz, baseSpacing)) {
          placedPoints.push([jx, jz, baseSpacing]);
          const tallFactor = hash2D(x, z, 503);
          const sy = tallFactor > 0.65 ? 1.38 : tallFactor < 0.25 ? 0.82 : 1.08;
          const sxz = tallFactor > 0.65 ? 0.88 : 0.96 + hash2D(x, z, 507) * 0.22;
          pine.push({
            position: [worldPos[0], (h + 1) * VOXEL_SIZE, worldPos[2]],
            scale: sy,
            scaleVec: [sxz, sy, sxz],
            rotationY: Math.floor(hash2D(x, z, 509) * 4) * (Math.PI / 2),
            tint:
              hash2D(x, z, 521) > 0.62
                ? "#FFFFFF"
                : hash2D(x, z, 523) > 0.5
                  ? "#E3F0E5"
                  : "#F2F5E8",
          });
        }
      } else if (zone === 1 && h >= 5 && h <= 11 && rVal > (isDenseGrove ? 0.56 : 0.72)) {
        if (canPlaceProp(jx, jz, baseSpacing + 0.35)) {
          placedPoints.push([jx, jz, baseSpacing + 0.35]);
          const crownVar = hash2D(x, z, 601);
          const sxz = crownVar > 0.6 ? 1.24 : crownVar < 0.25 ? 0.82 : 1.02;
          const sy = crownVar > 0.6 ? 0.94 : crownVar < 0.25 ? 0.85 : 1.14;
          oak.push({
            position: [worldPos[0], (h + 1) * VOXEL_SIZE, worldPos[2]],
            scale: sy,
            scaleVec: [sxz, sy, sxz],
            rotationY: Math.floor(hash2D(x, z, 607) * 4) * (Math.PI / 2),
            tint:
              hash2D(x, z, 613) > 0.58
                ? "#FFFFFF"
                : hash2D(x, z, 619) > 0.5
                  ? "#F3F6E6"
                  : "#E5EFE1",
          });
        }
      } else if (rVal > 0.42 && rVal <= 0.56 && canPlaceProp(jx, jz, 2.2)) {
        placedPoints.push([jx, jz, 2.2]);
        const s = 0.72 + hash2D(x, z, 701) * 0.48;
        shrub.push({
          position: [worldPos[0], (h + 1) * VOXEL_SIZE, worldPos[2]],
          scale: s,
          scaleVec: [s * 1.12, s * 0.88, s * 1.12],
          rotationY: Math.floor(hash2D(x, z, 709) * 4) * (Math.PI / 2),
          tint: "#FFFFFF",
        });
      }
    }
  }

  // Natural coastal reefs, cape sea stacks & hillside rock clusters
  const fixedRockCoords: [number, number, number][] = [
    [33, 79, 1.35],
    [38, 81, 1.2],
    [42, 79, 1.0],
    [25, 66, 1.15],
    [29, 41, 1.25],
    [102, 46, 1.35],
    [104, 41, 1.1],
    [95, 62, 1.15],
    [88, 72, 1.2],
    [71, 80, 1.0],
    [65, 81, 0.95],
    [48, 76, 0.9],
    [78, 45, 0.95],
    [84, 47, 0.95],
    [54, 45, 0.9],
    [95, 48, 1.05],
  ];
  for (let i = 0; i < fixedRockCoords.length; i++) {
    const [rx, rz, sc] = fixedRockCoords[i];
    const h = Math.max(SEA_LEVEL - 1, heights[rx + rz * GRID_W]);
    const wp = voxelToWorld(rx, h + 1, rz, VOXEL_SIZE);
    rockAnchors.push({
      position: [wp[0], (h + 1) * VOXEL_SIZE, wp[2]],
      scale: sc,
      rotationY: (i % 4) * (Math.PI / 2),
      tint: "#FFFFFF",
    });
  }

  const boatPos = voxelToWorld(85, SEA_LEVEL + 0.85, 80, VOXEL_SIZE);

  const reservedClearings: ReservedClearing[] = reservedClearingsSpec.map(
    (c) => ({
      id: c.id,
      label: c.label,
      gridCenter: [c.cx, c.cz],
      worldCenter: voxelToWorld(c.cx, c.elevation + 1, c.cz, VOXEL_SIZE),
      radiusVoxels: c.radius,
    })
  );

  return {
    grid,
    heights,
    landmarks: {
      residenceCenter: voxelToWorld(HOUSE_CX, 12, HOUSE_CZ, VOXEL_SIZE),
      mountainsCenter: voxelToWorld(64, 15, 31, VOXEL_SIZE),
      harborCenter: voxelToWorld(78, 5, 77, VOXEL_SIZE),
      waterfallCenter: voxelToWorld(81, 9, 41, VOXEL_SIZE),
      beachCenter: voxelToWorld(57, 4, 75, VOXEL_SIZE),
    },
    reservedClearings,
    treeAnchors: { pine, oak, shrub },
    rockAnchors,
    boatAnchor: {
      position: boatPos,
      rotationY: -Math.PI / 5,
    },
    waterfallParticles,
    stats: {
      landColumns,
      maxElevation,
      houseVoxels,
      dockVoxels,
      widthSpanVoxels: maxLandX - minLandX + 1,
      depthSpanVoxels: maxLandZ - minLandZ + 1,
    },
  };
}
