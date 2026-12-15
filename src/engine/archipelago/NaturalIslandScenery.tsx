"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { ISLAND_CENTERS } from "@/engine/archipelago/cameraMachine";
import {
  ENVIRONMENT_PRESETS,
  QUALITY_CONFIGS,
  type EnvironmentPresetId,
  type QualityTier,
} from "@/engine/archipelago/environmentPresets";

interface IslandBaseSpec {
  id: keyof typeof ISLAND_CENTERS;
  center: [number, number, number];
  size: number;
  scale: number;
}

const ISLAND_BASES: IslandBaseSpec[] = [
  { id: "hub", center: ISLAND_CENTERS.hub, size: 8.6, scale: 1 },
  { id: "portfolio", center: ISLAND_CENTERS.portfolio, size: 15.6, scale: 1 },
  { id: "library", center: ISLAND_CENTERS.library, size: 11.4, scale: 1 },
  { id: "growth", center: ISLAND_CENTERS.growth, size: 11.4, scale: 1 },
];

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface PropPlacement {
  pos: [number, number, number];
  scale: number;
  rotY: number;
  kind: "pine" | "shrub" | "rock";
}

function buildCoastalPlacements(): PropPlacement[] {
  const items: PropPlacement[] = [];
  let seed = 101;

  for (const island of ISLAND_BASES) {
    const half = island.size / 2;
    const [cx, , cz] = island.center;
    const cornerOffsets: [number, number][] = [
      [-half + 0.55, -half + 0.55],
      [half - 0.55, -half + 0.55],
      [-half + 0.55, half - 0.55],
      [half - 0.55, half - 0.55],
      [-half + 0.45, 0],
      [half - 0.45, 0],
      [0, -half + 0.45],
      [0, half - 0.45],
    ];

    for (const [ox, oz] of cornerOffsets) {
      seed += 1;
      const r1 = deterministicRand(seed);
      const r2 = deterministicRand(seed + 19);
      const kind: PropPlacement["kind"] =
        r1 < 0.42 ? "pine" : r1 < 0.72 ? "shrub" : "rock";
      const jitterX = (r2 - 0.5) * 0.45;
      const jitterZ = (deterministicRand(seed + 37) - 0.5) * 0.45;
      items.push({
        pos: [
          cx + ox + jitterX,
          kind === "rock" ? -0.46 : -0.32,
          cz + oz + jitterZ,
        ],
        scale: 0.75 + r2 * 0.45,
        rotY: r1 * Math.PI * 2,
        kind,
      });
    }

    // Outer coastal rocks in shallow water around each island
    for (let i = 0; i < 4; i++) {
      seed += 3;
      const angle = (i / 4) * Math.PI * 2 + deterministicRand(seed) * 0.5;
      const dist = half * 1.18 + deterministicRand(seed + 7) * 1.1;
      items.push({
        pos: [
          cx + Math.cos(angle) * dist,
          -0.55,
          cz + Math.sin(angle) * dist,
        ],
        scale: 0.65 + deterministicRand(seed + 13) * 0.6,
        rotY: angle,
        kind: "rock",
      });
    }
  }

  return items;
}

const ALL_PLACEMENTS = buildCoastalPlacements();

