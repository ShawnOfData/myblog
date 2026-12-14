"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Grid,
  Html,
  Lightformer,
  OrbitControls,
  QuadraticBezierLine,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";
import { veteranPlatformArchSpec } from "@/data/architectures/veteran-platform.arch";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import {
  useWorldStore,
  type IslandId,
} from "@/engine/archipelago/useWorldStore";
import { IsometricProjectCluster } from "@/engine/archipelago/IsometricProjectCluster";
import { useMusicStore } from "@/store/useMusicStore";
import { growthStages } from "@/data/growth";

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

const ISLAND_CENTERS: Record<Exclude<IslandId, "world">, [number, number, number]> = {
  hub: [0, 0, 0],
  "ml-tutor": [12.5, 0, -12.5],
  "veteran-platform": [-12.5, 0, 12.5],
  library: [-11.5, 0, -11.5],
  growth: [11.5, 0, 11.5],
};

const HUB_TECH_TILES: { label: string; color: string; pos: [number, number, number] }[] = [
  { label: "Java", color: "#B45309", pos: [-2.4, 0.22, -1.7] },
  { label: "Spring", color: "#15803D", pos: [-0.8, 0.22, -2.5] },
  { label: "Python", color: "#1D4ED8", pos: [0.9, 0.22, -2.5] },
  { label: "FastAPI", color: "#0F766E", pos: [2.4, 0.22, -1.7] },
  { label: "LangChain", color: "#166534", pos: [2.5, 0.22, 0.1] },
  { label: "Next.js", color: "#1C1917", pos: [2.1, 0.22, 1.8] },
  { label: "Vue 3", color: "#059669", pos: [-2.5, 0.22, 0.1] },
  { label: "Docker", color: "#0284C7", pos: [-2.1, 0.22, 1.8] },
];

function TransitBridge({
  from,
  to,
  color,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}) {
  const beadRef = useRef<THREE.Mesh>(null);
  const { start, mid, end, curve } = useMemo(() => {
    const pA = new THREE.Vector3(...from);
    const pB = new THREE.Vector3(...to);
    const unit = pB.clone().sub(pA).normalize();
    const s = pA.clone().addScaledVector(unit, 4.3);
    const e = pB.clone().addScaledVector(unit, -6.5);
    s.y = -0.05;
    e.y = -0.05;
    const m = s.clone().add(e).multiplyScalar(0.5);
    m.y = 0.25;
    return {
      start: [s.x, s.y, s.z] as [number, number, number],
      mid: [m.x, m.y, m.z] as [number, number, number],
      end: [e.x, e.y, e.z] as [number, number, number],
      curve: new THREE.QuadraticBezierCurve3(s, m, e),
    };
  }, [from, to]);

  useFrame(({ clock }) => {
    if (!beadRef.current) return;
    const t = (clock.getElapsedTime() * 0.22) % 1;
    curve.getPoint(t, beadRef.current.position);
  });

  return (
    <group>
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color="#CBC7BC"
        lineWidth={1.3}
        dashed
        dashSize={0.35}
        gapSize={0.25}
      />
      <mesh ref={beadRef}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/** 3D Vinyl Turntable on Hub Island — spins while music is playing, click to toggle */
function VinylTurntable({ isFocused }: { isFocused: boolean }) {
  const discRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const toggle = useMusicStore((s) => s.toggle);

  useFrame((_, delta) => {
    if (discRef.current && isPlaying) {
      discRef.current.rotation.y -= delta * 2.2;
    }
    if (armRef.current) {
      const target = isPlaying ? -0.42 : 0;
      armRef.current.rotation.y = THREE.MathUtils.lerp(
        armRef.current.rotation.y,
        target,
        Math.min(1, delta * 4)
      );
    }
  });

  return (
    <group
      position={[1.15, 0.06, 2.75]}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      {/* Plinth */}
      <RoundedBox args={[1.2, 0.18, 1.0]} radius={0.05} smoothness={4} position={[0, 0.09, 0]} castShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.24} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[1.08, 0.03, 0.88]} radius={0.03} position={[0, 0.19, 0]}>
        <meshStandardMaterial color="#E7E2D8" roughness={0.5} />
      </RoundedBox>
      {/* Spinning vinyl disc */}
      <group ref={discRef} position={[-0.12, 0.22, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.03, 40]} />
          <meshStandardMaterial color="#1C1917" roughness={0.35} metalness={0.2} />
        </mesh>
        {/* groove ring highlight */}
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.26, 40]} />
          <meshBasicMaterial color="#44403C" />
        </mesh>
        {/* center label with off-center marker to make rotation visible */}
        <mesh position={[0, 0.018, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.01, 28]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} />
        </mesh>
        <mesh position={[0.07, 0.025, 0]}>
          <boxGeometry args={[0.05, 0.005, 0.02]} />
          <meshBasicMaterial color="#F7F6F1" />
        </mesh>
      </group>
      {/* Tonearm */}
      <group ref={armRef} position={[0.42, 0.24, -0.3]}>
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
          <meshStandardMaterial color="#A8A29E" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[-0.05, 0.04, 0.24]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.025, 0.025, 0.5]} />
          <meshStandardMaterial color="#D6D3D1" roughness={0.25} metalness={0.6} />
        </mesh>
      </group>

      {isFocused && (
        <Html center position={[0, 0.62, 0]} zIndexRange={[16, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            className="whitespace-nowrap rounded-full border border-stone-200 bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-stone-700 shadow-2xs hover:border-stone-400"
          >
            {isPlaying ? "♪ 正在播放 · 点击暂停" : "♪ 点击播放音乐"}
          </button>
        </Html>
      )}
    </group>
  );
}

