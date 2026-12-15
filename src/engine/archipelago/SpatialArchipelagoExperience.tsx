"use client";

import React, { Component, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Download,
  FileText,
  GitBranch,
  Globe,
  HelpCircle,
  Moon,
  Pause,
  Play,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  User,
  X,
} from "lucide-react";
import {
  portfolioProjectMap,
  portfolioProjects,
} from "@/data/architectures";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";
import type { ArchitectureInsightSpec } from "@/schemas/architecture.schema";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import {
  SCENIC_VIEW_META,
  type ScenicViewId,
} from "@/engine/archipelago/cameraMachine";
import {
  useWorldStore,
  type IslandId,
} from "@/engine/archipelago/useWorldStore";
import {
  ENVIRONMENT_PRESETS,
  ENVIRONMENT_PRESET_ORDER,
  QUALITY_CONFIGS,
  QUALITY_TIER_ORDER,
  detectDefaultQualityTier,
  type EnvironmentPresetId,
} from "@/engine/archipelago/environmentPresets";
import type { ArchipelagoPostSummary } from "@/engine/archipelago/ArchipelagoCanvas";
import Archipelago2DFallback from "@/engine/archipelago/Archipelago2DFallback";
import Arch2DFlow from "@/engine/arch3d/fallback/Arch2DFlow";
import { TechBadge } from "@/components/TechBadge";
import MusicPlayer from "@/components/MusicPlayer";
import SocialRail from "@/components/SocialRail";
import { growthStages } from "@/data/growth";

const ArchipelagoCanvas = dynamic(
  () => import("@/engine/archipelago/ArchipelagoCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-[#F3F1E9] text-xs font-medium text-stone-600">
        <div className="text-sm font-extrabold tracking-tight text-[#202622]">
          SHAWN&apos;S ISLAND · 工程群岛
        </div>
        <div>正在加载全屏 3D 等轴测工程群岛，顶部导航与简历入口已就绪...</div>
      </div>
    ),
  }
);

class SceneWebGLErrorBoundary extends Component<
  {
    onError: (msg: string) => void;
    fallback: React.ReactNode;
    children: React.ReactNode;
  },
  { hasError: boolean }
