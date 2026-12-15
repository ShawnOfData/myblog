"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Html,
  Line,
  QuadraticBezierLine,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import type {
  ArchitectureSpec,
  MacroEdgeSpec,
  MacroModuleSpec,
  SubModuleSpec,
} from "@/schemas/architecture.schema";
import type {
  PortfolioProjectMeta,
  ProjectSlug,
} from "@/data/architectures";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";

function createRoundedSquareXZ(size: number, radius: number, segments = 8) {
  const half = size / 2;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const pts2d = shape.getPoints(segments);
  const perimeter3d: [number, number, number][] = pts2d.map((p) => [
    p.x,
    0.03,
    p.y,
  ]);
  if (perimeter3d.length > 0) perimeter3d.push([...perimeter3d[0]]);

  const geom = new THREE.ShapeGeometry(shape, segments);
  geom.rotateX(Math.PI / 2);
  return { geom, perimeter3d };
}

function SculptureMiniature({
  kind,
  accentColor,
}: {
  kind: MacroModuleSpec["figurineKind"];
  accentColor: string;
}) {
  if (kind === "console") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        <RoundedBox args={[0.68, 0.58, 0.16]} radius={0.04} smoothness={4} position={[0, 0.31, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.06} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.44, 0.03]} radius={0.02} position={[0, 0.32, 0.08]}>
          <meshStandardMaterial color="#064E3B" roughness={0.3} />
        </RoundedBox>
        <mesh position={[-0.14, 0.29, 0.105]}>
          <boxGeometry args={[0.07, 0.18, 0.02]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>
        <mesh position={[0, 0.34, 0.105]}>
          <boxGeometry args={[0.07, 0.28, 0.02]} />
          <meshBasicMaterial color="#A7F3D0" />
        </mesh>
        <mesh position={[0.14, 0.31, 0.105]}>
          <boxGeometry args={[0.07, 0.22, 0.02]} />
          <meshBasicMaterial color="#10B981" />
        </mesh>
      </group>
    );
  }
  if (kind === "chart") {
    const bars = [
      { x: -0.22, h: 0.26, color: "#334155" },
      { x: -0.07, h: 0.4, color: "#059669" },
      { x: 0.08, h: 0.54, color: "#10B981" },
      { x: 0.23, h: 0.68, color: accentColor },
    ];
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        {bars.map((b, i) => (
          <RoundedBox key={i} args={[0.11, b.h, 0.16]} radius={0.025} position={[b.x, b.h / 2 + 0.02, 0]} castShadow>
            <meshStandardMaterial color={b.color} roughness={0.25} metalness={0.08} />
          </RoundedBox>
        ))}
      </group>
    );
  }
  if (kind === "clipboard") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        <RoundedBox args={[0.56, 0.68, 0.13]} radius={0.04} smoothness={4} position={[0, 0.35, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.05} />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.09, 0.16]} radius={0.02} position={[0, 0.69, 0]}>
          <meshStandardMaterial color="#1E293B" roughness={0.35} />
        </RoundedBox>
        {[0.48, 0.35, 0.22].map((y, idx) => (
          <group key={idx}>
            <mesh position={[-0.15, y, 0.075]}>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshBasicMaterial color="#16A34A" />
            </mesh>
            <mesh position={[0.06, y, 0.072]}>
              <boxGeometry args={[0.24, 0.038, 0.015]} />
              <meshBasicMaterial color="#475569" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  if (kind === "vault") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        <RoundedBox args={[0.62, 0.08, 0.42]} radius={0.02} position={[0, 0.05, 0]} castShadow>
          <meshStandardMaterial color="#065F46" roughness={0.3} />
        </RoundedBox>
        {[-0.19, 0, 0.19].map((x, idx) => (
          <mesh key={idx} position={[x, 0.25, 0.04]} castShadow>
            <cylinderGeometry args={[0.048, 0.052, 0.32, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
          </mesh>
        ))}
        <mesh position={[0, 0.25, -0.08]} castShadow>
          <boxGeometry args={[0.48, 0.32, 0.1]} />
          <meshStandardMaterial color="#047857" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.44, 0.22, 4]} />
          <meshStandardMaterial color="#064E3B" roughness={0.3} />
        </mesh>
      </group>
    );
  }
  return (
    <group rotation={[0, Math.PI / 4, 0]}>
      <RoundedBox args={[0.64, 0.52, 0.14]} radius={0.04} smoothness={4} position={[0, 0.28, 0]} castShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[0.52, 0.38, 0.03]} radius={0.02} position={[0, 0.29, 0.068]}>
        <meshStandardMaterial color="#ECFDF5" roughness={0.3} />
      </RoundedBox>
      <mesh position={[-0.13, 0.22, 0.09]}>
        <boxGeometry args={[0.08, 0.12, 0.02]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>
      <mesh position={[0, 0.27, 0.09]}>
        <boxGeometry args={[0.08, 0.22, 0.02]} />
        <meshBasicMaterial color="#059669" />
      </mesh>
      <mesh position={[0.13, 0.33, 0.09]}>
        <boxGeometry args={[0.08, 0.32, 0.02]} />
        <meshBasicMaterial color="#047857" />
      </mesh>
    </group>
  );
}

