"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  ENVIRONMENT_PRESETS,
  QUALITY_CONFIGS,
  type EnvironmentPresetId,
  type QualityTier,
} from "@/engine/archipelago/environmentPresets";
import { buildChunkedVoxelMeshes } from "@/engine/voxel/voxelMesher";
import { createModularVoxelProps } from "@/engine/voxel/voxelModularProps";
import {
  SEA_LEVEL,
  VOXEL_SIZE,
} from "@/engine/voxel/voxelTypes";
import {
  generateVoxelMainIsland,
  type PropAnchor,
} from "@/engine/voxel/voxelWorldGen";

function applyInstances(
  mesh: THREE.InstancedMesh | null,
  anchors: PropAnchor[]
) {
  if (!mesh) return;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  anchors.forEach((a, idx) => {
    dummy.position.set(a.position[0], a.position[1], a.position[2]);
    dummy.rotation.set(0, a.rotationY, 0);
    if (a.scaleVec) {
      dummy.scale.set(a.scaleVec[0], a.scaleVec[1], a.scaleVec[2]);
    } else {
      dummy.scale.setScalar(a.scale);
    }
    dummy.updateMatrix();
    mesh.setMatrixAt(idx, dummy.matrix);
    color.set(a.tint);
    mesh.setColorAt(idx, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

export function VoxelMainIsland({
  presetId,
  qualityTier,
  reducedMotion,
  showLabels,
  onSelectResidence,
  onSelectHarbor,
}: {
  presetId: EnvironmentPresetId;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  showLabels: boolean;
  onSelectResidence: () => void;
  onSelectHarbor: () => void;
}) {
  const preset = ENVIRONMENT_PRESETS[presetId];
  const quality = QUALITY_CONFIGS[qualityTier];

  const [hoveredTarget, setHoveredTarget] = useState<
    "residence" | "harbor" | null
  >(null);

  const world = useMemo(() => generateVoxelMainIsland(), []);
  const meshed = useMemo(
    () => buildChunkedVoxelMeshes(world.grid),
    [world.grid]
  );
  const propsGeom = useMemo(() => createModularVoxelProps(), []);

  // Shared materials across all terrain/architecture chunks for minimal state changes
  const materials = useMemo(() => {
    const opaque = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.04,
    });
    const propMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.03,
    });
    const water = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.18,
      metalness: 0.14,
      transparent: true,
      opacity: 0.84,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.56,
      reflectivity: 0.7,
    });
    const emissive = new THREE.MeshStandardMaterial({
      color: "#FFE3A3",
      emissive: new THREE.Color("#FFB84D"),
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const spray = new THREE.MeshBasicMaterial({
      color: "#E8FAFA",
      transparent: true,
      opacity: 0.78,
    });
    const firefly = new THREE.MeshBasicMaterial({
      color: "#FDE68A",
      transparent: true,
      opacity: 0.88,
    });
    return { opaque, propMat, water, glass, emissive, spray, firefly };
  }, []);

  const sprayGeom = useMemo(() => new THREE.BoxGeometry(0.18, 0.24, 0.18), []);
  const fireflyGeom = useMemo(() => new THREE.BoxGeometry(0.14, 0.14, 0.14), []);

  // Update emissive intensity dynamically with lighting preset
  useEffect(() => {
    materials.emissive.emissiveIntensity =
      0.45 + preset.emissiveBoost * 1.9 + (hoveredTarget === "residence" ? 0.35 : 0);
  }, [materials.emissive, preset.emissiveBoost, hoveredTarget]);

  // Dispose every generated geometry and material on unmount
  useEffect(() => {
    return () => {
      for (const c of meshed.chunks) {
        c.opaque?.dispose();
        c.water?.dispose();
        c.glass?.dispose();
        c.emissive?.dispose();
      }
      propsGeom.pine.dispose();
      propsGeom.oak.dispose();
      propsGeom.shrub.dispose();
      propsGeom.rock.dispose();
      propsGeom.boatOpaque.dispose();
      propsGeom.boatLight?.dispose();
      sprayGeom.dispose();
      fireflyGeom.dispose();
      materials.opaque.dispose();
      materials.propMat.dispose();
      materials.water.dispose();
      materials.glass.dispose();
      materials.emissive.dispose();
      materials.spray.dispose();
      materials.firefly.dispose();
    };
  }, [meshed, propsGeom, sprayGeom, fireflyGeom, materials]);

  const pineRef = useRef<THREE.InstancedMesh>(null);
  const oakRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const boatRef = useRef<THREE.Group>(null);
  const sprayRef = useRef<THREE.InstancedMesh>(null);
  const fireflyRef = useRef<THREE.InstancedMesh>(null);

  const visibleAnchors = useMemo(() => {
    const take = <T,>(arr: T[], ratio: number) =>
      arr.slice(0, Math.max(1, Math.round(arr.length * ratio)));
    return {
      pine: take(world.treeAnchors.pine, quality.treeDensity),
      oak: take(world.treeAnchors.oak, quality.treeDensity),
      shrub: take(world.treeAnchors.shrub, quality.treeDensity),
      rock: take(world.rockAnchors, quality.rockDensity),
    };
  }, [world, quality.treeDensity, quality.rockDensity]);

  useEffect(() => {
    applyInstances(pineRef.current, visibleAnchors.pine);
    applyInstances(oakRef.current, visibleAnchors.oak);
    applyInstances(shrubRef.current, visibleAnchors.shrub);
    applyInstances(rockRef.current, visibleAnchors.rock);
  }, [visibleAnchors]);

  const spraySeeds = useMemo(() => {
    const pts = world.waterfallParticles;
    const out: { x: number; y: number; z: number; phase: number }[] = [];
    pts.forEach((p, idx) => {
      for (let k = 0; k < 2; k++) {
        out.push({
          x: p[0] + (k === 0 ? -0.18 : 0.22),
          y: p[1],
          z: p[2],
          phase: idx * 0.21 + k * 0.48,
        });
      }
    });
    return out;
  }, [world.waterfallParticles]);

  const fireflySeeds = useMemo(() => {
    const bases: [number, number, number][] = [
      ...world.treeAnchors.oak.slice(0, 8).map((a) => a.position),
      ...world.treeAnchors.pine.slice(0, 6).map((a) => a.position),
    ];
    return bases.map((b, i) => ({
      base: [b[0], b[1] + 1.4, b[2]] as [number, number, number],
      phase: i * 1.15,
    }));
  }, [world.treeAnchors]);

  const animDummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (boatRef.current) {
      if (reducedMotion || !quality.enableWaterRipple) {
        boatRef.current.position.y = world.boatAnchor.position[1];
        boatRef.current.rotation.z = 0;
      } else {
        boatRef.current.position.y =
          world.boatAnchor.position[1] + Math.sin(t * 1.4) * 0.06;
        boatRef.current.rotation.z = Math.sin(t * 1.1) * 0.035;
      }
    }

    if (sprayRef.current && quality.enableWaterRipple && !reducedMotion) {
      spraySeeds.forEach((s, i) => {
        const cycle = (t * 1.25 + s.phase) % 1;
        animDummy.position.set(
          s.x + Math.sin(t * 4 + s.phase) * 0.06,
          s.y - cycle * 1.3,
          s.z + cycle * 0.35
        );
        animDummy.scale.setScalar(1 - cycle * 0.45);
        animDummy.updateMatrix();
        sprayRef.current!.setMatrixAt(i, animDummy.matrix);
      });
      sprayRef.current.instanceMatrix.needsUpdate = true;
    }

    if (
      fireflyRef.current &&
      preset.isDarkScene &&
      quality.enableNightParticles &&
      !reducedMotion
    ) {
      fireflySeeds.forEach((f, i) => {
        animDummy.position.set(
          f.base[0] + Math.sin(t * 0.7 + f.phase) * 0.45,
          f.base[1] + Math.cos(t * 1.1 + f.phase) * 0.25,
          f.base[2] + Math.cos(t * 0.8 + f.phase) * 0.45
        );
        animDummy.scale.setScalar(0.65 + Math.sin(t * 2.2 + f.phase) * 0.35);
        animDummy.updateMatrix();
        fireflyRef.current!.setMatrixAt(i, animDummy.matrix);
      });
      fireflyRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const seaPlaneY = (SEA_LEVEL + 0.86) * VOXEL_SIZE;

  return (
    <group>
      {/* Seamless extended outer ocean surrounding the expanded voxel island */}
      <mesh
        position={[0, seaPlaneY, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow={quality.shadows}
      >
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial
          color={preset.isDarkScene ? "#132934" : "#1E6B7E"}
          roughness={0.22}
          metalness={0.14}
        />
      </mesh>

      {/* Chunked merged voxel terrain, mountains, stream, dock & central residence */}
      {meshed.chunks.map((chunk) => (
        <group key={chunk.key}>
          {chunk.opaque && (
            <mesh
              geometry={chunk.opaque}
              material={materials.opaque}
              castShadow={quality.shadows}
              receiveShadow={quality.shadows}
            />
          )}
          {chunk.water && (
            <mesh
              geometry={chunk.water}
              material={materials.water}
              receiveShadow={quality.shadows}
            />
          )}
          {chunk.glass && (
            <mesh geometry={chunk.glass} material={materials.glass} />
          )}
          {chunk.emissive && (
            <mesh geometry={chunk.emissive} material={materials.emissive} />
          )}
        </group>
      ))}

      {/* Instanced Modular Voxel Trees, Shrubs & Coastal Rocks */}
      <instancedMesh
        ref={pineRef}
        args={[propsGeom.pine, materials.propMat, visibleAnchors.pine.length]}
        castShadow={quality.shadows}
        receiveShadow={quality.shadows}
      />
      <instancedMesh
        ref={oakRef}
        args={[propsGeom.oak, materials.propMat, visibleAnchors.oak.length]}
        castShadow={quality.shadows}
        receiveShadow={quality.shadows}
      />
      <instancedMesh
        ref={shrubRef}
        args={[propsGeom.shrub, materials.propMat, visibleAnchors.shrub.length]}
        castShadow={quality.shadows}
        receiveShadow={quality.shadows}
      />
      <instancedMesh
        ref={rockRef}
        args={[propsGeom.rock, materials.propMat, visibleAnchors.rock.length]}
        castShadow={quality.shadows}
        receiveShadow={quality.shadows}
      />

      {/* Moored Voxel Wooden Sailboat in Southeast Cove */}
      <group
        ref={boatRef}
        position={world.boatAnchor.position}
        rotation={[0, world.boatAnchor.rotationY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHarbor();
        }}
        onPointerOver={() => {
          setHoveredTarget("harbor");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredTarget(null);
          document.body.style.cursor = "auto";
        }}
      >
        <mesh
          geometry={propsGeom.boatOpaque}
          material={materials.propMat}
          castShadow={quality.shadows}
          receiveShadow={quality.shadows}
        />
        {propsGeom.boatLight && (
          <mesh geometry={propsGeom.boatLight} material={materials.emissive} />
        )}
      </group>

      {/* Waterfall animated voxel spray droplets */}
      {quality.enableWaterRipple && !reducedMotion && spraySeeds.length > 0 && (
        <instancedMesh
          ref={sprayRef}
          args={[sprayGeom, materials.spray, spraySeeds.length]}
        />
      )}

      {/* Night forest fireflies */}
      {preset.isDarkScene && quality.enableNightParticles && !reducedMotion && (
        <instancedMesh
          ref={fireflyRef}
          args={[fireflyGeom, materials.firefly, fireflySeeds.length]}
        />
      )}

      {/* Warm interior & dock point lights for cinematic dusk/night ambiance */}
      {qualityTier !== "low" && (
        <>
          <pointLight
            position={[
              world.landmarks.residenceCenter[0],
              5.9,
              world.landmarks.residenceCenter[2] + 0.5,
            ]}
            color="#FFC773"
            intensity={1.2 + preset.emissiveBoost * 5.2}
            distance={12}
            decay={2}
          />
          <pointLight
            position={[
              world.landmarks.residenceCenter[0] + 0.4,
              7.8,
              world.landmarks.residenceCenter[2] - 0.6,
            ]}
            color="#FFD591"
            intensity={0.9 + preset.emissiveBoost * 4.5}
            distance={10}
            decay={2}
          />
          <pointLight
            position={[
              world.landmarks.harborCenter[0] + 0.6,
              3.8,
              world.landmarks.harborCenter[2] + 1.2,
            ]}
            color="#FFB75E"
            intensity={0.6 + preset.emissiveBoost * 3.8}
            distance={9}
            decay={2}
          />
        </>
      )}

      {/* Invisible precise click/hover hit volumes for Central Residence & Harbor */}
      <mesh
        position={[
          world.landmarks.residenceCenter[0],
          6.0,
          world.landmarks.residenceCenter[2],
        ]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectResidence();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredTarget("residence");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredTarget(null);
          document.body.style.cursor = "auto";
        }}
      >
        <boxGeometry args={[7.2, 5.2, 6.2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh
        position={[
          world.landmarks.harborCenter[0],
          2.6,
          world.landmarks.harborCenter[2],
        ]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectHarbor();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredTarget("harbor");
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredTarget(null);
          document.body.style.cursor = "auto";
        }}
      >
        <boxGeometry args={[4.6, 2.2, 4.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Clean, non-intrusive DOM landmark pills in Overview mode */}
      {showLabels && (
        <>
          <Html
            center
            position={[
              world.landmarks.residenceCenter[0],
              10.6,
              world.landmarks.residenceCenter[2],
            ]}
            zIndexRange={[20, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectResidence();
              }}
              className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-left shadow-md backdrop-blur-md transition hover:-translate-y-0.5 ${
                hoveredTarget === "residence"
                  ? "border-[#263C32] bg-[#263C32] text-white"
                  : "border-[#D9D0BB] bg-white/92 text-[#202622]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                中央住宅 · 个人主岛
              </span>
            </button>
          </Html>

          <Html
            center
            position={[
              world.landmarks.harborCenter[0] + 0.8,
              4.3,
              world.landmarks.harborCenter[2] + 0.8,
            ]}
            zIndexRange={[18, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHarbor();
              }}
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-left shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 ${
                hoveredTarget === "harbor"
                  ? "border-[#A77D53] bg-[#A77D53] text-white"
                  : "border-[#D9D0BB] bg-white/90 text-[#202622]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A77D53]" />
                东南港湾 · 简历下载
              </span>
            </button>
          </Html>
        </>
      )}
    </group>
  );
}