> {
  constructor(props: {
    onError: (msg: string) => void;
    fallback: React.ReactNode;
    children: React.ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error.message || "3D 场景初始化失败");
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const softBadgeTones: Record<ArchitectureInsightSpec["badgeTone"], string> = {
  emerald: "bg-[#F2F6F3] text-[#42634F] border-[#E1EAE3]",
  rose: "bg-[#F8F3F2] text-[#835B56] border-[#EBDFDD]",
  amber: "bg-[#F8F5EE] text-[#7A6542] border-[#EBE3D3]",
  blue: "bg-[#F2F5F8] text-[#4D6378] border-[#E0E7EE]",
  violet: "bg-[#F5F3F8] text-[#5F5675] border-[#E5E0EC]",
};

const DOCK_ITEMS: { id: IslandId; label: string }[] = [
  { id: "world", label: "全景群岛" },
  { id: "hub", label: "个人主岛" },
  { id: "portfolio", label: "个人作品集" },
  { id: "growth", label: "成长之路" },
  { id: "library", label: "工程文献馆" },
];

const QUICK_ROUTES: { href: string; label: string }[] = [
  { href: "/about", label: "关于" },
  { href: "/projects", label: "项目" },
  { href: "/skills", label: "技能" },
  { href: "/contact", label: "联系" },
];

const PRESET_ICONS: Record<EnvironmentPresetId, React.ReactNode> = {
  dawn: <Sunrise className="h-3 w-3" />,
  day: <Sun className="h-3 w-3" />,
  sunset: <Sunset className="h-3 w-3" />,
  night: <Moon className="h-3 w-3" />,
};

const SCENIC_VIEWS: ScenicViewId[] = [
  "overview",
  "residence",
  "mountains",
  "harbor",
];

const HUB_ICONS = [
  "Java",
  "Spring Boot",
  "Python",
  "FastAPI",
  "LangChain",
  "Next.js",
  "Vue 3",
  "MySQL",
  "Redis",
  "Docker",
];

export default function SpatialArchipelagoExperience({
  posts,
}: {
  posts: ArchipelagoPostSummary[];
}) {
  const {
    activeIsland,
    activeProjectSlug,
    activePostSlug,
    resumeDrawerOpen,
    activeGrowthStage,
    scenicView,
    cameraMode,
    environmentPreset,
    qualityTier,
    reducedMotion,
    sceneFallback2D,
    flyToIsland,
    setScenicView,
    selectProject,
    openBlogPost,
    setResumeDrawerOpen,
    setGrowthStage,
    jumpFromPostToNode,
    skipIntro,
    returnToOverview,
    setEnvironmentPreset,
    setQualityTier,
    setReducedMotion,
    setSceneFallback2D,
    reportSceneError,
    handleEscape,
  } = useWorldStore();

  const {
    viewMode,
    expandedMacroId,
    selectedSubId,
    activeInsightId,
    activeScenarioId,
    currentStepIndex,
    isPlaying,
    setViewMode,
    focusMacro,
    selectSubModule,
    selectInsight,
    startScenario,
    nextStep,
    prevStep,
    setPlaying,
  } = useArchStore();

  const [resumeTrack, setResumeTrack] = useState<RoleTrackKey>("java_fullstack");
  const [showQAForMacro, setShowQAForMacro] = useState<string | null>(null);
  const [showQualityPanel, setShowQualityPanel] = useState(false);

  // Sync prefers-reduced-motion & default quality tier on mount
  useEffect(() => {
    const mq =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const initialReduced = mq?.matches ?? false;
    setReducedMotion(initialReduced);
    setQualityTier(detectDefaultQualityTier({ reducedMotion: initialReduced }));

    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setReducedMotion, setQualityTier]);

  // Sync URL ?view= and ?preset= on mount (safe for static export)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view") as ScenicViewId | null;
    const presetParam = params.get("preset") as EnvironmentPresetId | null;
    if (presetParam && ENVIRONMENT_PRESET_ORDER.includes(presetParam)) {
      setEnvironmentPreset(presetParam);
    }
    if (viewParam && SCENIC_VIEWS.includes(viewParam)) {
      setScenicView(viewParam);
    }
  }, [setEnvironmentPreset, setScenicView]);

  // Global ESC layered exit handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      handleEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleEscape]);

  const activeProjectMeta = useMemo(() => {
    if (activeIsland !== "portfolio") return null;
    return portfolioProjectMap[activeProjectSlug];
  }, [activeIsland, activeProjectSlug]);

  const activeProjectSpec = activeProjectMeta?.spec ?? null;

  const activeScenario = useMemo(() => {
    if (!activeProjectSpec || !activeScenarioId) return null;
    return (
      activeProjectSpec.scenarios.find((s) => s.id === activeScenarioId) ?? null
    );
  }, [activeProjectSpec, activeScenarioId]);

  const activeStep = activeScenario?.steps[currentStepIndex] ?? null;

  const activePost = useMemo(
    () => posts.find((p) => p.slug === activePostSlug) ?? null,
    [posts, activePostSlug]
  );

  useEffect(() => {
    if (!isPlaying || !activeProjectSpec || !activeScenarioId) return;
    const timer = setInterval(() => nextStep(activeProjectSpec), 3200);
    return () => clearInterval(timer);
  }, [isPlaying, activeProjectSpec, activeScenarioId, currentStepIndex, nextStep]);

  const currentResume = candidateProfile.tracks[resumeTrack];

  const selectedGrowth =
    growthStages.find((s) => s.id === activeGrowthStage) ??
    growthStages.find((s) => s.status === "current") ??
    growthStages[0];

  const isNight =
    !sceneFallback2D && ENVIRONMENT_PRESETS[environmentPreset].isDarkScene;

  const pillSurface = isNight
    ? "border-white/15 bg-[#202622]/90 text-[#F3F1E9]"
    : "border-[#D9D0BB] bg-white/92 text-[#202622]";

  const hideBottomRightControls =
    resumeDrawerOpen || Boolean(activePost) || Boolean(activeProjectSpec);

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden transition-colors duration-500 ${
        isNight ? "bg-[#172126]" : "bg-[#F3F1E9]"
      }`}
    >
      {/* Full-Viewport 3D Archipelago OR 2D Project Fallback OR 2D Archipelago Fallback */}
      {sceneFallback2D ? (
        <Archipelago2DFallback posts={posts} />
      ) : activeProjectSpec && viewMode === "2d" ? (
        <div className="h-full w-full pt-16 lg:pr-[356px]">
          <Arch2DFlow spec={activeProjectSpec} />
        </div>
      ) : (
        <SceneWebGLErrorBoundary
          onError={(msg) => reportSceneError(msg)}
          fallback={<Archipelago2DFallback posts={posts} />}
        >
          <ArchipelagoCanvas posts={posts} />
        </SceneWebGLErrorBoundary>
      )}

      {/* Top Floating Minimalist Spatial Header & Camera Fly-To Dock */}
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-30 flex items-center justify-between gap-2 px-4 sm:px-5">
        {/* Left Brand Pill */}
        <button
          type="button"
          onClick={() => flyToIsland("world")}
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-sm backdrop-blur-md transition ${pillSurface}`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#263C32] text-[10px] font-bold text-white">
            LS
          </span>
          <span>SHAWN · 刘朔</span>
          <span
            className={`hidden sm:inline ${
              isNight ? "text-stone-400" : "text-stone-500"
            }`}
          >
            · 全栈开发
          </span>
        </button>

        {/* Center Camera Fly-To Island Dock */}
        <nav
          aria-label="群岛空间导航"
          className={`pointer-events-auto flex max-w-[54vw] items-center gap-0.5 overflow-x-auto rounded-full border p-1 shadow-sm backdrop-blur-md ${pillSurface}`}
        >
          {DOCK_ITEMS.map((item) => {
            const active = activeIsland === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (sceneFallback2D) setSceneFallback2D(false);
                  flyToIsland(item.id);
                }}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? isNight
                      ? "bg-[#F3F1E9] font-semibold text-[#202622] shadow-2xs"
                      : "bg-[#202622] font-semibold text-white shadow-2xs"
                    : isNight
                      ? "text-stone-300 hover:bg-white/10 hover:text-white"
                      : "text-stone-600 hover:bg-[#EFECE6] hover:text-stone-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <span
            className={`mx-1 hidden h-3.5 w-px md:inline-block ${
              isNight ? "bg-white/15" : "bg-[#D9D0BB]"
            }`}
          />
          {QUICK_ROUTES.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition md:inline-flex ${
                isNight
                  ? "text-stone-300 hover:bg-white/10 hover:text-white"
                  : "text-stone-500 hover:bg-[#EFECE6] hover:text-stone-900"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </nav>

        {/* Right: Music Player + Resume Action Pill */}
        <div className="pointer-events-auto flex items-center gap-2">
          <MusicPlayer />
          <button
            type="button"
            onClick={() => setResumeDrawerOpen(!resumeDrawerOpen)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition ${pillSurface}`}
          >
            <FileText
              className={`h-3.5 w-3.5 ${
                isNight ? "text-[#8C9B88]" : "text-[#263C32]"
              }`}
            />
            <span className="hidden sm:inline">简历 PDF</span>
          </button>
        </div>
      </header>

      {/* Left vertical personal platform icon rail */}
      <SocialRail />

      {/* Explicit Back-to-Overview / Skip-Intro Pill (desktop & mobile accessible) */}
      {!sceneFallback2D &&
        !resumeDrawerOpen &&
        !activePost &&
        (activeIsland !== "world" ||
          scenicView !== "overview" ||
          cameraMode === "intro") && (
          <div className="fixed right-4 top-16 z-20 lg:right-5">
            {(activeIsland !== "world" && activeIsland !== "portfolio") ||
            scenicView !== "overview" ? (
              <button
                type="button"
                onClick={returnToOverview}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition ${pillSurface}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                返回全景 (ESC)
              </button>
            ) : activeIsland === "world" && cameraMode === "intro" ? (
              <button
                type="button"
                onClick={skipIntro}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition ${pillSurface}`}
              >
                跳过入场运镜 (ESC)
              </button>
            ) : null}
          </div>
        )}

      {/* World Overview Editorial Hero Card (bottom-left) + Drag Hint */}
      <AnimatePresence>
        {!sceneFallback2D && activeIsland === "world" && !resumeDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              className={`fixed bottom-5 left-4 z-20 max-w-[340px] rounded-2xl border p-4 shadow-lg backdrop-blur-md sm:left-5 ${
                isNight
                  ? "border-white/15 bg-[#202622]/90 text-[#F3F1E9]"
                  : "border-[#D9D0BB] bg-white/92 text-[#202622]"
              }`}
            >
              <div
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  isNight ? "text-[#8C9B88]" : "text-[#263C32]"
                }`}
              >
                SHAWN&apos;S ISLAND · 2027 届求职作品集
              </div>
              <h1 className="mt-1 text-base font-extrabold leading-snug tracking-tight">
                A World of My Own. Ideas into Reality.
              </h1>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isNight ? "text-stone-300" : "text-stone-600"
                }`}
              >
                探索我的技术实践、项目作品与成长轨迹。
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResumeDrawerOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isNight
                      ? "bg-[#F3F1E9] text-[#202622] hover:bg-white"
                      : "bg-[#263C32] text-white hover:bg-[#1a2b23]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Resume
                </button>
                <button
                  type="button"
                  onClick={() => flyToIsland("portfolio")}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isNight
                      ? "border-white/20 bg-white/5 text-[#F3F1E9] hover:bg-white/10"
                      : "border-[#D9D0BB] bg-[#F3F1E9] text-[#202622] hover:bg-white"
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  Explore Projects
                </button>
              </div>
              <div
                className={`mt-2.5 flex flex-wrap items-center gap-3 border-t pt-2 text-[11px] ${
                  isNight
                    ? "border-white/10 text-stone-300"
                    : "border-[#ECE8DF] text-stone-500"
                }`}
              >
                <Link href="/about" className="hover:underline">
                  个人简介
                </Link>
                <Link href="/projects" className="hover:underline">
                  项目中心
                </Link>
                <Link href="/skills" className="hover:underline">
                  技能栈
                </Link>
                <Link href="/contact" className="hover:underline">
                  联系我
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="pointer-events-none fixed inset-x-0 bottom-5 z-10 hidden justify-center px-4 xl:flex"
            >
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs shadow-sm backdrop-blur-md ${pillSurface}`}
              >
                <Globe
                  className={`h-3.5 w-3.5 ${
                    isNight ? "text-[#8C9B88]" : "text-[#263C32]"
                  }`}
                />
                <span>点击中央住宅、东南码头或导览视角探索主岛</span>
                <span className="text-stone-400">｜ 拖拽旋转 · 滚轮缩放</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom-Right Scenic Viewpoint + Environment Preset & Quality Controls */}
      {!sceneFallback2D && !hideBottomRightControls && (
        <div className="fixed bottom-5 right-4 z-20 flex flex-col items-end gap-2 sm:right-5">
          {activeIsland === "world" && (
            <div
              role="group"
              aria-label="主岛导览视角"
              className={`flex items-center gap-0.5 rounded-full border p-1 shadow-sm backdrop-blur-md ${pillSurface}`}
            >
              {SCENIC_VIEWS.map((viewId) => {
                const active = scenicView === viewId;
                return (
                  <button
                    key={viewId}
                    type="button"
                    onClick={() => setScenicView(viewId)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? isNight
                          ? "bg-[#F3F1E9] font-semibold text-[#202622]"
                          : "bg-[#202622] font-semibold text-white"
                        : isNight
                          ? "text-stone-300 hover:bg-white/10"
                          : "text-stone-600 hover:bg-[#EFECE6]"
                    }`}
                  >
                    {SCENIC_VIEW_META[viewId].label}
                  </button>
                );
              })}
            </div>
          )}
          {showQualityPanel && (
            <div
              className={`rounded-2xl border p-2.5 shadow-lg backdrop-blur-md ${
                isNight
                  ? "border-white/15 bg-[#202622]/90 text-[#F3F1E9]"
                  : "border-[#D9D0BB] bg-white/92 text-[#202622]"
              }`}
            >
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                渲染画质与降级
              </div>
              <div className="flex items-center gap-1">
                {QUALITY_TIER_ORDER.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setQualityTier(tier)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      qualityTier === tier
                        ? "bg-[#263C32] text-white"
                        : isNight
                          ? "bg-white/5 text-stone-300 hover:bg-white/15"
                          : "bg-[#F3F1E9] text-stone-700 hover:bg-[#EAE5D9]"
                    }`}
                  >
                    {QUALITY_CONFIGS[tier].label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSceneFallback2D(true)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    isNight
                      ? "bg-white/5 text-stone-300 hover:bg-white/15"
                      : "bg-[#F3F1E9] text-stone-700 hover:bg-[#EAE5D9]"
                  }`}
                >
                  2D 视图
                </button>
              </div>
            </div>
          )}

          <div
            className={`flex items-center gap-1 rounded-full border p-1 shadow-sm backdrop-blur-md ${pillSurface}`}
          >
            {ENVIRONMENT_PRESET_ORDER.map((id) => {
              const cfg = ENVIRONMENT_PRESETS[id];
              const active = environmentPreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={`${cfg.label} (${cfg.atmosphereHint})`}
                  onClick={() => setEnvironmentPreset(id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? isNight
                        ? "bg-[#F3F1E9] font-semibold text-[#202622]"
                        : "bg-[#263C32] font-semibold text-white"
                      : isNight
                        ? "text-stone-300 hover:bg-white/10"
                        : "text-stone-600 hover:bg-[#EFECE6]"
                  }`}
                >
                  {PRESET_ICONS[id]}
                  <span className="hidden sm:inline">{cfg.label}</span>
                </button>
              );
            })}
            <span
              className={`mx-0.5 h-3.5 w-px ${
                isNight ? "bg-white/15" : "bg-[#D9D0BB]"
              }`}
            />
            <button
              type="button"
              title="画质档位与 2D 模式"
              onClick={() => setShowQualityPanel(!showQualityPanel)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                showQualityPanel
                  ? "bg-[#263C32] text-white"
                  : isNight
                    ? "text-stone-300 hover:bg-white/10"
                    : "text-stone-600 hover:bg-[#EFECE6]"
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span className="hidden sm:inline">
                {QUALITY_CONFIGS[qualityTier].label}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Growth Path Timeline Card */}
      <AnimatePresence>
        {!sceneFallback2D && activeIsland === "growth" && !resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-0 bottom-5 z-20 mx-auto w-[calc(100vw-2.5rem)] max-w-2xl rounded-2xl border border-[#D9D0BB] bg-white/94 p-4 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                GROWTH PATH · 成长之路
              </span>
              <Link
                href="/about"
                className="rounded-full border border-[#D9D0BB] bg-[#F3F1E9] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#263C32] hover:bg-white"
              >
                完整履历与奖项 →
              </Link>
            </div>

            <div className="mt-3 flex items-center">
              {growthStages.map((stage, idx) => {
                const selected = selectedGrowth.id === stage.id;
                return (
                  <React.Fragment key={stage.id}>
                    <button
                      type="button"
                      onClick={() => setGrowthStage(stage.id)}
                      className="group flex shrink-0 flex-col items-center gap-1"
                    >
                      <span
                        className={`flex h-8 min-w-8 items-center justify-center rounded-full border-2 px-2 text-[11px] font-extrabold transition ${
                          selected
                            ? "text-white shadow-sm"
                            : "bg-white text-stone-700 group-hover:scale-105"
                        }`}
                        style={{
                          borderColor: stage.color,
                          backgroundColor: selected ? stage.color : undefined,
                        }}
                      >
                        {stage.language}
                      </span>
                      <span
                        className={`text-[10px] ${
                          selected
                            ? "font-semibold text-stone-800"
                            : "text-stone-400"
                        }`}
                      >
                        {stage.period}
                      </span>
                    </button>
                    {idx < growthStages.length - 1 && (
                      <span className="mx-1 mb-4 h-px flex-1 border-t border-dashed border-stone-300" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="mt-3 border-t border-[#ECEAE3] pt-3">
              <div className="text-sm font-bold text-stone-900">
                {selectedGrowth.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {selectedGrowth.summary}
              </p>
              <ul className="mt-2 space-y-1 text-[11.5px] text-stone-600">
                {selectedGrowth.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: h.startsWith("待补充")
                          ? "#D6D3D1"
                          : selectedGrowth.color,
                      }}
                    />
                    <span
                      className={
                        h.startsWith("待补充") ? "italic text-stone-400" : ""
                      }
                    >
                      {h}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Developer Hub Focused Compact Bottom Card */}
      <AnimatePresence>
        {!sceneFallback2D && activeIsland === "hub" && !resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-5 z-20 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border border-[#D9D0BB] bg-white/94 p-4 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-[#263C32]" />
                <span className="text-sm font-extrabold text-stone-900">
                  刘朔 · 全栈开发工程师
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                2027 届 · GPA 前 10%
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
              <div className="rounded-lg bg-[#F3F1E9] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">
                  ~1.5w行
                </div>
                <div className="text-[10px] text-stone-500">核心代码</div>
              </div>
              <div className="rounded-lg bg-[#F3F1E9] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">
                  MRR 0.596
                </div>
                <div className="text-[10px] text-stone-500">混合检索</div>
              </div>
              <div className="rounded-lg bg-[#F3F1E9] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">
                  7,000+ QPS
                </div>
                <div className="text-[10px] text-stone-500">压测调优</div>
              </div>
              <div className="rounded-lg bg-[#F3F1E9] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">
                  217项
                </div>
                <div className="text-[10px] text-stone-500">单测通过</div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {HUB_ICONS.map((t) => (
                <TechBadge key={t} name={t} compact />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE3] pt-2.5 text-xs">
              <div className="flex items-center gap-3 text-[11px] font-medium text-stone-600">
                <Link href="/about" className="hover:text-[#263C32] hover:underline">
                  个人简介
                </Link>
                <Link href="/skills" className="hover:text-[#263C32] hover:underline">
                  技能树
                </Link>
                <Link href="/contact" className="hover:text-[#263C32] hover:underline">
                  联系方式
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setResumeDrawerOpen(true)}
                className="font-semibold text-[#263C32] hover:underline"
              >
                预览简历 →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portfolio Island Overlay */}
      <AnimatePresence>
        {!sceneFallback2D &&
          activeProjectSpec &&
          activeProjectMeta &&
          !resumeDrawerOpen && (
            <>
              {/* Top-Left Portfolio Project Switcher + Scenario Flow Pills & 3D/2D Toggle */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="fixed left-4 top-16 z-20 flex flex-col items-start gap-2 sm:left-5"
              >
                <div
                  role="tablist"
                  aria-label="个人作品集项目切换"
                  className="flex flex-wrap items-center gap-1 rounded-full border border-[#D9D0BB] bg-white/94 p-1 shadow-sm backdrop-blur-md"
                >
                  {portfolioProjects.map((proj) => {
                    const selected = activeProjectSlug === proj.slug;
                    return (
                      <button
                        key={proj.slug}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setShowQAForMacro(null);
                          selectProject(proj.slug, true);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition ${
                          selected
                            ? "bg-[#202622] font-semibold text-white shadow-2xs"
                            : "font-medium text-stone-600 hover:bg-[#EFECE6] hover:text-stone-900"
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: selected ? "#FFFFFF" : proj.accent,
                          }}
                        />
                        <span>
                          {proj.code} {proj.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {activeProjectSpec.scenarios.map((sc) => {
                    const active = activeScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => startScenario(active ? null : sc.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-md transition ${
                          active
                            ? "border-[#202622] bg-[#202622] text-white"
                            : "border-[#D9D0BB] bg-white/92 text-stone-700 hover:bg-white"
                        }`}
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                        {sc.name}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === "3d" ? "2d" : "3d")}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D9D0BB] bg-white/92 px-2.5 py-1 text-[11px] font-medium text-stone-600 shadow-2xs backdrop-blur-md hover:bg-white"
                  >
                    {viewMode === "3d" ? (
                      <>
                        <GitBranch className="h-3 w-3" /> 2D 拓扑
                      </>
                    ) : (
                      <>
                        <Box className="h-3 w-3" /> 3D 等轴测
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={returnToOverview}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D9D0BB] bg-white/92 px-2.5 py-1 text-[11px] font-medium text-stone-600 shadow-2xs backdrop-blur-md hover:bg-white"
                  >
                    <ArrowLeft className="h-3 w-3" /> 全景
                  </button>
                </div>
              </motion.div>

              {/* Bottom-Left Scenario Step Player */}
              {activeScenario && activeStep && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  className="fixed bottom-4 left-4 z-20 w-[calc(100vw-2rem)] max-w-xl rounded-2xl border border-[#D9D0BB] bg-white/95 p-3.5 shadow-lg backdrop-blur-md sm:left-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#202622] px-2 py-0.5 text-[10px] font-semibold text-white">
                        {currentStepIndex + 1}/{activeScenario.steps.length}
                      </span>
                      <span className="text-xs font-bold text-stone-900">
                        {activeStep.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevStep}
                        disabled={currentStepIndex === 0}
                        className="rounded-md border border-stone-200 p-1 text-stone-600 disabled:opacity-35"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaying(!isPlaying)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#202622] px-2.5 py-1 text-[11px] font-medium text-white"
                      >
                        {isPlaying ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => nextStep(activeProjectSpec)}
                        disabled={
                          currentStepIndex + 1 >= activeScenario.steps.length
                        }
                        className="rounded-md border border-stone-200 p-1 text-stone-600 disabled:opacity-35"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startScenario(null)}
                        className="ml-1 rounded-md px-1.5 py-1 text-[11px] text-stone-400 hover:text-stone-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600">
                    {activeStep.description}
                  </p>
                  {activeStep.payloadHint && (
                    <div className="mt-1.5 truncate rounded-md bg-[#F3F1E9] px-2.5 py-1 font-mono text-[10.5px] text-stone-700">
                      {activeStep.payloadHint}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Right Soft Comper Sidebar */}
              <motion.aside
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className="fixed bottom-4 right-4 top-16 z-20 hidden w-[336px] flex-col gap-2.5 lg:flex"
              >
                <div className="rounded-2xl border border-[#D9D0BB] bg-white/94 p-3.5 shadow-sm backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                      C1 架构洞察 · {activeProjectMeta.code}{" "}
                      {activeProjectMeta.shortName}
                    </span>
                    <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold">
                      <Link
                        href={`/projects/${activeProjectSpec.slug}`}
                        className="text-[#263C32] hover:underline"
                      >
                        详情/评测 →
                      </Link>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1.5">
                    {activeProjectSpec.insights.map((ins) => {
                      const selected = activeInsightId === ins.id;
                      return (
                        <button
                          key={ins.id}
                          type="button"
                          onClick={() =>
                            selectInsight(
                              activeProjectSpec,
                              selected ? null : ins.id
                            )
                          }
                          className={`w-full rounded-xl border px-2.5 py-2 text-left transition ${
                            selected
                              ? "border-stone-400 bg-[#FAF9F5]"
                              : "border-[#EFECE6] bg-white/80 hover:border-[#DFDCD4]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                                  softBadgeTones[ins.badgeTone]
                                }`}
                              >
                                {ins.badge}
                              </span>
                              <span className="text-[10.5px] text-stone-400">
                                {ins.moduleLabel}
                              </span>
                            </div>
                            <ChevronDown
                              className={`h-3 w-3 text-stone-400 transition-transform ${
                                selected ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                          <div className="mt-1 text-xs font-semibold text-stone-800">
                            {ins.title}
                          </div>
                          {selected && (
                            <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                              {ins.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto rounded-2xl border border-[#D9D0BB] bg-white/94 p-3.5 shadow-sm backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                      SYSTEM · 模块层级树
                    </span>
                    <Link
                      href="/projects"
                      className="text-[10.5px] font-medium text-stone-500 hover:text-stone-900"
                    >
                      项目总览
                    </Link>
                  </div>

                  <div className="mt-2 space-y-1 text-xs">
                    {activeProjectSpec.macroModules.map((mod) => {
                      const isOpen = expandedMacroId === mod.id;
                      return (
                        <div key={mod.id}>
                          <button
                            type="button"
                            onClick={() => focusMacro(isOpen ? null : mod.id)}
                            className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition ${
                              isOpen
                                ? "bg-[#F3F1EC] font-bold text-stone-900"
                                : "font-medium text-stone-700 hover:bg-[#FAF9F5]"
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 truncate pr-2">
                              <ChevronRight
                                className={`h-3.5 w-3.5 shrink-0 text-stone-400 transition-transform ${
                                  isOpen ? "rotate-90 text-stone-800" : ""
                                }`}
                              />
                              <span className="truncate">{mod.name}</span>
                            </span>
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: mod.accentColor }}
                            />
                          </button>

                          {isOpen && (
                            <div className="ml-3 mt-1 space-y-1 border-l border-stone-200 pb-1 pl-2.5">
                              {mod.subModules.map((sub) => {
                                const subOpen = selectedSubId === sub.id;
                                return (
                                  <div key={sub.id}>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        selectSubModule(
                                          mod.id,
                                          subOpen ? null : sub.id
                                        )
                                      }
                                      className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-[11.5px] transition ${
                                        subOpen
                                          ? "bg-[#F2F6F3] font-semibold text-stone-900"
                                          : "text-stone-600 hover:bg-stone-50"
                                      }`}
                                    >
                                      <span
                                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                                        style={{
                                          backgroundColor: mod.accentColor,
                                        }}
                                      />
                                      <span className="truncate">
                                        {sub.name}
                                      </span>
                                    </button>

                                    {subOpen && (
                                      <div className="mt-1 rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] p-2 text-[11px] text-stone-600">
                                        <div className="flex items-center gap-1 font-mono text-[10px] text-stone-400">
                                          <Code2 className="h-3 w-3" />
                                          {sub.modulePath}
                                        </div>
                                        <p className="mt-1 leading-relaxed text-stone-700">
                                          {sub.summary}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              <button
                                type="button"
                                onClick={() =>
                                  setShowQAForMacro(
                                    showQAForMacro === mod.id ? null : mod.id
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-stone-500 hover:text-stone-900"
                              >
                                <HelpCircle className="h-3 w-3" />
                                {showQAForMacro === mod.id
                                  ? "收起追问"
                                  : "设计追问 Q&A"}
                              </button>

                              {showQAForMacro === mod.id && (
                                <div className="space-y-1.5 rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] p-2 text-[11px]">
                                  {mod.interviewQAs.map((qa) => (
                                    <div key={qa.question}>
                                      <div className="font-semibold text-stone-900">
                                        Q：{qa.question}
                                      </div>
                                      <p className="mt-0.5 leading-relaxed text-stone-600">
                                        {qa.answer}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>
            </>
          )}
      </AnimatePresence>

      {/* Frosted Editorial Markdown Reader Drawer */}
      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed bottom-4 right-4 top-16 z-30 flex w-[calc(100vw-2rem)] max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#D9D0BB] bg-white/95 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE3] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <BookOpen className="h-3.5 w-3.5 text-[#263C32]" />
                <span className="font-mono">{activePost.date}</span>
                <span>· {activePost.readingMinutes} min</span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/blog/${activePost.slug}`}
                  className="text-xs font-semibold text-[#263C32] hover:underline"
                >
                  独立阅读页 →
                </Link>
                <button
                  type="button"
                  onClick={() => openBlogPost(null)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <h2 className="text-lg font-extrabold leading-snug text-stone-900">
                {activePost.title}
              </h2>

              {activePost.relatedArchNode && (
                <button
                  type="button"
                  onClick={() => {
                    if (sceneFallback2D) setSceneFallback2D(false);
                    jumpFromPostToNode(
                      "ml-tutor",
                      activePost.relatedArchNode!,
                      activePost.relatedScenario
                    );
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#263C32] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-900"
                >
                  <Compass className="h-3.5 w-3.5" />
                  飞往对应 3D 架构模块 →
                </button>
              )}

              <article className="prose prose-stone prose-sm mt-5 max-w-none prose-headings:font-bold prose-table:text-xs">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {activePost.content}
                </ReactMarkdown>
              </article>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted Resume PDF Preview & Download Drawer */}
      <AnimatePresence>
        {resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed bottom-4 right-4 top-16 z-30 flex w-[calc(100vw-2rem)] max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#D9D0BB] bg-white/95 shadow-2xl backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] px-4 py-3">
              <div className="flex items-center gap-1">
                {(
                  ["java_fullstack", "ai_python", "qa_ops"] as RoleTrackKey[]
                ).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setResumeTrack(key)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      resumeTrack === key
                        ? "bg-[#EAE6DD] text-stone-900"
                        : "text-stone-500 hover:bg-stone-100"
                    }`}
                  >
                    {candidateProfile.tracks[key].label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/resume"
                  className="text-xs font-semibold text-[#263C32] hover:underline"
                >
                  完整页
                </Link>
                <a
                  href={currentResume.resumePdfPath}
                  download={currentResume.resumeDownloadName}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#263C32] px-3 py-1 text-xs font-semibold text-white hover:bg-stone-900"
                >
                  <Download className="h-3.5 w-3.5" />
                  下载 PDF
                </a>
                <button
                  type="button"
                  onClick={() => setResumeDrawerOpen(false)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              key={currentResume.resumePdfPath}
              src={currentResume.resumePdfPath}
              title={currentResume.resumeDownloadName}
              className="w-full flex-1 bg-stone-100"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