function PulseBeads({
  curve,
  color,
  reducedMotion,
}: {
  curve: THREE.QuadraticBezierCurve3;
  color: string;
  reducedMotion: boolean;
}) {
  const b0 = useRef<THREE.Mesh>(null);
  const b1 = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t0 = reducedMotion ? 0.35 : (clock.getElapsedTime() * 0.44) % 1;
    const t1 = (t0 + 0.5) % 1;
    if (b0.current) curve.getPoint(t0, b0.current.position);
    if (b1.current) curve.getPoint(t1, b1.current.position);
  });
  return (
    <group>
      <mesh ref={b0}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={b1}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function ClusterEdge({
  edge,
  fromMod,
  toMod,
  hasReverse,
  isFocusedIsland,
  isActive,
  isDimmed,
  reducedMotion,
}: {
  edge: MacroEdgeSpec;
  fromMod: MacroModuleSpec;
  toMod: MacroModuleSpec;
  hasReverse: boolean;
  isFocusedIsland: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
}) {
  const { start, mid, end, labelPos, arrowQuat, curve } = useMemo(() => {
    const pA = new THREE.Vector3(...fromMod.position);
    const pB = new THREE.Vector3(...toMod.position);
    const dir = pB.clone().sub(pA);
    const len = dir.length();
    const unit = dir.clone().normalize();
    const perp = new THREE.Vector3(-unit.z, 0, unit.x);
    const lateral = hasReverse ? 0.44 : 0;
    const trim = Math.min(1.74, len * 0.31);

    const sVec = pA.clone().addScaledVector(unit, trim).addScaledVector(perp, lateral);
    const eVec = pB.clone().addScaledVector(unit, -trim - 0.14).addScaledVector(perp, lateral);
    sVec.y = 0.06;
    eVec.y = 0.06;

    const isXAxisEdge = !hasReverse && Math.abs(unit.x) > 0.8 && Math.abs(unit.z) < 0.25;
    const curvature = hasReverse ? 0.32 : isXAxisEdge ? -2.25 : 0.14;
    const mVec = sVec.clone().add(eVec).multiplyScalar(0.5).addScaledVector(perp, curvature);
    mVec.y = 0.07;

    const bezier = new THREE.QuadraticBezierCurve3(sVec, mVec, eVec);
    const lVec = bezier.getPoint(hasReverse ? 0.36 : isXAxisEdge ? 0.64 : 0.5);
    const tangent = bezier.getTangent(0.98).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);

    return {
      start: [sVec.x, sVec.y, sVec.z] as [number, number, number],
      mid: [mVec.x, mVec.y, mVec.z] as [number, number, number],
      end: [eVec.x, eVec.y, eVec.z] as [number, number, number],
      labelPos: [lVec.x, 0.14, lVec.z] as [number, number, number],
      arrowQuat: quat,
      curve: bezier,
    };
  }, [fromMod.position, toMod.position, hasReverse]);

  const baseColor =
    edge.kind === "fallback" ? "#EA580C" : edge.kind === "index" ? "#2563EB" : "#15803D";
  const strokeColor = isDimmed ? "#D6D3CD" : baseColor;

  return (
    <group>
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color={strokeColor}
        lineWidth={isActive ? 2.6 : 1.65}
        dashed={edge.kind !== "primary"}
        dashScale={5}
        dashSize={0.22}
        gapSize={0.14}
        transparent
        opacity={isDimmed ? 0.25 : isFocusedIsland ? 0.9 : 0.55}
      />
      <mesh position={end} quaternion={arrowQuat}>
        <coneGeometry args={[0.1, 0.24, 12]} />
        <meshBasicMaterial color={strokeColor} transparent opacity={isDimmed ? 0.25 : 0.9} />
      </mesh>
      {isFocusedIsland && !isDimmed && (
        <Html center position={labelPos} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none whitespace-nowrap rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
              isActive
                ? "border-stone-800 bg-stone-900 text-white shadow-sm"
                : "border-stone-200/95 bg-white/95 text-stone-600"
            }`}
          >
            {edge.label}
          </div>
        </Html>
      )}
      {isFocusedIsland && isActive && (
        <PulseBeads curve={curve} color={baseColor} reducedMotion={reducedMotion} />
      )}
    </group>
  );
}

function SatelliteNode({
  parent,
  sub,
  index,
  total,
  isSelected,
  onSelect,
}: {
  parent: MacroModuleSpec;
  sub: SubModuleSpec;
  index: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const col = total <= 3 ? index - (total - 1) / 2 : (index % 2) - 0.5;
  const row = total <= 3 ? index % 2 : Math.floor(index / 2);
  const uDist = col * (total <= 3 ? 2.75 : 4.2);
  const vStep = 1.45 + row * 1.5;
  const worldPos: [number, number, number] = [
    parent.position[0] + uDist * 0.707 - vStep * 0.45,
    1.05 + row * 0.92,
    parent.position[2] - uDist * 0.707 - vStep * 0.45,
  ];
  const stemStart: [number, number, number] = [
    parent.position[0] - 0.4,
    0.36,
    parent.position[2] + 0.4,
  ];
  const stemMid: [number, number, number] = [
    (stemStart[0] + worldPos[0]) / 2,
    worldPos[1] + 0.35,
    (stemStart[2] + worldPos[2]) / 2,
  ];

  return (
    <group>
      <QuadraticBezierLine
        start={stemStart}
        mid={stemMid}
        end={worldPos}
        color={isSelected ? parent.accentColor : "#94A3B8"}
        lineWidth={isSelected ? 2.1 : 1.25}
        dashed
        dashScale={6}
      />
      <group position={worldPos}>
        <RoundedBox
          args={[0.7, 0.16, 0.7]}
          radius={0.05}
          smoothness={4}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshStandardMaterial color={isSelected ? "#FFFFFF" : "#F8FAFC"} roughness={0.28} />
        </RoundedBox>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.15, 0.17, 0.08, 16]} />
          <meshStandardMaterial color={parent.accentColor} roughness={0.3} />
        </mesh>
        <Html center position={[0, 0.36, 0]} zIndexRange={[25, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-left transition ${
              isSelected
                ? "border-stone-900 bg-stone-900 text-white shadow-md"
                : "border-stone-200 bg-white/95 text-stone-800 shadow-sm hover:border-stone-400"
            }`}
          >
            <div className="text-[11px] font-semibold leading-tight">{sub.name}</div>
            {sub.metricBadge && (
              <div className={`text-[9.5px] font-medium ${isSelected ? "text-emerald-300" : "text-stone-500"}`}>
                {sub.metricBadge}
              </div>
            )}
          </button>
        </Html>
      </group>
    </group>
  );
}