/** South-East Island: Growth Path — ascending stepping stones C → Java → Python → AI·Full-stack */
function GrowthPathIsland({
  isWorldOverview,
  isFocused,
  activeStageId,
  onSelectIsland,
  onSelectStage,
}: {
  isWorldOverview: boolean;
  isFocused: boolean;
  activeStageId: string | null;
  onSelectIsland: () => void;
  onSelectStage: (id: string) => void;
}) {
  const flagRef = useRef<THREE.Group>(null);
  const total = growthStages.length;

  // Steps ascend along the screen-right axis u = (0.707, 0, -0.707)
  const steps = useMemo(
    () =>
      growthStages.map((stage, idx) => {
        const spread = (idx - (total - 1) / 2) * 2.2;
        const h = 0.3 + idx * 0.38;
        return {
          stage,
          h,
          pos: [spread * 0.707, h / 2, -spread * 0.707] as [number, number, number],
        };
      }),
    [total]
  );

  const pathPoints = useMemo(
    () =>
      steps.map(
        (s) => new THREE.Vector3(s.pos[0], s.h + 0.04, s.pos[2])
      ),
    [steps]
  );

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 1.6) * 0.25;
    }
  });

  const last = steps[steps.length - 1];

  return (
    <group position={ISLAND_CENTERS.growth}>
      <RoundedBox
        args={[10.6, 0.36, 10.6]}
        radius={0.16}
        smoothness={4}
        position={[0, -0.2, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectIsland();
        }}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[9.4, 0.06, 9.4]} radius={0.02} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#F5F3EE" roughness={0.45} />
      </RoundedBox>

      {/* Dashed ascending path connecting step tops */}
      {pathPoints.slice(0, -1).map((p, i) => (
        <QuadraticBezierLine
          key={i}
          start={[p.x, p.y, p.z]}
          end={[pathPoints[i + 1].x, pathPoints[i + 1].y, pathPoints[i + 1].z]}
          mid={[
            (p.x + pathPoints[i + 1].x) / 2,
            Math.max(p.y, pathPoints[i + 1].y) + 0.35,
            (p.z + pathPoints[i + 1].z) / 2,
          ]}
          color="#A8A29E"
          lineWidth={1.4}
          dashed
          dashSize={0.18}
          gapSize={0.12}
        />
      ))}

      {steps.map(({ stage, h, pos }, idx) => {
        const selected = activeStageId === stage.id;
        return (
          <group
            key={stage.id}
            position={pos}
            onClick={(e) => {
              e.stopPropagation();
              if (!isFocused) onSelectIsland();
              onSelectStage(stage.id);
            }}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "auto")}
          >
            <RoundedBox args={[1.5, h, 1.5]} radius={0.08} smoothness={4} castShadow receiveShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.05} />
            </RoundedBox>
            <RoundedBox args={[1.3, 0.06, 1.3]} radius={0.04} position={[0, h / 2 + 0.02, 0]}>
              <meshStandardMaterial
                color={stage.color}
                roughness={0.32}
                emissive={stage.color}
                emissiveIntensity={selected ? 0.25 : 0}
              />
            </RoundedBox>

            {isFocused && (
              <Html center position={[0, h / 2 + 0.9, 0]} zIndexRange={[18, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectStage(stage.id);
                  }}
                  className={`whitespace-nowrap rounded-xl border px-2.5 py-1 text-left transition ${
                    selected
                      ? "border-stone-900 bg-stone-900 text-white shadow-md"
                      : "border-stone-200 bg-white/95 text-stone-800 shadow-sm hover:border-stone-400"
                  }`}
                >
                  <div className="font-mono text-[9.5px] opacity-70">
                    0{idx + 1} · {stage.period}
                  </div>
                  <div className="text-xs font-extrabold">{stage.language}</div>
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Waving flag on the latest (current) step */}
      {last && (
        <group ref={flagRef} position={[last.pos[0] + 0.45, last.h + 0.02, last.pos[2] - 0.45]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.9, 10]} />
            <meshStandardMaterial color="#78716C" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0.18, 0.75, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.02]} />
            <meshStandardMaterial color="#15803D" roughness={0.4} />
          </mesh>
        </group>
      )}

      {isWorldOverview && (
        <Html center position={[0, 2.6, 0]} zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIsland();
            }}
            className="whitespace-nowrap rounded-2xl border border-[#E5E2DA] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-stone-500" />
              <span className="text-xs font-extrabold text-stone-900">成长之路</span>
            </div>
            <div className="mt-0.5 text-[11px] text-stone-500">
              C → Java → Python → AI·全栈 →
            </div>
          </button>
        </Html>
      )}
    </group>
  );
}

