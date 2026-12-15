"use client";

import React, { useEffect, useMemo, useRef } from "react";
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
import {
  portfolioProjectMap,
  portfolioProjects,
} from "@/data/architectures";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import {
  useWorldStore,
  type IslandId,
} from "@/engine/archipelago/useWorldStore";
import {
  ISLAND_CENTERS,
  computeCameraTarget,
} from "@/engine/archipelago/cameraMachine";
import {
  ENVIRONMENT_PRESETS,
  QUALITY_CONFIGS,
  type EnvironmentPresetId,
} from "@/engine/archipelago/environmentPresets";
import { NaturalIslandScenery } from "@/engine/archipelago/NaturalIslandScenery";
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

const HUB_TECH_TILES: {
  label: string;
  color: string;
  pos: [number, number, number];
}[] = [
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
  reducedMotion,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  reducedMotion: boolean;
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
    const t = reducedMotion ? 0.5 : (clock.getElapsedTime() * 0.22) % 1;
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
function VinylTurntable({
  isFocused,
  reducedMotion,
}: {
  isFocused: boolean;
  reducedMotion: boolean;
}) {
  const discRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const toggle = useMusicStore((s) => s.toggle);

  useFrame((_, delta) => {
    if (discRef.current && isPlaying && !reducedMotion) {
      discRef.current.rotation.y -= delta * 2.2;
    }
    if (armRef.current) {
      const target = isPlaying ? -0.42 : 0;
      armRef.current.rotation.y = reducedMotion
        ? target
        : THREE.MathUtils.lerp(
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
      <RoundedBox
        args={[1.2, 0.18, 1.0]}
        radius={0.05}
        smoothness={4}
        position={[0, 0.09, 0]}
        castShadow
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.24} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[1.08, 0.03, 0.88]} radius={0.03} position={[0, 0.19, 0]}>
        <meshStandardMaterial color="#E7E2D8" roughness={0.5} />
      </RoundedBox>
      <group ref={discRef} position={[-0.12, 0.22, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.03, 40]} />
          <meshStandardMaterial color="#1C1917" roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.26, 40]} />
          <meshBasicMaterial color="#44403C" />
        </mesh>
        <mesh position={[0, 0.018, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.01, 28]} />
          <meshStandardMaterial color="#263C32" roughness={0.4} />
        </mesh>
        <mesh position={[0.07, 0.025, 0]}>
          <boxGeometry args={[0.05, 0.005, 0.02]} />
          <meshBasicMaterial color="#F3F1E9" />
        </mesh>
      </group>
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

/** West Island: Growth Path — ascending stepping stones C → Java → Python → AI·Full-stack */
function GrowthPathIsland({
  isWorldOverview,
  isFocused,
  activeStageId,
  reducedMotion,
  onSelectIsland,
  onSelectStage,
}: {
  isWorldOverview: boolean;
  isFocused: boolean;
  activeStageId: string | null;
  reducedMotion: boolean;
  onSelectIsland: () => void;
  onSelectStage: (id: string) => void;
}) {
  const flagRef = useRef<THREE.Group>(null);
  const total = growthStages.length;

  const steps = useMemo(
    () =>
      growthStages.map((stage, idx) => {
        const spread = (idx - (total - 1) / 2) * 2.2;
        const h = 0.3 + idx * 0.38;
        return {
          stage,
          h,
          pos: [spread * 0.707, h / 2, -spread * 0.707] as [
            number,
            number,
            number,
          ],
        };
      }),
    [total]
  );

  const pathPoints = useMemo(
    () =>
      steps.map((s) => new THREE.Vector3(s.pos[0], s.h + 0.04, s.pos[2])),
    [steps]
  );

  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = reducedMotion
        ? 0.1
        : Math.sin(clock.getElapsedTime() * 1.6) * 0.25;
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
        <meshStandardMaterial color="#F3F1E9" roughness={0.48} />
      </RoundedBox>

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
            <RoundedBox
              args={[1.5, h, 1.5]}
              radius={0.08}
              smoothness={4}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#FFFFFF" roughness={0.22} metalness={0.05} />
            </RoundedBox>
            <RoundedBox
              args={[1.3, 0.06, 1.3]}
              radius={0.04}
              position={[0, h / 2 + 0.02, 0]}
            >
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

      {last && (
        <group
          ref={flagRef}
          position={[last.pos[0] + 0.45, last.h + 0.02, last.pos[2] - 0.45]}
        >
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.9, 10]} />
            <meshStandardMaterial color="#78716C" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0.18, 0.75, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.02]} />
            <meshStandardMaterial color="#263C32" roughness={0.4} />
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
            className="whitespace-nowrap rounded-2xl border border-[#D9D0BB] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#A77D53]" />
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
  emissiveBoost,
  reducedMotion,
  onSelect,
  onOpenResume,
}: {
  isWorldOverview: boolean;
  isFocused: boolean;
  emissiveBoost: number;
  reducedMotion: boolean;
  onSelect: () => void;
  onOpenResume: () => void;
}) {
  return (
    <group position={ISLAND_CENTERS.hub}>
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
        <meshStandardMaterial color="#F3F1E9" roughness={0.45} />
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
        <RoundedBox args={[2.3, 0.14, 1.3]} radius={0.05} position={[0, 0.52, 0]} castShadow>
          <meshStandardMaterial color="#D9D0BB" roughness={0.42} />
        </RoundedBox>
        {[-0.95, 0.95].map((x) => (
          <RoundedBox key={x} args={[0.1, 0.5, 1.05]} radius={0.03} position={[x, 0.25, 0]} castShadow>
            <meshStandardMaterial color="#A77D53" roughness={0.55} />
          </RoundedBox>
        ))}
        <RoundedBox args={[1.55, 0.78, 0.1]} radius={0.04} position={[0, 1.05, -0.2]} castShadow>
          <meshStandardMaterial color="#202622" roughness={0.3} metalness={0.12} />
        </RoundedBox>
        <RoundedBox args={[1.42, 0.66, 0.02]} radius={0.02} position={[0, 1.05, -0.14]}>
          <meshStandardMaterial
            color="#064E3B"
            emissive="#065F46"
            emissiveIntensity={0.25 + emissiveBoost * 0.6}
            roughness={0.25}
          />
        </RoundedBox>
        {[1.22, 1.1, 0.98, 0.86].map((y, idx) => (
          <mesh key={idx} position={[-0.22 + idx * 0.06, y, -0.12]}>
            <boxGeometry args={[0.72 - idx * 0.08, 0.045, 0.01]} />
            <meshBasicMaterial color={idx === 1 ? "#6EE7B7" : "#34D399"} />
          </mesh>
        ))}
        <mesh position={[0, 0.68, -0.22]}>
          <boxGeometry args={[0.18, 0.24, 0.08]} />
          <meshStandardMaterial color="#D6D3CD" roughness={0.3} />
        </mesh>
        <mesh position={[0.88, 0.7, 0.15]} castShadow>
          <cylinderGeometry args={[0.14, 0.11, 0.22, 14]} />
          <meshStandardMaterial color="#A77D53" roughness={0.55} />
        </mesh>
        <mesh position={[0.88, 0.9, 0.15]} castShadow>
          <dodecahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#263C32" roughness={0.55} />
        </mesh>
      </group>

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

      <group
        position={[-1.15, 0.16, 2.75]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenResume();
        }}
      >
        <RoundedBox args={[1.4, 0.2, 0.9]} radius={0.06} castShadow>
          <meshStandardMaterial color="#202622" roughness={0.3} />
        </RoundedBox>
        {isFocused && (
          <Html center position={[0, 0.42, 0]} zIndexRange={[18, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenResume();
              }}
              className="whitespace-nowrap rounded-full bg-[#263C32] px-3 py-1 text-[11px] font-semibold text-white shadow-md transition hover:bg-stone-900"
            >
              📄 打开全栈简历 PDF
            </button>
          </Html>
        )}
      </group>

      <VinylTurntable isFocused={isFocused} reducedMotion={reducedMotion} />

      {isWorldOverview && (
        <Html center position={[0, 2.35, 0]} zIndexRange={[22, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="whitespace-nowrap rounded-2xl border border-[#D9D0BB] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#263C32] text-[10px] font-bold text-white">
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
  const bookColors = ["#263C32", "#2563EB", "#A77D53"];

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
        <meshStandardMaterial color="#F3F1E9" roughness={0.45} />
      </RoundedBox>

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
            <RoundedBox args={[1.45, 0.14, 1.1]} radius={0.05} position={[0, 0, 0]} castShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
            </RoundedBox>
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
            className="whitespace-nowrap rounded-2xl border border-[#D9D0BB] bg-white/95 px-4 py-2.5 text-left shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#A77D53]" />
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

  const desiredBg = useMemo(() => new THREE.Color(preset.background), [preset.background]);
  const desiredFog = useMemo(() => new THREE.Color(preset.fogColor), [preset.fogColor]);
  const desiredAmb = useMemo(() => new THREE.Color(preset.ambientColor), [preset.ambientColor]);
  const desiredDirColor = useMemo(
    () => new THREE.Color(preset.directionalColor),
    [preset.directionalColor]
  );
  const desiredFillColor = useMemo(() => new THREE.Color(preset.fillColor), [preset.fillColor]);
  const desiredDirPos = useMemo(
    () => new THREE.Vector3(...preset.directionalPosition),
    [preset.directionalPosition]
  );

  useFrame((_, delta) => {
    const step = reducedMotion ? 1 : Math.min(1, delta * 3.5);
    if (bgRef.current) bgRef.current.lerp(desiredBg, step);
    if (fogRef.current) {
      fogRef.current.color.lerp(desiredFog, step);
      fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, preset.fogNear, step);
      fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, preset.fogFar, step);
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
      <fog
        ref={fogRef}
        attach="fog"
        args={[preset.fogColor, preset.fogNear, preset.fogFar]}
      />

      {quality.envResolution > 0 && (
        <Environment resolution={quality.envResolution} frames={1} key={preset.id}>
          <Lightformer
            form="rect"
            intensity={preset.isDarkScene ? 0.65 : 1.5}
            position={[0, 12, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[24, 24, 1]}
            color={preset.lightformers[0]}
          />
          <Lightformer
            form="rect"
            intensity={preset.isDarkScene ? 0.85 : 0.9}
            position={[16, 6, 12]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[14, 8, 1]}
            color={preset.lightformers[1]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            position={[-14, 6, -12]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[14, 8, 1]}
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
      />
      <directionalLight
        ref={fillRef}
        position={[-16, 12, -16]}
        color={preset.fillColor}
        intensity={preset.fillIntensity}
      />
    </>
  );
}

/** Single Centralized Camera Controller — enforces user priority & state machine */
function ArchipelagoCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  const activeIsland = useWorldStore((s) => s.activeIsland);
  const activeProjectSlug = useWorldStore((s) => s.activeProjectSlug);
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
    size.width,
    size.height,
  ]);

  // Trigger camera transition when explicit program request or macro drill-down occurs
  useEffect(() => {
    userHasTakenOverRef.current = false;
    isAutoTransitioningRef.current = true;
  }, [cameraRequestId, expandedMacroId, activeIsland, activeProjectSlug]);

  // Auto-advance intro -> overview after 2.4s (unless reducedMotion or user interacted)
  useEffect(() => {
    if (cameraMode !== "intro") return;
    if (reducedMotion) {
      completeIntro();
      return;
    }
    const timer = window.setTimeout(() => {
      completeIntro();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [cameraMode, reducedMotion, completeIntro]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (!isAutoTransitioningRef.current || userHasTakenOverRef.current) {
      controlsRef.current.update();
      return;
    }

    const step = reducedMotion ? 1 : Math.min(1, delta * 4.8);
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
      minZoom={13}
      maxZoom={95}
      maxPolarAngle={Math.PI / 2.15}
      minPolarAngle={0.35}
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
  posts,
}: {
  posts: ArchipelagoPostSummary[];
}) {
  const {
    activeIsland,
    activeProjectSlug,
    activePostSlug,
    activeGrowthStage,
    environmentPreset,
    qualityTier,
    reducedMotion,
    flyToIsland,
    selectProject,
    openBlogPost,
    setResumeDrawerOpen,
    setGrowthStage,
    reportSceneError,
  } = useWorldStore();

  const isWorld = activeIsland === "world";
  const activeProject = portfolioProjectMap[activeProjectSlug];
  const preset = ENVIRONMENT_PRESETS[environmentPreset];
  const quality = QUALITY_CONFIGS[qualityTier];

  return (
    <div
      className="h-full w-full transition-colors duration-500"
      style={{ backgroundColor: preset.background }}
    >
      <Canvas
        orthographic
        shadows={quality.shadows}
        dpr={quality.dpr}
        camera={{ position: [28, 23.5, 28], zoom: 22, near: -120, far: 240 }}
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

        {/* Subtle Architectural Drafting Sea Grid */}
        <Grid
          position={[0, -0.55, 0]}
          args={[96, 96]}
          cellSize={2}
          cellThickness={0.45}
          cellColor={preset.gridCellColor}
          sectionSize={8}
          sectionThickness={0.85}
          sectionColor={preset.gridSectionColor}
          fadeDistance={75}
          fadeStrength={1.2}
        />

        {quality.contactShadows && (
          <ContactShadows
            position={[0, -0.39, 0]}
            opacity={preset.isDarkScene ? 0.35 : 0.16}
            scale={56}
            blur={2.4}
            far={8}
          />
        )}

        <NaturalIslandScenery
          presetId={environmentPreset}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
        />

        {/* Inter-Island Data Transit Bridges */}
        <TransitBridge
          from={ISLAND_CENTERS.hub}
          to={ISLAND_CENTERS.portfolio}
          color={activeProject.accent}
          reducedMotion={reducedMotion}
        />
        <TransitBridge
          from={ISLAND_CENTERS.hub}
          to={ISLAND_CENTERS.library}
          color="#A77D53"
          reducedMotion={reducedMotion}
        />
        <TransitBridge
          from={ISLAND_CENTERS.hub}
          to={ISLAND_CENTERS.growth}
          color="#8C9B88"
          reducedMotion={reducedMotion}
        />

        {/* Island 1: Center Developer Hub */}
        <DeveloperHubIsland
          isWorldOverview={isWorld}
          isFocused={activeIsland === "hub"}
          emissiveBoost={preset.emissiveBoost}
          reducedMotion={reducedMotion}
          onSelect={() => flyToIsland("hub")}
          onOpenResume={() => setResumeDrawerOpen(true)}
        />

        {/* Island 2: East Unified Portfolio Exhibition Island */}
        <IsometricProjectCluster
          spec={activeProject.spec}
          origin={ISLAND_CENTERS.portfolio}
          islandTitle="个人作品集"
          islandSubtitle="点击进入 3D 架构展台 · 支持多项目切换 →"
          islandTint={activeProject.tint}
          islandBorder={activeProject.border}
          isFocusedIsland={activeIsland === "portfolio"}
          isWorldOverview={isWorld}
          onSelectIsland={() => flyToIsland("portfolio")}
          projects={portfolioProjects}
          onSelectProject={(slug) => selectProject(slug, true)}
          reducedMotion={reducedMotion}
          isDarkScene={preset.isDarkScene}
        />

        {/* Island 3: West Growth Path */}
        <GrowthPathIsland
          isWorldOverview={isWorld}
          isFocused={activeIsland === "growth"}
          activeStageId={activeGrowthStage}
          reducedMotion={reducedMotion}
          onSelectIsland={() => flyToIsland("growth")}
          onSelectStage={(id) => setGrowthStage(id)}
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