export function IsometricProjectCluster({
  spec,
  origin,
  islandTitle,
  islandSubtitle,
  islandTint,
  islandBorder,
  isFocusedIsland,
  isWorldOverview,
  onSelectIsland,
  projects,
  onSelectProject,
  reducedMotion = false,
  isDarkScene = false,
}: {
  spec: ArchitectureSpec;
  origin: [number, number, number];
  islandTitle: string;
  islandSubtitle: string;
  islandTint: string;
  islandBorder: string;
  isFocusedIsland: boolean;
  isWorldOverview: boolean;
  onSelectIsland: () => void;
  projects?: PortfolioProjectMeta[];
  onSelectProject?: (slug: ProjectSlug) => void;
  reducedMotion?: boolean;
  isDarkScene?: boolean;
}) {
  const {
    expandedMacroId,
    selectedSubId,
    activeInsightId,
    activeScenarioId,
    currentStepIndex,
    hoveredId,
    showZones,
    setHovered,
    focusMacro,
    selectSubModule,
  } = useArchStore();

  const stageRef = useRef<THREE.Group>(null);
  const swapLiftRef = useRef(0);

  useEffect(() => {
    swapLiftRef.current = reducedMotion ? 0 : -0.32;
  }, [spec.slug, reducedMotion]);

  useFrame((_, delta) => {
    if (!stageRef.current) return;
    if (reducedMotion) {
      stageRef.current.position.y = 0;
      swapLiftRef.current = 0;
      return;
    }
    if (Math.abs(swapLiftRef.current) > 0.002) {
      swapLiftRef.current = THREE.MathUtils.lerp(
        swapLiftRef.current,
        0,
        Math.min(1, delta * 7.5)
      );
      stageRef.current.position.y = swapLiftRef.current;
    } else if (stageRef.current.position.y !== 0) {
      stageRef.current.position.y = 0;
    }
  });

  const { geom: islandBaseGeom, perimeter3d: islandPerimeter } = useMemo(
    () => createRoundedSquareXZ(16.4, 1.35, 10),
    []
  );
  const { geom: diamondGeom, perimeter3d: diamondPerimeter } = useMemo(
    () => createRoundedSquareXZ(3.12, 0.38, 10),
    []
  );

  useEffect(() => {
    return () => {
      islandBaseGeom.dispose();
      diamondGeom.dispose();
    };
  }, [islandBaseGeom, diamondGeom]);

  const currentStep = useMemo(() => {
    if (!isFocusedIsland || !activeScenarioId) return null;
    const sc = spec.scenarios.find((s) => s.id === activeScenarioId);
    return sc?.steps[currentStepIndex] ?? null;
  }, [isFocusedIsland, spec, activeScenarioId, currentStepIndex]);

  const activeInsight = useMemo(() => {
    if (!isFocusedIsland || !activeInsightId) return null;
    return spec.insights.find((i) => i.id === activeInsightId) ?? null;
  }, [isFocusedIsland, spec, activeInsightId]);

  const moduleMap = useMemo(() => {
    const map = new Map<string, MacroModuleSpec>();
    for (const m of spec.macroModules) map.set(m.id, m);
    return map;
  }, [spec]);

  const edgeReverseSet = useMemo(() => {
    const keys = new Set(spec.edges.map((e) => `${e.from}->${e.to}`));
    const rev = new Set<string>();
    for (const e of spec.edges) {
      if (keys.has(`${e.to}->${e.from}`)) rev.add(e.id);
    }
    return rev;
  }, [spec.edges]);

  return (
    <group position={origin} scale={0.88}>
      {/* Elevated Island Architectural Slab */}
      <RoundedBox
        args={[16.8, 0.38, 16.8]}
        radius={0.18}
        smoothness={4}
        position={[0, -0.22, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!isFocusedIsland) {
            onSelectIsland();
          } else if (expandedMacroId) {
            focusMacro(null);
          }
        }}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </RoundedBox>

      {/* Soft Tinted Campus Ground Pad */}
      <mesh geometry={islandBaseGeom} position={[0, -0.015, 0]}>
        <meshBasicMaterial color={islandTint} transparent opacity={0.42} side={THREE.DoubleSide} />
      </mesh>
      <Line
        points={islandPerimeter}
        color={islandBorder}
        lineWidth={isFocusedIsland ? 1.8 : 1.2}
        dashed
        dashSize={0.35}
        gapSize={0.22}
        transparent
        opacity={0.7}
      />

      {/* Semantic Zoom: In World Overview show ONE bold clean Portfolio Landmark Card */}
      {isWorldOverview && (
        <Html center position={[0, 2.35, 0]} zIndexRange={[20, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelectIsland();
            }}
            className="group cursor-pointer whitespace-nowrap rounded-2xl border border-[#E5E2DA] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: islandBorder }}
                />
                <span className="text-xs font-extrabold text-stone-900">
                  {islandTitle}
                </span>
              </div>
              {projects && projects.length > 1 && (
                <span className="rounded-full bg-[#F3F1EC] px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                  {projects.length} 个项目
                </span>
              )}
            </div>
            <div className="mt-0.5 text-[11px] text-stone-500">
              {islandSubtitle}
            </div>
            {projects && projects.length > 1 && onSelectProject && (
              <div className="mt-2 flex items-center gap-1.5 border-t border-[#EFECE6] pt-2">
                {projects.map((p) => {
                  const isCurrent = p.slug === spec.slug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProject(p.slug);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold transition ${
                        isCurrent
                          ? "border-stone-800 bg-stone-900 text-white"
                          : "border-[#E5E2DA] bg-[#FAF9F5] text-stone-700 hover:border-stone-400 hover:bg-white"
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: isCurrent ? "#FFFFFF" : p.accent }}
                      />
                      {p.pillLabel}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Html>
      )}

      {/* Tactile 3D Exhibit Selector Plinth on Front Apex of the Portfolio Slab */}
      {projects && projects.length > 1 && onSelectProject && (
        <group position={[5.35, 0.02, 5.35]} rotation={[0, Math.PI / 4, 0]}>
          <RoundedBox
            args={[projects.length * 1.15 + 0.55, 0.14, 1.05]}
            radius={0.05}
            smoothness={4}
            position={[0, 0.07, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.04} />
          </RoundedBox>
          {projects.map((p, idx) => {
            const isActive = p.slug === spec.slug;
            const xOffset = (idx - (projects.length - 1) / 2) * 1.12;
            return (
              <group
                key={p.slug}
                position={[xOffset, isActive ? 0.2 : 0.14, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProject(p.slug);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = "auto";
                }}
              >
                <RoundedBox args={[0.88, 0.16, 0.68]} radius={0.04} smoothness={4} castShadow>
                  <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.05} />
                </RoundedBox>
                <RoundedBox args={[0.72, 0.05, 0.52]} radius={0.02} position={[0, 0.095, 0]}>
                  <meshStandardMaterial
                    color={p.accent}
                    roughness={0.32}
                    emissive={p.accent}
                    emissiveIntensity={isActive ? 0.3 : 0}
                  />
                </RoundedBox>
              </group>
            );
          })}
        </group>
      )}

      <group ref={stageRef}>
      {/* Edges */}
      {spec.edges.map((edge) => {
        const fromMod = moduleMap.get(edge.from);
        const toMod = moduleMap.get(edge.to);
        if (!fromMod || !toMod) return null;

        const activeByStep = currentStep?.activeEdgeIds.includes(edge.id) ?? false;
        const activeByInsight = activeInsight?.relatedEdgeIds?.includes(edge.id) ?? false;
        const activeByExpand =
          isFocusedIsland &&
          !activeInsight &&
          expandedMacroId !== null &&
          (edge.from === expandedMacroId || edge.to === expandedMacroId);

        const isActive = activeByStep || activeByInsight || activeByExpand;
        const isDimmed =
          isFocusedIsland &&
          ((currentStep !== null && !activeByStep) ||
            (activeInsight !== null && !activeByInsight) ||
            (!activeInsight && expandedMacroId !== null && !activeByExpand));

        return (
          <ClusterEdge
            key={edge.id}
            edge={edge}
            fromMod={fromMod}
            toMod={toMod}
            hasReverse={edgeReverseSet.has(edge.id)}
            isFocusedIsland={isFocusedIsland}
            isActive={isActive}
            isDimmed={isDimmed}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* 5 Isometric Diamonds */}
      {spec.macroModules.map((mod) => {
        const isExpanded = isFocusedIsland && expandedMacroId === mod.id;
        const isStepActive = currentStep?.activeMacroIds.includes(mod.id) ?? false;
        const isDimmed =
          isFocusedIsland &&
          ((currentStep !== null && !isStepActive) ||
            (expandedMacroId !== null && !isExpanded));
        const isHovered = isFocusedIsland && hoveredId === mod.id;
        const emphasized = isExpanded || isStepActive || isHovered;

        const handleClick = () => {
          if (!isFocusedIsland) {
            onSelectIsland();
            return;
          }
          focusMacro(isExpanded ? null : mod.id);
        };

        return (
          <group key={mod.id} position={mod.position}>
            {showZones && (
              <group>
                <mesh
                  geometry={diamondGeom}
                  position={[0, 0.02, 0]}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    if (isFocusedIsland) setHovered(mod.id);
                    document.body.style.cursor = "pointer";
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    if (hoveredId === mod.id) setHovered(null);
                    document.body.style.cursor = "auto";
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                >
                  <meshBasicMaterial
                    color={mod.zoneFill}
                    transparent
                    opacity={isDimmed ? 0.25 : emphasized ? 0.96 : 0.85}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <Line
                  points={diamondPerimeter}
                  color={mod.zoneBorder}
                  lineWidth={emphasized ? 2.1 : 1.4}
                  dashed
                  dashSize={0.15}
                  gapSize={0.11}
                  transparent
                  opacity={isDimmed ? 0.25 : 0.88}
                />
              </group>
            )}

            {/* Two-Tier Porcelain Pedestal + 3D Sculpture */}
            <group
              position={[-0.64, emphasized ? 0.1 : 0.02, 0.64]}
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
            >
              <RoundedBox args={[1.14, 0.13, 1.14]} radius={0.05} smoothness={4} position={[0, 0.065, 0]} castShadow>
                <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.06} transparent opacity={isDimmed ? 0.35 : 1} />
              </RoundedBox>
              <RoundedBox args={[0.98, 0.055, 0.98]} radius={0.03} position={[0, 0.155, 0]}>
                <meshStandardMaterial color={mod.accentColor} roughness={0.3} transparent opacity={isDimmed ? 0.35 : 1} />
              </RoundedBox>
              <RoundedBox args={[0.88, 0.09, 0.88]} radius={0.04} smoothness={4} position={[0, 0.22, 0]} castShadow>
                <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.06} transparent opacity={isDimmed ? 0.35 : 1} />
              </RoundedBox>
              <group position={[0, 0.26, 0]}>
                <SculptureMiniature kind={mod.figurineKind} accentColor={mod.accentColor} />
              </group>
            </group>

            {/* Semantic Zoom: Only show diamond typography when zoomed into this island */}
            {isFocusedIsland && (
              <Html position={[-0.04, 0.36, 0.04]} zIndexRange={[15, 0]}>
                <button
                  type="button"
                  onMouseEnter={() => setHovered(mod.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                  className={`text-left transition-opacity ${isDimmed ? "opacity-35" : "opacity-100"}`}
                >
                  <div
                    className={`whitespace-nowrap text-[13px] font-bold leading-tight ${
                      isDarkScene ? "text-stone-900 drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]" : "text-stone-900"
                    }`}
                  >
                    {mod.name}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-stone-200/80 bg-white/95 px-2 py-0.5 text-[10.5px] font-semibold text-stone-700">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: mod.accentColor }} />
                    {mod.gradeBadge}
                  </div>
                </button>
              </Html>
            )}

            {/* Expanded Satellite Submodules */}
            {isExpanded &&
              mod.subModules.map((sub, idx) => (
                <SatelliteNode
                  key={sub.id}
                  parent={mod}
                  sub={sub}
                  index={idx}
                  total={mod.subModules.length}
                  isSelected={selectedSubId === sub.id}
                  onSelect={() => selectSubModule(mod.id, sub.id)}
                />
              ))}
          </group>
        );
      })}
      </group>
    </group>
  );
}
