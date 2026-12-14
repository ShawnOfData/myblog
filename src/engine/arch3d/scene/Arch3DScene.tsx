"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Grid,
  Html,
  OrbitControls,
  QuadraticBezierLine,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type {
  ArchitectureSpec,
  MacroEdgeSpec,
  MacroModuleSpec,
  SubModuleSpec,
} from "@/schemas/architecture.schema";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";

function computeMidpoint(
  a: [number, number, number],
  b: [number, number, number],
  arcHeight = 0.65
): [number, number, number] {
  return [
    (a[0] + b[0]) / 2,
    Math.max(a[1], b[1]) + arcHeight,
    (a[2] + b[2]) / 2,
  ];
}

function FlowPulseDots({
  start,
  mid,
  end,
  color,
}: {
  start: [number, number, number];
  mid: [number, number, number];
  end: [number, number, number];
  color: string;
}) {
  const dot0 = useRef<THREE.Mesh>(null);
  const dot1 = useRef<THREE.Mesh>(null);

  const curve = useMemo(
    () =>
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...start),
        new THREE.Vector3(...mid),
        new THREE.Vector3(...end)
      ),
    [start, mid, end]
  );

  useFrame(({ clock }) => {
    const t0 = (clock.getElapsedTime() * 0.48) % 1;
    const t1 = (t0 + 0.5) % 1;
    if (dot0.current) {
      curve.getPoint(t0, dot0.current.position);
    }
    if (dot1.current) {
      curve.getPoint(t1, dot1.current.position);
    }
  });

  return (
    <group>
      <mesh ref={dot0}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={dot1}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function EdgeConnection({
  edge,
  fromMod,
  toMod,
  isActive,
  isDimmed,
}: {
  edge: MacroEdgeSpec;
  fromMod: MacroModuleSpec;
  toMod: MacroModuleSpec;
  isActive: boolean;
  isDimmed: boolean;
}) {
  const start = fromMod.position;
  const end = toMod.position;
  const mid = useMemo(
    () => computeMidpoint(start, end, edge.arcHeight ?? 0.65),
    [start, end, edge.arcHeight]
  );

  const activeColor =
    edge.kind === "fallback"
      ? "#D97706"
      : edge.kind === "index"
      ? "#059669"
      : "#2563EB";

  const strokeColor = isActive
    ? activeColor
    : isDimmed
    ? "#E2E8F0"
    : "#CBD5E1";

  return (
    <group>
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color={strokeColor}
        lineWidth={isActive ? 3.0 : 1.4}
        dashed={edge.kind === "index" && !isActive}
        dashScale={6}
        transparent
        opacity={isActive ? 0.95 : isDimmed ? 0.25 : 0.72}
      />
      {isActive && (
        <FlowPulseDots start={start} mid={mid} end={end} color={activeColor} />
      )}
    </group>
  );
}

function SubModuleNode({
  parent,
  sub,
  isSelected,
  isHighlightedByStep,
  onSelect,
}: {
  parent: MacroModuleSpec;
  sub: SubModuleSpec;
  isSelected: boolean;
  isHighlightedByStep: boolean;
  onSelect: () => void;
}) {
  const worldPos: [number, number, number] = [
    parent.position[0] + sub.offsetXYZ[0],
    parent.position[1] + sub.offsetXYZ[1],
    parent.position[2] + sub.offsetXYZ[2],
  ];
  const stemMid: [number, number, number] = [
    (parent.position[0] + worldPos[0]) / 2,
    parent.position[1] + sub.offsetXYZ[1] * 0.65,
    (parent.position[2] + worldPos[2]) / 2,
  ];
  const active = isSelected || isHighlightedByStep;

  return (
    <group>
      <QuadraticBezierLine
        start={parent.position}
        mid={stemMid}
        end={worldPos}
        color={active ? parent.accentColor : "#94A3B8"}
        lineWidth={active ? 2.4 : 1.3}
        transparent
        opacity={0.8}
      />
      <group position={worldPos}>
        <RoundedBox
          args={[1.38, 0.36, 0.86]}
          radius={0.08}
          smoothness={4}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshStandardMaterial
            color={active ? "#EFF6FF" : "#FFFFFF"}
            roughness={0.35}
            metalness={0.04}
          />
        </RoundedBox>
        <mesh position={[0, 0.185, 0]}>
          <boxGeometry args={[1.22, 0.025, 0.72]} />
          <meshBasicMaterial color={parent.accentColor} />
        </mesh>
        <Html center position={[0, 0.42, 0]} zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`group whitespace-nowrap rounded-lg border px-2.5 py-1 text-left shadow-sm transition-all ${
              active
                ? "border-blue-600 bg-white ring-2 ring-blue-500/20"
                : "border-slate-200/90 bg-white/95 hover:border-slate-400"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: parent.accentColor }}
              />
              <span className="text-[11px] font-semibold text-slate-800">
                {sub.name}
              </span>
            </div>
            {sub.metricBadge && (
              <div className="mt-0.5 text-[10px] font-medium text-slate-500">
                {sub.metricBadge}
              </div>
            )}
          </button>
        </Html>
      </group>
    </group>
  );
}

function MacroModuleBlock({
  mod,
  isExpanded,
  isDimmed,
  isStepActive,
  selectedSubId,
  stepHighlightSubIds,
}: {
  mod: MacroModuleSpec;
  isExpanded: boolean;
  isDimmed: boolean;
  isStepActive: boolean;
  selectedSubId: string | null;
  stepHighlightSubIds: string[];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { hoveredId, setHovered, focusMacro, selectSubModule } = useArchStore();
  const isHovered = hoveredId === mod.id;
  const emphasized = isExpanded || isStepActive || isHovered;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY =
      mod.position[1] + (isHovered || isExpanded ? 0.14 : isStepActive ? 0.08 : 0);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 10)
    );
  });

  return (
    <group>
      <group
        ref={groupRef}
        position={[mod.position[0], mod.position[1], mod.position[2]]}
      >
        <RoundedBox
          args={[2.3, 0.62, 1.46]}
          radius={0.11}
          smoothness={4}
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(mod.id);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            if (hoveredId === mod.id) setHovered(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            focusMacro(isExpanded ? null : mod.id);
          }}
        >
          <meshStandardMaterial
            color={emphasized ? "#FFFFFF" : "#F8FAFC"}
            roughness={0.32}
            metalness={0.03}
            transparent
            opacity={isDimmed ? 0.32 : 1}
          />
        </RoundedBox>

        {/* Top minimalist semantic color bar */}
        <mesh position={[0, 0.318, -0.58]}>
          <boxGeometry args={[2.02, 0.03, 0.12]} />
          <meshBasicMaterial
            color={mod.accentColor}
            transparent
            opacity={isDimmed ? 0.3 : 1}
          />
        </mesh>

        {/* Crisp HTML architectural label */}
        <Html center position={[0, 0.62, 0]} zIndexRange={[15, 0]}>
          <button
            type="button"
            onMouseEnter={() => setHovered(mod.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              focusMacro(isExpanded ? null : mod.id);
            }}
            className={`w-48 rounded-xl border px-3 py-2 text-left transition-all duration-200 ${
              isDimmed
                ? "border-slate-200/60 bg-white/55 opacity-45"
                : emphasized
                ? "border-slate-300 bg-white shadow-md ring-2 ring-slate-900/5"
                : "border-slate-200/90 bg-white/95 shadow-sm hover:border-slate-300 hover:shadow"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                style={{ backgroundColor: mod.accentColor }}
              >
                {mod.code}
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                {isExpanded ? "点击收起" : `${mod.subModules.length} 个子模块`}
              </span>
            </div>
            <div className="mt-1 text-xs font-bold leading-snug text-slate-900">
              {mod.name}
            </div>
            <div className="mt-0.5 truncate text-[10px] text-slate-500">
              {mod.subtitle}
            </div>
            {(isHovered || isExpanded || isStepActive) && !isDimmed && (
              <div className="mt-1.5 border-t border-slate-100 pt-1 text-[10px] font-medium text-blue-700">
                {mod.headlineMetric}
              </div>
            )}
          </button>
        </Html>
      </group>

      {/* Progressive Disclosure: Only expand child submodules when this macro module is clicked */}
      {isExpanded &&
        mod.subModules.map((sub) => (
          <SubModuleNode
            key={sub.id}
            parent={mod}
            sub={sub}
            isSelected={selectedSubId === sub.id}
            isHighlightedByStep={stepHighlightSubIds.includes(sub.id)}
            onSelect={() => selectSubModule(mod.id, sub.id)}
          />
        ))}
    </group>
  );
}

function CameraController({
  spec,
  expandedMacroId,
}: {
  spec: ArchitectureSpec;
  expandedMacroId: string | null;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredTarget = useMemo(() => {
    if (!expandedMacroId) return new THREE.Vector3(-0.6, 0.1, 0.7);
    const mod = spec.macroModules.find((m) => m.id === expandedMacroId);
    if (!mod) return new THREE.Vector3(-0.6, 0.1, 0.7);
    return new THREE.Vector3(
      mod.position[0],
      mod.position[1] + 0.85,
      mod.position[2]
    );
  }, [spec, expandedMacroId]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    controlsRef.current.target.lerp(desiredTarget, Math.min(1, delta * 5));
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      minDistance={5.5}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2.08}
      minPolarAngle={0.28}
      dampingFactor={0.08}
      enableDamping
    />
  );
}

export default function Arch3DScene({ spec }: { spec: ArchitectureSpec }) {
  const {
    expandedMacroId,
    selectedSubId,
    activeScenarioId,
    currentStepIndex,
    focusMacro,
  } = useArchStore();

  const currentStep = useMemo(() => {
    if (!activeScenarioId) return null;
    const sc = spec.scenarios.find((s) => s.id === activeScenarioId);
    return sc?.steps[currentStepIndex] ?? null;
  }, [spec, activeScenarioId, currentStepIndex]);

  const moduleMap = useMemo(() => {
    const map = new Map<string, MacroModuleSpec>();
    for (const m of spec.macroModules) map.set(m.id, m);
    return map;
  }, [spec]);

  return (
    <div className="relative h-full w-full bg-gradient-to-b from-slate-50 to-slate-100/70">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.8, 5.8, 11.2], fov: 40 }}
        onPointerMissed={() => {
          if (expandedMacroId) focusMacro(null);
        }}
      >
        <color attach="background" args={["#F8FAFC"]} />
        <ambientLight intensity={0.95} />
        <directionalLight
          position={[8, 14, 10]}
          intensity={1.05}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-8, 6, -6]} intensity={0.35} />

        {/* Subtle architectural drafting grid */}
        <Grid
          position={[0, -2.35, 0.8]}
          args={[22, 14]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#E2E8F0"
          sectionSize={4}
          sectionThickness={0.9}
          sectionColor="#CBD5E1"
          fadeDistance={24}
          fadeStrength={1}
          infiniteGrid={false}
        />

        <ContactShadows
          position={[0, -2.32, 0.8]}
          opacity={0.24}
          scale={20}
          blur={2.4}
          far={6}
        />

        {/* Edges between the 5 core macro modules */}
        {spec.edges.map((edge) => {
          const fromMod = moduleMap.get(edge.from);
          const toMod = moduleMap.get(edge.to);
          if (!fromMod || !toMod) return null;

          const activeByStep =
            currentStep?.activeEdgeIds.includes(edge.id) ?? false;
          const activeByExpand =
            expandedMacroId !== null &&
            (edge.from === expandedMacroId || edge.to === expandedMacroId);
          const isActive = activeByStep || activeByExpand;
          const isDimmed =
            (expandedMacroId !== null && !activeByExpand) ||
            (currentStep !== null && !activeByStep);

          return (
            <EdgeConnection
              key={edge.id}
              edge={edge}
              fromMod={fromMod}
              toMod={toMod}
              isActive={isActive}
              isDimmed={isDimmed}
            />
          );
        })}

        {/* 5 Clean Macro Modules (expanding submodules only when clicked) */}
        {spec.macroModules.map((mod) => {
          const isExpanded = expandedMacroId === mod.id;
          const isStepActive =
            currentStep?.activeMacroIds.includes(mod.id) ?? false;
          const isDimmed =
            (expandedMacroId !== null && !isExpanded) ||
            (currentStep !== null && !isStepActive);

          return (
            <MacroModuleBlock
              key={mod.id}
              mod={mod}
              isExpanded={isExpanded}
              isDimmed={isDimmed}
              isStepActive={isStepActive}
              selectedSubId={selectedSubId}
              stepHighlightSubIds={currentStep?.highlightSubIds ?? []}
            />
          );
        })}

        <CameraController spec={spec} expandedMacroId={expandedMacroId} />
      </Canvas>
    </div>
  );
}