/** Center Island: Developer Hub Workstation + 3D Tech Tiles + Resume Folio */
function DeveloperHubIsland({
  isWorldOverview,
  isFocused,
  onSelect,
  onOpenResume,
}: {
  isWorldOverview: boolean;
  isFocused: boolean;
  onSelect: () => void;
  onOpenResume: () => void;
}) {
  return (
    <group position={ISLAND_CENTERS.hub}>
      {/* Two-tier stepped ceramic plaza */}
      <RoundedBox
        args={[7.8, 0.36, 7.8]}
        radius={0.16}
        smoothness={4}
        position={[0, -0.2, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.04} />
      </RoundedBox>
      <RoundedBox
        args={[6.8, 0.08, 6.8]}
        radius={0.03}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#F7F6F1" roughness={0.45} />
      </RoundedBox>

      {/* Center Sculpted Minimalist Developer Workstation */}
      <group
        position={[0, 0.06, -0.15]}
        rotation={[0, Math.PI / 4, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Desk plinth */}
        <RoundedBox args={[2.3, 0.14, 1.3]} radius={0.05} position={[0, 0.52, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
        </RoundedBox>
        {/* Desk legs */}
        {[-0.95, 0.95].map((x) => (
          <RoundedBox key={x} args={[0.1, 0.5, 1.05]} radius={0.03} position={[x, 0.25, 0]} castShadow>
            <meshStandardMaterial color="#E7E5DF" roughness={0.35} />
          </RoundedBox>
        ))}
        {/* Ultrawide Monitor */}
        <RoundedBox args={[1.55, 0.78, 0.1]} radius={0.04} position={[0, 1.05, -0.2]} castShadow>
          <meshStandardMaterial color="#1C1917" roughness={0.3} metalness={0.12} />
        </RoundedBox>
        <RoundedBox args={[1.42, 0.66, 0.02]} radius={0.02} position={[0, 1.05, -0.14]}>
          <meshStandardMaterial color="#064E3B" roughness={0.25} />
        </RoundedBox>
        {/* Code lines glowing softly on monitor */}
        {[1.22, 1.1, 0.98, 0.86].map((y, idx) => (
          <mesh key={idx} position={[-0.22 + idx * 0.06, y, -0.12]}>
            <boxGeometry args={[0.72 - idx * 0.08, 0.045, 0.01]} />
            <meshBasicMaterial color={idx === 1 ? "#6EE7B7" : "#34D399"} />
          </mesh>
        ))}
        {/* Monitor Stand */}
        <mesh position={[0, 0.68, -0.22]}>
          <boxGeometry args={[0.18, 0.24, 0.08]} />
          <meshStandardMaterial color="#D6D3CD" roughness={0.3} />
        </mesh>
        {/* Minimalist Plant Pot on Desk */}
        <mesh position={[0.88, 0.7, 0.15]} castShadow>
          <cylinderGeometry args={[0.14, 0.11, 0.22, 14]} />
          <meshStandardMaterial color="#D97706" roughness={0.45} />
        </mesh>
        <mesh position={[0.88, 0.9, 0.15]} castShadow>
          <dodecahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} />
        </mesh>
      </group>

      {/* 8 Sculpted 3D Tech Stack Ceramic Tiles */}
      {HUB_TECH_TILES.map((t) => (
        <group key={t.label} position={t.pos}>
          <RoundedBox args={[0.96, 0.26, 0.96]} radius={0.07} smoothness={4} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.06} />
          </RoundedBox>
          <RoundedBox args={[0.78, 0.06, 0.78]} radius={0.03} position={[0, 0.14, 0]}>
            <meshStandardMaterial color={t.color} roughness={0.32} />
          </RoundedBox>
          {isFocused && (
            <Html center position={[0, 0.42, 0]} zIndexRange={[14, 0]}>
              <span className="pointer-events-none whitespace-nowrap rounded-md border border-stone-200/90 bg-white/95 px-2 py-0.5 text-[10.5px] font-bold text-stone-700 shadow-2xs">
                {t.label}
              </span>
            </Html>
          )}
        </group>
      ))}

      {/* Front Resume Archive Pedestal */}
      <group
        position={[-1.15, 0.16, 2.75]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenResume();
        }}
      >
        <RoundedBox args={[1.4, 0.2, 0.9]} radius={0.06} castShadow>
          <meshStandardMaterial color="#1C1917" roughness={0.3} />
        </RoundedBox>
        {isFocused && (
          <Html center position={[0, 0.42, 0]} zIndexRange={[18, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenResume();
              }}
              className="whitespace-nowrap rounded-full bg-stone-900 px-3 py-1 text-[11px] font-semibold text-white shadow-md transition hover:bg-emerald-800"
            >
              📄 打开全栈简历 PDF
            </button>
          </Html>
        )}
      </group>

      <VinylTurntable isFocused={isFocused} />

      {/* World Overview Center Landmark Pill */}
      {isWorldOverview && (
        <Html center position={[0, 2.35, 0]} zIndexRange={[22, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="whitespace-nowrap rounded-2xl border border-stone-300 bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-bold text-white">
                LS
              </span>
              <span className="text-xs font-extrabold text-stone-900">
                刘朔 · 全栈开发工程师
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-stone-500">
              2027 届 · 个人主岛与技术栈广场 →
            </div>
          </button>
        </Html>
      )}
    </group>
  );
}

/** North Island: Engineering Library & Blog Bookshelf */
function EngineeringLibraryIsland({
  posts,
  isWorldOverview,
  isFocused,
  activePostSlug,
  onSelectIsland,
  onOpenPost,
  onOpenResume,
}: {
  posts: ArchipelagoPostSummary[];
  isWorldOverview: boolean;
  isFocused: boolean;
  activePostSlug: string | null;
  onSelectIsland: () => void;
  onOpenPost: (slug: string) => void;
  onOpenResume: () => void;
}) {
  const bookColors = ["#15803D", "#2563EB", "#B45309"];

  return (
    <group position={ISLAND_CENTERS.library}>
      <RoundedBox
        args={[10.6, 0.36, 10.6]}
        radius={0.16}
        smoothness={4}
        position={[0, -0.2, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectIsland();
        }}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </RoundedBox>
      <RoundedBox args={[9.4, 0.06, 9.4]} radius={0.02} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#FAF7F0" roughness={0.45} />
      </RoundedBox>

      {/* 3 Sculpted 3D Upright Book Volumes spread along screen-right axis u=(0.707,0,-0.707) */}
      {posts.slice(0, 3).map((post, idx) => {
        const spread = (idx - 1) * 2.95;
        const bx = spread * 0.707;
        const bz = -spread * 0.707 - 0.35;
        const selected = activePostSlug === post.slug;
        const col = bookColors[idx % bookColors.length];
        return (
          <group
            key={post.slug}
            position={[bx, selected ? 0.35 : 0.14, bz]}
            rotation={[0, Math.PI / 4, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onOpenPost(post.slug);
            }}
          >
            {/* Porcelain pedestal */}
            <RoundedBox args={[1.45, 0.14, 1.1]} radius={0.05} position={[0, 0, 0]} castShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
            </RoundedBox>
            {/* Book cover & pages */}
            <RoundedBox args={[0.92, 1.35, 0.28]} radius={0.04} position={[0, 0.75, 0]} castShadow>
              <meshStandardMaterial color={col} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0.04, 0.75, 0.02]}>
              <boxGeometry args={[0.84, 1.24, 0.22]} />
              <meshStandardMaterial color="#FAF9F5" roughness={0.5} />
            </mesh>

            {isFocused && (
              <Html center position={[0, 1.85, 0]} zIndexRange={[18, 0]}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPost(post.slug);
                  }}
                  className={`w-44 rounded-xl border px-3 py-2 text-left transition ${
                    selected
                      ? "border-stone-900 bg-stone-900 text-white shadow-lg"
                      : "border-stone-200 bg-white/95 text-stone-800 shadow-sm hover:border-stone-400"
                  }`}
                >
                  <div className="font-mono text-[10px] opacity-70">
                    NOTE 0{idx + 1} · {post.readingMinutes} min
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-snug">
                    {post.title}
                  </div>
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Resume Archive Stand */}
      {isFocused && (
        <Html center position={[0, 0.65, 2.25]} zIndexRange={[18, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenResume();
            }}
            className="whitespace-nowrap rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            📑 查阅 / 下载单页 PDF 简历
          </button>
        </Html>
      )}

      {isWorldOverview && (
        <Html center position={[0, 2.45, 0]} zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIsland();
            }}
            className="whitespace-nowrap rounded-2xl border border-[#E5E2DA] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              <span className="text-xs font-extrabold text-stone-900">
                工程文献馆 &amp; 简历档案
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-stone-500">
              {posts.length} 篇深度复盘 · 点击抽屉阅读 →
            </div>
          </button>
        </Html>
      )}
    </group>
  );
}

/** Smooth Cinematic Orthographic Camera Fly-To Controller */
function ArchipelagoCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const activeIsland = useWorldStore((s) => s.activeIsland);
  const expandedMacroId = useArchStore((s) => s.expandedMacroId);

  const { targetVec, targetZoom } = useMemo(() => {
    const w = size.width;
    const h = size.height;

    if (activeIsland === "world") {
      const z = Math.min(w / 56, h / 27);
      return {
        targetVec: new THREE.Vector3(0, 0, 0),
        targetZoom: Math.max(13, Math.min(28, z)),
      };
    }

    if (activeIsland === "growth") {
      const [cx, , cz] = ISLAND_CENTERS.growth;
      const z = Math.min(w / 19, h / 14);
      // Nudge toward screen-up so the bottom timeline card never covers the stairs
      return {
        targetVec: new THREE.Vector3(cx + 1.3, 0.6, cz + 1.3),
        targetZoom: Math.max(36, Math.min(60, z)),
      };
    }

    if (activeIsland === "hub") {
      const z = Math.min(w / 14, h / 10.5);
      return {
        targetVec: new THREE.Vector3(0, 0.3, 0),
        targetZoom: Math.max(46, Math.min(82, z)),
      };
    }

    if (activeIsland === "library") {
      const [cx, , cz] = ISLAND_CENTERS.library;
      const z = Math.min(w / 15.5, h / 11);
      return {
        targetVec: new THREE.Vector3(cx, 0.5, cz),
        targetZoom: Math.max(42, Math.min(72, z)),
      };
    }

    // Focused on one of the two 3D C4 project islands
    const center = ISLAND_CENTERS[activeIsland];
    const spec =
      activeIsland === "ml-tutor" ? mlTutorArchSpec : veteranPlatformArchSpec;
    let tx = center[0];
    let ty = 0.25;
    let tz = center[2];

    if (expandedMacroId) {
      const mod = spec.macroModules.find((m) => m.id === expandedMacroId);
      if (mod) {
        tx = center[0] + mod.position[0] * 0.55 - 0.5;
        ty = 0.55;
        tz = center[2] + mod.position[2] * 0.55 - 0.5;
      }
    }

    // Account for right sidebar width on desktop: shift target along +screenRight (+x, -z)
    // so the 5-diamond island sits dead-center in the visible left canvas with zero sidebar overlap!
    const availW = w >= 1024 ? w - 360 : w;
    if (w >= 1024 && !expandedMacroId) {
      tx += 2.25;
      tz -= 2.25;
    }
    const z = Math.min(availW / 20.5, h / 14.8);
    return {
      targetVec: new THREE.Vector3(tx, ty, tz),
      targetZoom: Math.max(24, Math.min(48, z)),
    };
  }, [activeIsland, expandedMacroId, size.width, size.height]);

  useFrame((_, delta) => {
    const step = Math.min(1, delta * 4.8);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetVec, step);
      controlsRef.current.update();
    }
    if (camera instanceof THREE.OrthographicCamera) {
      const nextZoom = THREE.MathUtils.lerp(camera.zoom, targetZoom, step);
      if (Math.abs(nextZoom - camera.zoom) > 0.01) {
        camera.zoom = nextZoom;
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      minZoom={13}
      maxZoom={95}
      maxPolarAngle={Math.PI / 2.15}
      minPolarAngle={0.35}
      dampingFactor={0.08}
      enableDamping
    />
  );
}

export default function ArchipelagoCanvas({
  posts,
}: {
  posts: ArchipelagoPostSummary[];
}) {
  const {
    activeIsland,
    activePostSlug,
    activeGrowthStage,
    flyToIsland,
    openBlogPost,
    setResumeDrawerOpen,
    setGrowthStage,
  } = useWorldStore();

  const isWorld = activeIsland === "world";

  return (
    <div className="h-full w-full bg-[#F6F5F0]">
      <Canvas
        orthographic
        shadows
        dpr={[1, 2]}
        camera={{ position: [28, 23.5, 28], zoom: 22, near: -120, far: 240 }}
      >
        <color attach="background" args={["#F6F5F0"]} />

        {/* 100% Offline Procedural Studio HDRI Reflections */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[0, 12, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[24, 24, 1]}
            color="#FFFFFF"
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            position={[16, 6, 12]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[14, 8, 1]}
            color="#FFF8EB"
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            position={[-14, 6, -12]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[14, 8, 1]}
            color="#EFF6FF"
          />
        </Environment>

        <ambientLight intensity={0.75} />
        <directionalLight
          position={[18, 28, 20]}
          intensity={0.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        {/* Subtle Architectural Drafting Sea Grid */}
        <Grid
          position={[0, -0.42, 0]}
          args={[90, 90]}
          cellSize={2}
          cellThickness={0.45}
          cellColor="#EAE7DF"
          sectionSize={8}
          sectionThickness={0.85}
          sectionColor="#DDD9CE"
          fadeDistance={75}
          fadeStrength={1.2}
        />

        <ContactShadows
          position={[0, -0.39, 0]}
          opacity={0.16}
          scale={56}
          blur={2.4}
          far={8}
        />

        {/* Inter-Island Data Transit Bridges */}
        <TransitBridge from={ISLAND_CENTERS.hub} to={ISLAND_CENTERS["ml-tutor"]} color="#15803D" />
        <TransitBridge from={ISLAND_CENTERS.hub} to={ISLAND_CENTERS["veteran-platform"]} color="#2563EB" />
        <TransitBridge from={ISLAND_CENTERS.hub} to={ISLAND_CENTERS.library} color="#D97706" />
        <TransitBridge from={ISLAND_CENTERS.hub} to={ISLAND_CENTERS.growth} color="#78716C" />

        {/* Island 5: South-East Growth Path */}
        <GrowthPathIsland
          isWorldOverview={isWorld}
          isFocused={activeIsland === "growth"}
          activeStageId={activeGrowthStage}
          onSelectIsland={() => flyToIsland("growth")}
          onSelectStage={(id) => setGrowthStage(id)}
        />

        {/* Island 1: Center Developer Hub */}
        <DeveloperHubIsland
          isWorldOverview={isWorld}
          isFocused={activeIsland === "hub"}
          onSelect={() => flyToIsland("hub")}
          onOpenResume={() => setResumeDrawerOpen(true)}
        />

        {/* Island 2: East Project Island — ML-Tutor 5-Diamond C4 System */}
        <IsometricProjectCluster
          spec={mlTutorArchSpec}
          origin={ISLAND_CENTERS["ml-tutor"]}
          islandTitle="01 机器学习智能助教"
          islandSubtitle="MRR 0.375→0.596 · 429页知识库"
          islandTint="#EEF6F0"
          islandBorder="#5B9A68"
          isFocusedIsland={activeIsland === "ml-tutor"}
          isWorldOverview={isWorld}
          onSelectIsland={() => flyToIsland("ml-tutor")}
        />

        {/* Island 3: West Project Island — Veteran Platform 7,000+ QPS System */}
        <IsometricProjectCluster
          spec={veteranPlatformArchSpec}
          origin={ISLAND_CENTERS["veteran-platform"]}
          islandTitle="02 退役士兵高并发平台"
          islandSubtitle="7,000+ QPS · Spring Boot + Redis"
          islandTint="#EEF5FF"
          islandBorder="#528BFF"
          isFocusedIsland={activeIsland === "veteran-platform"}
          isWorldOverview={isWorld}
          onSelectIsland={() => flyToIsland("veteran-platform")}
        />

        {/* Island 4: North Engineering Library & Resume Archive */}
        <EngineeringLibraryIsland
          posts={posts}
          isWorldOverview={isWorld}
          isFocused={activeIsland === "library"}
          activePostSlug={activePostSlug}
          onSelectIsland={() => flyToIsland("library")}
          onOpenPost={(slug) => openBlogPost(slug)}
          onOpenResume={() => setResumeDrawerOpen(true)}
        />

        <ArchipelagoCameraRig />
      </Canvas>
    </div>
  );
}