export function NaturalIslandScenery({
  presetId,
  qualityTier,
  reducedMotion,
}: {
  presetId: EnvironmentPresetId;
  qualityTier: QualityTier;
  reducedMotion: boolean;
}) {
  const preset = ENVIRONMENT_PRESETS[presetId];
  const quality = QUALITY_CONFIGS[qualityTier];

  const waterRef = useRef<THREE.Mesh>(null);
  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineCrownRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const fireflyRef = useRef<THREE.InstancedMesh>(null);

  const { pineItems, shrubItems, rockItems } = useMemo(() => {
    const pinesAll = ALL_PLACEMENTS.filter((p) => p.kind === "pine");
    const shrubsAll = ALL_PLACEMENTS.filter((p) => p.kind === "shrub");
    const rocksAll = ALL_PLACEMENTS.filter((p) => p.kind === "rock");

    const takeFraction = <T,>(arr: T[], fraction: number) =>
      arr.slice(0, Math.max(1, Math.round(arr.length * fraction)));

    return {
      pineItems: takeFraction(pinesAll, quality.treeDensity),
      shrubItems: takeFraction(shrubsAll, quality.treeDensity),
      rockItems: takeFraction(rocksAll, quality.rockDensity),
    };
  }, [quality.treeDensity, quality.rockDensity]);

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.07, 0.1, 0.45, 7);
    const crown = new THREE.ConeGeometry(0.38, 0.92, 7);
    const shrub = new THREE.DodecahedronGeometry(0.28, 0);
    const rock = new THREE.DodecahedronGeometry(0.36, 0);
    const firefly = new THREE.SphereGeometry(0.06, 8, 8);
    return { trunk, crown, shrub, rock, firefly };
  }, []);

  const materials = useMemo(() => {
    const trunkMat = new THREE.MeshStandardMaterial({
      color: "#7C5A3B",
      roughness: 0.85,
    });
    const crownMat = new THREE.MeshStandardMaterial({
      color: "#2F5241",
      roughness: 0.78,
    });
    const shrubMat = new THREE.MeshStandardMaterial({
      color: "#6C8369",
      roughness: 0.82,
    });
    const rockMat = new THREE.MeshStandardMaterial({
      color: "#A79E8E",
      roughness: 0.9,
    });
    const fireflyMat = new THREE.MeshBasicMaterial({
      color: "#FDE68A",
      transparent: true,
      opacity: 0.88,
    });
    return { trunkMat, crownMat, shrubMat, rockMat, fireflyMat };
  }, []);

  useEffect(() => {
    return () => {
      geometries.trunk.dispose();
      geometries.crown.dispose();
      geometries.shrub.dispose();
      geometries.rock.dispose();
      geometries.firefly.dispose();
      materials.trunkMat.dispose();
      materials.crownMat.dispose();
      materials.shrubMat.dispose();
      materials.rockMat.dispose();
      materials.fireflyMat.dispose();
    };
  }, [geometries, materials]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (pineTrunkRef.current && pineCrownRef.current) {
      pineItems.forEach((item, idx) => {
        dummy.position.set(item.pos[0], item.pos[1] + 0.22 * item.scale, item.pos[2]);
        dummy.rotation.set(0, item.rotY, 0);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        pineTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(item.pos[0], item.pos[1] + 0.68 * item.scale, item.pos[2]);
        dummy.updateMatrix();
        pineCrownRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      pineTrunkRef.current.instanceMatrix.needsUpdate = true;
      pineCrownRef.current.instanceMatrix.needsUpdate = true;
    }

    if (shrubRef.current) {
      shrubItems.forEach((item, idx) => {
        dummy.position.set(item.pos[0], item.pos[1] + 0.16 * item.scale, item.pos[2]);
        dummy.rotation.set(0, item.rotY, 0);
        dummy.scale.set(item.scale * 1.1, item.scale * 0.8, item.scale);
        dummy.updateMatrix();
        shrubRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      shrubRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rockRef.current) {
      rockItems.forEach((item, idx) => {
        dummy.position.set(item.pos[0], item.pos[1], item.pos[2]);
        dummy.rotation.set(item.rotY * 0.3, item.rotY, 0);
        dummy.scale.set(item.scale * 1.25, item.scale * 0.68, item.scale);
        dummy.updateMatrix();
        rockRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      rockRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [pineItems, shrubItems, rockItems]);

  const fireflySeeds = useMemo(
    () =>
      ISLAND_BASES.flatMap((island, iIdx) =>
        [0, 1, 2, 3].map((k) => ({
          base: [
            island.center[0] + (k % 2 === 0 ? -1 : 1) * (island.size * 0.42),
            1.1 + (k % 3) * 0.45,
            island.center[2] + (k < 2 ? -1 : 1) * (island.size * 0.42),
          ] as [number, number, number],
          phase: iIdx * 1.7 + k * 0.9,
        }))
      ),
    []
  );

  const fireflyDummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterRef.current && quality.enableWaterRipple && !reducedMotion) {
      waterRef.current.position.y = -0.58 + Math.sin(t * 0.9) * 0.025;
    } else if (waterRef.current && waterRef.current.position.y !== -0.58) {
      waterRef.current.position.y = -0.58;
    }

    if (
      fireflyRef.current &&
      preset.isDarkScene &&
      quality.enableNightParticles &&
      !reducedMotion
    ) {
      fireflySeeds.forEach((f, idx) => {
        fireflyDummy.position.set(
          f.base[0] + Math.sin(t * 0.7 + f.phase) * 0.45,
          f.base[1] + Math.cos(t * 1.1 + f.phase) * 0.25,
          f.base[2] + Math.cos(t * 0.8 + f.phase) * 0.45
        );
        const pulse = 0.65 + Math.sin(t * 2.2 + f.phase) * 0.35;
        fireflyDummy.scale.setScalar(pulse);
        fireflyDummy.updateMatrix();
        fireflyRef.current!.setMatrixAt(idx, fireflyDummy.matrix);
      });
      fireflyRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const lanternPositions: [number, number, number][] = useMemo(
    () => [
      [3.35, 0.02, 3.35],
      [-3.35, 0.02, -3.35],
      [12.5 - 6.6, 0.02, -12.5 + 6.6],
      [12.5 + 6.6, 0.02, -12.5 - 6.6],
      [-11.5 + 4.4, 0.02, -11.5 + 4.4],
      [-11.5 + 4.4, 0.02, 11.5 - 4.4],
    ],
    []
  );

  return (
    <group>
      {/* Calm ocean surface */}
      <mesh
        ref={waterRef}
        position={[0, -0.58, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial
          color={preset.waterColor}
          roughness={0.28}
          metalness={0.12}
          transparent
          opacity={preset.waterOpacity}
        />
      </mesh>

      {/* Sandstone & moss cliff skirts under each island */}
      {ISLAND_BASES.map((island) => (
        <group key={island.id} position={island.center}>
          <RoundedBox
            args={[island.size, 0.36, island.size]}
            radius={0.22}
            smoothness={3}
            position={[0, -0.52, 0]}
            receiveShadow
          >
            <meshStandardMaterial color="#D9D0BB" roughness={0.85} />
          </RoundedBox>
          <RoundedBox
            args={[island.size + 1.15, 0.16, island.size + 1.15]}
            radius={0.32}
            smoothness={3}
            position={[0, -0.66, 0]}
            receiveShadow
          >
            <meshStandardMaterial color="#8C9B88" roughness={0.9} />
          </RoundedBox>
        </group>
      ))}

      {/* Instanced coastal pine trees */}
      <instancedMesh
        ref={pineTrunkRef}
        args={[geometries.trunk, materials.trunkMat, pineItems.length]}
        castShadow={quality.shadows}
      />
      <instancedMesh
        ref={pineCrownRef}
        args={[geometries.crown, materials.crownMat, pineItems.length]}
        castShadow={quality.shadows}
      />

      {/* Instanced moss shrubs */}
      <instancedMesh
        ref={shrubRef}
        args={[geometries.shrub, materials.shrubMat, shrubItems.length]}
        castShadow={quality.shadows}
      />

      {/* Instanced coastal sandstone rocks */}
      <instancedMesh
        ref={rockRef}
        args={[geometries.rock, materials.rockMat, rockItems.length]}
        receiveShadow={quality.shadows}
      />

      {/* Warm timber-and-stone garden lanterns */}
      {lanternPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.24, 0]} castShadow={quality.shadows}>
            <cylinderGeometry args={[0.045, 0.055, 0.48, 8]} />
            <meshStandardMaterial color="#6D533C" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshStandardMaterial
              color="#FFF4D6"
              emissive="#FBBF24"
              emissiveIntensity={0.2 + preset.emissiveBoost * 1.4}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Night firefly particles */}
      {preset.isDarkScene && quality.enableNightParticles && !reducedMotion && (
        <instancedMesh
          ref={fireflyRef}
          args={[geometries.firefly, materials.fireflyMat, fireflySeeds.length]}
        />
      )}
    </group>
  );
}
