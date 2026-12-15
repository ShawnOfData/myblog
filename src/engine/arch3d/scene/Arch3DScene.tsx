"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Html,
  Line,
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

/**
 * Generates a rounded 2D square shape and matching perimeter points on the XZ plane.
 * Under an isometric camera from (+D, +H, +D), an axis-aligned square in (X, Z)
 * projects onto screen space as a crisp 30-degree isometric diamond (Comper style).
 */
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
    0.025,
    p.y,
  ]);
  if (perimeter3d.length > 0) {
    perimeter3d.push([...perimeter3d[0]]);
  }

  const geom = new THREE.ShapeGeometry(shape, segments);
  geom.rotateX(Math.PI / 2);
  return { geom, perimeter3d };
}

function IsometricSculpture({
  kind,
  accentColor,
}: {
  kind: MacroModuleSpec["figurineKind"];
  accentColor: string;
}) {
  // Orient miniature facing the isometric camera (+X, +Z) -> rotateY(Math.PI / 4)
  if (kind === "console") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        {/* Bevelled monitor housing */}
        <RoundedBox
          args={[0.68, 0.58, 0.16]}
          radius={0.04}
          smoothness={4}
          position={[0, 0.31, 0]}
          castShadow
        >
          <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
        </RoundedBox>
        {/* Dark emerald screen face */}
        <RoundedBox
          args={[0.56, 0.44, 0.03]}
          radius={0.02}
          position={[0, 0.32, 0.08]}
        >
          <meshStandardMaterial color="#064E3B" roughness={0.35} />
        </RoundedBox>
        {/* 3 vertical glowing candlestick signal bars */}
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
    const bars: { x: number; h: number; color: string }[] = [
      { x: -0.22, h: 0.26, color: "#1E293B" },
      { x: -0.07, h: 0.4, color: "#059669" },
      { x: 0.08, h: 0.54, color: "#10B981" },
      { x: 0.23, h: 0.68, color: accentColor },
    ];
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        {bars.map((b, i) => (
          <RoundedBox
            key={i}
            args={[0.11, b.h, 0.16]}
            radius={0.025}
            position={[b.x, b.h / 2 + 0.02, 0]}
            castShadow
          >
            <meshStandardMaterial color={b.color} roughness={0.3} />
          </RoundedBox>
        ))}
      </group>
    );
  }

  if (kind === "clipboard") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        <RoundedBox
          args={[0.56, 0.68, 0.13]}
          radius={0.04}
          smoothness={4}
          position={[0, 0.35, 0]}
          castShadow
        >
          <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
        </RoundedBox>
        {/* Top dark clip */}
        <RoundedBox
          args={[0.24, 0.09, 0.16]}
          radius={0.02}
          position={[0, 0.69, 0]}
        >
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </RoundedBox>
        {/* Checklist rows */}
        {[0.48, 0.35, 0.22].map((y, idx) => (
          <group key={idx}>
            <mesh position={[-0.15, y, 0.075]}>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshBasicMaterial color="#16A34A" />
            </mesh>
            <mesh position={[0.06, y, 0.072]}>
              <boxGeometry args={[0.24, 0.038, 0.015]} />
              <meshBasicMaterial color="#334155" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (kind === "vault") {
    return (
      <group rotation={[0, Math.PI / 4, 0]}>
        {/* Temple step base */}
        <RoundedBox
          args={[0.62, 0.08, 0.42]}
          radius={0.02}
          position={[0, 0.05, 0]}
          castShadow
        >
          <meshStandardMaterial color="#065F46" roughness={0.35} />
        </RoundedBox>
        {/* 3 classical pillars */}
        {[-0.19, 0, 0.19].map((x, idx) => (
          <mesh key={idx} position={[x, 0.25, 0.04]} castShadow>
            <cylinderGeometry args={[0.048, 0.052, 0.32, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
        ))}
        {/* Back wall */}
        <mesh position={[0, 0.25, -0.08]} castShadow>
          <boxGeometry args={[0.48, 0.32, 0.1]} />
          <meshStandardMaterial color="#047857" roughness={0.35} />
        </mesh>
        {/* Triangular pediment roof */}
        <mesh
          position={[0, 0.5, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
        >
          <coneGeometry args={[0.44, 0.22, 4]} />
          <meshStandardMaterial color="#064E3B" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  // "analytics"
  return (
    <group rotation={[0, Math.PI / 4, 0]}>
      <RoundedBox
        args={[0.64, 0.52, 0.14]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.28, 0]}
        castShadow
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
      </RoundedBox>
      <RoundedBox
        args={[0.52, 0.38, 0.03]}
        radius={0.02}
        position={[0, 0.29, 0.068]}
      >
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

function FlowPulseBeads({
  curve,
  color,
}: {
  curve: THREE.QuadraticBezierCurve3;
  color: string;
}) {
  const bead0 = useRef<THREE.Mesh>(null);
  const bead1 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t0 = (clock.getElapsedTime() * 0.45) % 1;
    const t1 = (t0 + 0.5) % 1;
    if (bead0.current) curve.getPoint(t0, bead0.current.position);
    if (bead1.current) curve.getPoint(t1, bead1.current.position);
  });

  return (
    <group>
      <mesh ref={bead0}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={bead1}>
        <sphereGeometry args={[0.075, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function ComperDirectedEdge({
  edge,
  fromMod,
  toMod,
  hasReversePair,
  reverseSign,
  isActive,
  isDimmed,
}: {
  edge: MacroEdgeSpec;
  fromMod: MacroModuleSpec;
  toMod: MacroModuleSpec;
  hasReversePair: boolean;
  reverseSign: number;
  isActive: boolean;
  isDimmed: boolean;
}) {
  const { start, mid, end, labelPos, arrowQuat, curve } = useMemo(() => {
    const pA = new THREE.Vector3(...fromMod.position);
    const pB = new THREE.Vector3(...toMod.position);
    const dir = pB.clone().sub(pA);
    const len = dir.length();
    const unit = dir.clone().normalize();
    // Perpendicular on XZ plane: for reverse edge B->A, unit & perp naturally invert direction,
    // so constant positive lateral +0.44 places A->B and B->A on opposite sides!
    const perp = new THREE.Vector3(-unit.z, 0, unit.x);
    const lateral = hasReversePair ? 0.44 : 0;

    // Trim at diamond boundary (~1.72 from center) so arrow touches dashed perimeter cleanly
    const trim = Math.min(1.74, len * 0.31);
    const sVec = pA
      .clone()
      .addScaledVector(unit, trim)
      .addScaledVector(perp, lateral);
    const eVec = pB
      .clone()
      .addScaledVector(unit, -trim - 0.14)
      .addScaledVector(perp, lateral);
    sVec.y = 0.05;
    eVec.y = 0.05;

    const curvature = hasReversePair ? 0.32 : 0.14;
    const mVec = sVec
      .clone()
      .add(eVec)
      .multiplyScalar(0.5)
      .addScaledVector(perp, curvature);
    mVec.y = 0.06;

    const bezier = new THREE.QuadraticBezierCurve3(sVec, mVec, eVec);
    // Same t=0.36 on opposite-directed curves places labels at 36% and 64% along the pair!
    const labelT = hasReversePair ? 0.36 : 0.5;
    const lVec = bezier.getPoint(labelT);
    const tangent = bezier.getTangent(0.98).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    );

    return {
      start: [sVec.x, sVec.y, sVec.z] as [number, number, number],
      mid: [mVec.x, mVec.y, mVec.z] as [number, number, number],
      end: [eVec.x, eVec.y, eVec.z] as [number, number, number],
      labelPos: [lVec.x, 0.12, lVec.z] as [number, number, number],
      arrowQuat: quat,
      curve: bezier,
    };
  }, [fromMod.position, toMod.position, hasReversePair, reverseSign]);

  // Comper palette: forest green solid (#15803D), warm amber dashed (#EA580C), royal blue (#2563EB)
  const baseColor =
    edge.kind === "fallback"
      ? "#EA580C"
      : edge.kind === "index"
      ? "#2563EB"
      : "#15803D";

  const strokeColor = isDimmed ? "#D6D3CD" : baseColor;
  const isDashed = edge.kind !== "primary";

  return (
    <group>
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color={strokeColor}
        lineWidth={isActive ? 2.8 : 1.75}
        dashed={isDashed}
        dashScale={5}
        dashSize={0.22}
        gapSize={0.14}
        transparent
        opacity={isDimmed ? 0.28 : isActive ? 1 : 0.85}
      />

      {/* Crisp 3D directional cone arrowhead at diamond perimeter */}
      <mesh position={end} quaternion={arrowQuat}>
        <coneGeometry args={[0.105, 0.25, 12]} />
        <meshBasicMaterial
          color={strokeColor}
          transparent
          opacity={isDimmed ? 0.28 : 0.95}
        />
      </mesh>

      {/* Mid-arrow clean white pill label (Comper style) */}
      {!isDimmed && (
        <Html center position={labelPos} zIndexRange={[10, 0]}>
          <div
            className={`pointer-events-none whitespace-nowrap rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition-all ${
              isActive
                ? "border-stone-800 bg-stone-900 text-white shadow-sm"
                : "border-stone-200/95 bg-white/95 text-stone-600 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            }`}
          >
            {edge.label}
          </div>
        </Html>
      )}

      {isActive && <FlowPulseBeads curve={curve} color={baseColor} />}
    </group>
  );
}

function SubModuleSatellite({
  parent,
  sub,
  index,
  total,
  isSelected,
  isHighlightedByStep,
  onSelect,
}: {
  parent: MacroModuleSpec;
  sub: SubModuleSpec;
  index: number;
  total: number;
  isSelected: boolean;
  isHighlightedByStep: boolean;
  onSelect: () => void;
}) {
  // Screen-aligned spacious 2-row isometric grid directly above parent diamond
  const col = total <= 3 ? index - (total - 1) / 2 : (index % 2) - 0.5;
  const row = total <= 3 ? index % 2 : Math.floor(index / 2);
  const uDist = col * (total <= 3 ? 2.8 : 4.3);
  const vStep = 1.45 + row * 1.55;
  const worldPos: [number, number, number] = [
    parent.position[0] + uDist * 0.707 - vStep * 0.45,
    1.05 + row * 0.95,
    parent.position[2] - uDist * 0.707 - vStep * 0.45,
  ];
  const stemStart: [number, number, number] = [
    parent.position[0] - 0.35,
    0.35,
    parent.position[2] + 0.35,
  ];
  const stemMid: [number, number, number] = [
    (stemStart[0] + worldPos[0]) / 2,
    worldPos[1] + 0.35,
    (stemStart[2] + worldPos[2]) / 2,
  ];
  const active = isSelected || isHighlightedByStep;

  return (
    <group>
      <QuadraticBezierLine
        start={stemStart}
        mid={stemMid}
        end={worldPos}
        color={active ? parent.accentColor : "#94A3B8"}
        lineWidth={active ? 2.2 : 1.3}
        dashed
        dashScale={6}
      />
      <group position={worldPos}>
        <RoundedBox
          args={[0.72, 0.16, 0.72]}
          radius={0.05}
          smoothness={4}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <meshStandardMaterial
            color={active ? "#FFFFFF" : "#F8FAFC"}
            roughness={0.3}
          />
        </RoundedBox>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.08, 16]} />
          <meshStandardMaterial color={parent.accentColor} roughness={0.3} />
        </mesh>
        <Html center position={[0, 0.36, 0]} zIndexRange={[25, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-left transition-all ${
              active
                ? "border-stone-900 bg-stone-900 text-white shadow-md"
                : "border-stone-200 bg-white/95 text-stone-800 shadow-sm hover:border-stone-400"
            }`}
          >
            <div className="text-[11px] font-semibold leading-tight">
              {sub.name}
            </div>
            {sub.metricBadge && (
              <div
                className={`text-[9.5px] font-medium ${
                  active ? "text-emerald-300" : "text-stone-500"
                }`}
              >
                {sub.metricBadge}
              </div>
            )}
          </button>
        </Html>
      </group>
    </group>
  );
}

function ComperDiamondZone({
  mod,
  showZones,
  isExpanded,
  isDimmed,
  isStepActive,
  selectedSubId,
  stepHighlightSubIds,
}: {
  mod: MacroModuleSpec;
  showZones: boolean;
  isExpanded: boolean;
  isDimmed: boolean;
  isStepActive: boolean;
  selectedSubId: string | null;
  stepHighlightSubIds: string[];
}) {
  const pedestalRef = useRef<THREE.Group>(null);
  const { hoveredId, setHovered, focusMacro, selectSubModule } = useArchStore();
  const isHovered = hoveredId === mod.id;
  const emphasized = isExpanded || isStepActive || isHovered;

  const { geom: zoneGeom, perimeter3d } = useMemo(
    () => createRoundedSquareXZ(3.12, 0.38, 10),
    []
  );

  useEffect(() => {
    return () => {
      zoneGeom.dispose();
    };
  }, [zoneGeom]);

  useFrame((_, delta) => {
    if (!pedestalRef.current) return;
    const targetY = isHovered || isExpanded ? 0.13 : isStepActive ? 0.07 : 0.02;
    pedestalRef.current.position.y = THREE.MathUtils.lerp(
      pedestalRef.current.position.y,
      targetY,
      Math.min(1, delta * 10)
    );
  });

  const handleToggle = () => {
    focusMacro(isExpanded ? null : mod.id);
  };

  return (
    <group position={mod.position}>
      {/* Pastel Isometric Diamond Zone Pad + Colored Dashed Border */}
      {showZones && (
        <group>
          <mesh
            geometry={zoneGeom}
            position={[0, 0.01, 0]}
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
              handleToggle();
            }}
          >
            <meshBasicMaterial
              color={mod.zoneFill}
              transparent
              opacity={isDimmed ? 0.28 : emphasized ? 0.96 : 0.82}
              side={THREE.DoubleSide}
            />
          </mesh>

          <Line
            points={perimeter3d}
            color={mod.zoneBorder}
            lineWidth={emphasized ? 2.2 : 1.5}
            dashed
            dashSize={0.15}
            gapSize={0.11}
            transparent
            opacity={isDimmed ? 0.25 : 0.9}
          />
        </group>
      )}

      {/* Left-half of Diamond: Two-tier White Porcelain Pedestal + 3D Sculpture */}
      <group
        ref={pedestalRef}
        position={[-0.66, 0.02, 0.66]}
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
          handleToggle();
        }}
      >
        {/* Lower white porcelain plinth */}
        <RoundedBox
          args={[1.14, 0.13, 1.14]}
          radius={0.05}
          smoothness={4}
          position={[0, 0.065, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.28}
            transparent
            opacity={isDimmed ? 0.35 : 1}
          />
        </RoundedBox>

        {/* Emerald / accent trim ring (Comper signature detail) */}
        <RoundedBox
          args={[0.98, 0.055, 0.98]}
          radius={0.03}
          position={[0, 0.155, 0]}
        >
          <meshStandardMaterial
            color={mod.accentColor}
            roughness={0.35}
            transparent
            opacity={isDimmed ? 0.35 : 1}
          />
        </RoundedBox>

        {/* Upper white porcelain plinth */}
        <RoundedBox
          args={[0.88, 0.09, 0.88]}
          radius={0.04}
          smoothness={4}
          position={[0, 0.22, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.24}
            transparent
            opacity={isDimmed ? 0.35 : 1}
          />
        </RoundedBox>

        {/* Sculpted 3D Miniature Figurine */}
        <group position={[0, 0.26, 0]}>
          <IsometricSculpture
            kind={mod.figurineKind}
            accentColor={mod.accentColor}
          />
        </group>
      </group>

      {/* Right-half of Diamond: Left-anchored Comper Typography (never overlaps 3D sculpture!) */}
      <Html
        position={[-0.04, 0.36, 0.04]}
        zIndexRange={[15, 0]}
      >
        <button
          type="button"
          onMouseEnter={() => setHovered(mod.id)}
          onMouseLeave={() => setHovered(null)}
          onClick={(e) => {
            e.stopPropagation();
            handleToggle();
          }}
          className={`group text-left transition-opacity duration-200 ${
            isDimmed ? "opacity-35" : "opacity-100"
          }`}
        >
          <div className="whitespace-nowrap text-[13px] font-bold leading-tight tracking-tight text-stone-900 group-hover:text-emerald-800">
            {mod.name}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-stone-200/80 bg-white/95 px-2 py-0.5 text-[10.5px] font-semibold text-stone-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: mod.accentColor }}
            />
            {mod.gradeBadge}
          </div>
        </button>
      </Html>

      {/* Progressive Disclosure: Pop out satellite submodules only when expanded */}
      {isExpanded &&
        mod.subModules.map((sub, idx) => (
          <SubModuleSatellite
            key={sub.id}
            parent={mod}
            sub={sub}
            index={idx}
            total={mod.subModules.length}
            isSelected={selectedSubId === sub.id}
            isHighlightedByStep={stepHighlightSubIds.includes(sub.id)}
            onSelect={() => selectSubModule(mod.id, sub.id)}
          />
        ))}
    </group>
  );
}

function OrthographicRig({
  spec,
  expandedMacroId,
}: {
  spec: ArchitectureSpec;
  expandedMacroId: string | null;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  // Auto-fit orthographic zoom to viewport dimensions so nothing ever clips!
  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const baseZoom = Math.min(size.width / 19.6, size.height / 13.6);
    camera.zoom = Math.max(26, Math.min(54, baseZoom));
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  const desiredTarget = useMemo(() => {
    if (!expandedMacroId) return new THREE.Vector3(0, 0.15, 0);
    const mod = spec.macroModules.find((m) => m.id === expandedMacroId);
    if (!mod) return new THREE.Vector3(0, 0.15, 0);
    return new THREE.Vector3(
      mod.position[0] * 0.72 - 0.6,
      0.55,
      mod.position[2] * 0.72 - 0.6
    );
  }, [spec, expandedMacroId]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    controlsRef.current.target.lerp(desiredTarget, Math.min(1, delta * 5.5));
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      minZoom={28}
      maxZoom={95}
      maxPolarAngle={Math.PI / 2.15}
      minPolarAngle={0.35}
      dampingFactor={0.08}
      enableDamping
    />
  );
}

export default function Arch3DScene({ spec }: { spec: ArchitectureSpec }) {
  const {
    expandedMacroId,
    selectedSubId,
    activeInsightId,
    activeScenarioId,
    currentStepIndex,
    showZones,
    focusMacro,
  } = useArchStore();

  const currentStep = useMemo(() => {
    if (!activeScenarioId) return null;
    const sc = spec.scenarios.find((s) => s.id === activeScenarioId);
    return sc?.steps[currentStepIndex] ?? null;
  }, [spec, activeScenarioId, currentStepIndex]);

  const activeInsight = useMemo(() => {
    if (!activeInsightId) return null;
    return spec.insights.find((i) => i.id === activeInsightId) ?? null;
  }, [spec, activeInsightId]);

  const moduleMap = useMemo(() => {
    const map = new Map<string, MacroModuleSpec>();
    for (const m of spec.macroModules) map.set(m.id, m);
    return map;
  }, [spec]);

  // Detect bidirectional edge pairs so arrows separate cleanly
  const edgePairMeta = useMemo(() => {
    const pairKeySet = new Set(spec.edges.map((e) => `${e.from}->${e.to}`));
    const meta = new Map<string, { hasReverse: boolean; sign: number }>();
    for (const e of spec.edges) {
      const hasReverse = pairKeySet.has(`${e.to}->${e.from}`);
      const sign = e.from < e.to ? 1 : -1;
      meta.set(e.id, { hasReverse, sign });
    }
    return meta;
  }, [spec.edges]);

  return (
    <div className="relative h-full w-full bg-white">
      <Canvas
        orthographic
        shadows
        dpr={[1, 2]}
        camera={{ position: [14, 11.8, 14], zoom: 46, near: -60, far: 120 }}
        onPointerMissed={() => {
          if (expandedMacroId) focusMacro(null);
        }}
      >
        <color attach="background" args={["#FFFFFF"]} />
        <ambientLight intensity={1.02} />
        <directionalLight
          position={[10, 18, 12]}
          intensity={0.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-10, 8, -8]} intensity={0.32} />

        <ContactShadows
          position={[0, 0.005, 0]}
          opacity={0.18}
          scale={18}
          blur={2.2}
          far={4}
        />

        {/* Directed Arrows + Arrowheads + Mid-edge Pill Labels */}
        {spec.edges.map((edge) => {
          const fromMod = moduleMap.get(edge.from);
          const toMod = moduleMap.get(edge.to);
          if (!fromMod || !toMod) return null;

          const pair = edgePairMeta.get(edge.id) ?? {
            hasReverse: false,
            sign: 1,
          };

          const activeByStep =
            currentStep?.activeEdgeIds.includes(edge.id) ?? false;
          const activeByInsight =
            activeInsight?.relatedEdgeIds?.includes(edge.id) ?? false;
          const activeByExpand =
            !activeInsight &&
            expandedMacroId !== null &&
            (edge.from === expandedMacroId || edge.to === expandedMacroId);

          const isActive = activeByStep || activeByInsight || activeByExpand;
          const isDimmed =
            (currentStep !== null && !activeByStep) ||
            (activeInsight !== null && !activeByInsight) ||
            (!activeInsight &&
              expandedMacroId !== null &&
              !activeByExpand);

          return (
            <ComperDirectedEdge
              key={edge.id}
              edge={edge}
              fromMod={fromMod}
              toMod={toMod}
              hasReversePair={pair.hasReverse}
              reverseSign={pair.sign}
              isActive={isActive}
              isDimmed={isDimmed}
            />
          );
        })}

        {/* 5 Isometric Diamond Zones + 3D Figurines */}
        {spec.macroModules.map((mod) => {
          const isExpanded = expandedMacroId === mod.id;
          const isStepActive =
            currentStep?.activeMacroIds.includes(mod.id) ?? false;
          const isDimmed =
            (currentStep !== null && !isStepActive) ||
            (expandedMacroId !== null && !isExpanded);

          return (
            <ComperDiamondZone
              key={mod.id}
              mod={mod}
              showZones={showZones}
              isExpanded={isExpanded}
              isDimmed={isDimmed}
              isStepActive={isStepActive}
              selectedSubId={selectedSubId}
              stepHighlightSubIds={currentStep?.highlightSubIds ?? []}
            />
          );
        })}

        <OrthographicRig spec={spec} expandedMacroId={expandedMacroId} />
      </Canvas>
    </div>
  );
}
