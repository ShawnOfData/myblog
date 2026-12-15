"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import { useWorldStore } from "@/engine/archipelago/useWorldStore";
import { computeCameraTarget } from "@/engine/archipelago/cameraMachine";
import {
  ENVIRONMENT_PRESETS,
  QUALITY_CONFIGS,
  type EnvironmentPresetId,
} from "@/engine/archipelago/environmentPresets";
import { VoxelMainIsland } from "@/engine/voxel/VoxelMainIsland";

export interface ArchipelagoPostSummary {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readingMinutes: number;
  relatedArchNode?: string;
  relatedScenario?: string;
  content: string;
}

/** Smooth Environment Lighting & Fog Rig (Dawn / Day / Sunset / Night) */
function DynamicEnvironmentRig({
  presetId,
  qualityTier,
  reducedMotion,
}: {
  presetId: EnvironmentPresetId;
  qualityTier: "high" | "medium" | "low";
  reducedMotion: boolean;
}) {
  const preset = ENVIRONMENT_PRESETS[presetId];
  const quality = QUALITY_CONFIGS[qualityTier];

  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const desiredBg = useMemo(
    () => new THREE.Color(preset.background),
    [preset.background]
  );
  const desiredFog = useMemo(
    () => new THREE.Color(preset.fogColor),
    [preset.fogColor]
  );
  const desiredAmb = useMemo(
    () => new THREE.Color(preset.ambientColor),
    [preset.ambientColor]
  );
  const desiredDirColor = useMemo(
    () => new THREE.Color(preset.directionalColor),
    [preset.directionalColor]
  );
  const desiredFillColor = useMemo(
    () => new THREE.Color(preset.fillColor),
    [preset.fillColor]
  );
  const desiredDirPos = useMemo(
    () => new THREE.Vector3(...preset.directionalPosition),
    [preset.directionalPosition]
  );

  const fogNear = preset.fogNear + 48;
  const fogFar = preset.fogFar + 115;

  useFrame((_, delta) => {
    const step = reducedMotion ? 1 : Math.min(1, delta * 3.5);
    if (bgRef.current) bgRef.current.lerp(desiredBg, step);
    if (fogRef.current) {
      fogRef.current.color.lerp(desiredFog, step);
      fogRef.current.near = THREE.MathUtils.lerp(
        fogRef.current.near,
        fogNear,
        step
      );
      fogRef.current.far = THREE.MathUtils.lerp(
        fogRef.current.far,
        fogFar,
        step
      );
    }
    if (ambientRef.current) {
      ambientRef.current.color.lerp(desiredAmb, step);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        preset.ambientIntensity,
        step
      );
    }
    if (dirRef.current) {
      dirRef.current.color.lerp(desiredDirColor, step);
      dirRef.current.intensity = THREE.MathUtils.lerp(
        dirRef.current.intensity,
        preset.directionalIntensity,
        step
      );
      dirRef.current.position.lerp(desiredDirPos, step);
    }
    if (fillRef.current) {
      fillRef.current.color.lerp(desiredFillColor, step);
      fillRef.current.intensity = THREE.MathUtils.lerp(
        fillRef.current.intensity,
        preset.fillIntensity,
        step
      );
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={[preset.background]} />
      <fog ref={fogRef} attach="fog" args={[preset.fogColor, fogNear, fogFar]} />

      {quality.envResolution > 0 && (
        <Environment
          resolution={quality.envResolution}
          frames={1}
          key={preset.id}
        >
          <Lightformer
            form="rect"
            intensity={preset.isDarkScene ? 0.65 : 1.45}
            position={[0, 14, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[28, 28, 1]}
            color={preset.lightformers[0]}
          />
          <Lightformer
            form="rect"
            intensity={preset.isDarkScene ? 0.85 : 0.9}
            position={[18, 8, 14]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[16, 10, 1]}
            color={preset.lightformers[1]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            position={[-16, 8, -14]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[16, 10, 1]}
            color={preset.lightformers[2]}
          />
        </Environment>
      )}

      <ambientLight
        ref={ambientRef}
        color={preset.ambientColor}
        intensity={preset.ambientIntensity}
      />
      <directionalLight
        ref={dirRef}
        position={preset.directionalPosition}
        color={preset.directionalColor}
        intensity={preset.directionalIntensity}
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={1}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight
        ref={fillRef}
        position={[-18, 14, -18]}
        color={preset.fillColor}
        intensity={preset.fillIntensity}
      />
    </>
  );
}

/** Single Centralized Camera Controller — enforces user priority & state machine */
function IslandCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  const activeIsland = useWorldStore((s) => s.activeIsland);
  const activeProjectSlug = useWorldStore((s) => s.activeProjectSlug);
  const scenicView = useWorldStore((s) => s.scenicView);
  const cameraMode = useWorldStore((s) => s.cameraMode);
  const cameraRequestId = useWorldStore((s) => s.cameraRequestId);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const skipIntro = useWorldStore((s) => s.skipIntro);
  const completeIntro = useWorldStore((s) => s.completeIntro);
  const setCameraMode = useWorldStore((s) => s.setCameraMode);

  const expandedMacroId = useArchStore((s) => s.expandedMacroId);

  const isAutoTransitioningRef = useRef(true);
  const userHasTakenOverRef = useRef(false);

  const { targetVec, targetZoom } = useMemo(() => {
    const computed = computeCameraTarget({
      activeIsland,
      activeProjectSlug,
      expandedMacroId,
      cameraMode,
      scenicView,
      width: size.width,
      height: size.height,
    });
    return {
      targetVec: new THREE.Vector3(...computed.target),
      targetZoom: computed.zoom,
    };
  }, [
    activeIsland,
    activeProjectSlug,
    expandedMacroId,
    cameraMode,
    scenicView,
    size.width,
    size.height,
  ]);

  useEffect(() => {
    userHasTakenOverRef.current = false;
    isAutoTransitioningRef.current = true;
  }, [cameraRequestId, expandedMacroId, activeIsland, activeProjectSlug, scenicView]);

  useEffect(() => {
    if (cameraMode !== "intro") return;
    if (reducedMotion) {
      completeIntro();
      return;
    }
    const timer = window.setTimeout(() => {
      completeIntro();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [cameraMode, reducedMotion, completeIntro]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (!isAutoTransitioningRef.current || userHasTakenOverRef.current) {
      controlsRef.current.update();
      return;
    }

    const step = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    controlsRef.current.target.lerp(targetVec, step);
    controlsRef.current.update();

    let zoomDone = true;
    if (camera instanceof THREE.OrthographicCamera) {
      const nextZoom = reducedMotion
        ? targetZoom
        : THREE.MathUtils.lerp(camera.zoom, targetZoom, step);
      if (Math.abs(nextZoom - camera.zoom) > 0.01) {
        camera.zoom = nextZoom;
        camera.updateProjectionMatrix();
        zoomDone = Math.abs(targetZoom - nextZoom) < 0.05;
      }
    }

    const dist = controlsRef.current.target.distanceTo(targetVec);
    if (dist < 0.03 && zoomDone) {
      controlsRef.current.target.copy(targetVec);
      controlsRef.current.update();
      isAutoTransitioningRef.current = false;
      if (cameraMode === "return") {
        setCameraMode("overview");
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      minZoom={10}
      maxZoom={95}
      maxPolarAngle={Math.PI / 2.12}
      minPolarAngle={0.28}
      dampingFactor={0.08}
      enableDamping={!reducedMotion}
      onStart={() => {
        userHasTakenOverRef.current = true;
        isAutoTransitioningRef.current = false;
        if (cameraMode === "intro") {
          skipIntro();
        }
      }}
    />
  );
}

export default function ArchipelagoCanvas({
  posts: _posts,
}: {
  posts: ArchipelagoPostSummary[];
}) {
  const {
    activeIsland,
    scenicView,
    resumeDrawerOpen,
    activePostSlug,
    environmentPreset,
    qualityTier,
    reducedMotion,
    flyToIsland,
    setResumeDrawerOpen,
    reportSceneError,
  } = useWorldStore();

  const preset = ENVIRONMENT_PRESETS[environmentPreset];
  const quality = QUALITY_CONFIGS[qualityTier];

  const showLabels =
    activeIsland === "world" &&
    scenicView === "overview" &&
    !resumeDrawerOpen &&
    !activePostSlug;

  return (
    <div
      className="h-full w-full transition-colors duration-500"
      style={{ backgroundColor: preset.background }}
    >
      <Canvas
        orthographic
        shadows={quality.shadows}
        dpr={quality.dpr}
        camera={{ position: [56, 29, 56], zoom: 16.5, near: -200, far: 360 }}
        onCreated={({ gl }) => {
          const canvasEl = gl.domElement;
          const handleContextLost = (e: Event) => {
            e.preventDefault();
            reportSceneError("WebGL 上下文意外中断");
          };
          canvasEl.addEventListener("webglcontextlost", handleContextLost, false);
        }}
      >
        <DynamicEnvironmentRig
          presetId={environmentPreset}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
        />

        <VoxelMainIsland
          presetId={environmentPreset}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
          showLabels={showLabels}
          onSelectResidence={() => flyToIsland("hub")}
          onSelectHarbor={() => setResumeDrawerOpen(true)}
        />

        <IslandCameraRig />
      </Canvas>
    </div>
  );
}
