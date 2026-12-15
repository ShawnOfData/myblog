"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatePresence, motion } from "framer-motion";
import {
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
  Pause,
  Play,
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
  useWorldStore,
  type IslandId,
} from "@/engine/archipelago/useWorldStore";
import type { ArchipelagoPostSummary } from "@/engine/archipelago/ArchipelagoCanvas";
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
      <div className="flex h-screen w-screen items-center justify-center bg-[#F6F5F0] text-xs font-medium text-stone-500">
        正在加载全屏 3D 等轴测工程群岛...
      </div>
    ),
  }
);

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
    flyToIsland,
    selectProject,
    openBlogPost,
    setResumeDrawerOpen,
    setGrowthStage,
    jumpFromPostToNode,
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

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#F6F5F0]">
      {/* Full-Viewport 3D Archipelago OR 2D Project Fallback */}
      {activeProjectSpec && viewMode === "2d" ? (
        <div className="h-full w-full pt-16 lg:pr-[356px]">
          <Arch2DFlow spec={activeProjectSpec} />
        </div>
      ) : (
        <ArchipelagoCanvas posts={posts} />
      )}

      {/* Top Floating Minimalist Spatial Header & Camera Fly-To Dock */}
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-30 flex items-center justify-between gap-2 px-4 sm:px-5">
        {/* Left Brand Pill */}
        <button
          type="button"
          onClick={() => flyToIsland("world")}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white/90 px-3.5 py-1.5 text-xs font-bold text-stone-900 shadow-sm backdrop-blur-md transition hover:bg-white"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#15803D] text-[10px] font-bold text-white">
            LS
          </span>
          <span>刘朔</span>
          <span className="hidden text-stone-400 sm:inline">· 全栈开发工程师</span>
        </button>

        {/* Center Camera Fly-To Island Dock */}
        <nav className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[#E5E2DA] bg-white/90 p-1 shadow-sm backdrop-blur-md">
          {DOCK_ITEMS.map((item) => {
            const active = activeIsland === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => flyToIsland(item.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-stone-900 font-semibold text-white shadow-2xs"
                    : "text-stone-600 hover:bg-[#EFECE6] hover:text-stone-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Music Player + Resume Action Pill */}
        <div className="pointer-events-auto flex items-center gap-2">
          <MusicPlayer />
          <button
            type="button"
            onClick={() => setResumeDrawerOpen(!resumeDrawerOpen)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur-md transition hover:bg-white"
          >
            <FileText className="h-3.5 w-3.5 text-emerald-700" />
            <span className="hidden sm:inline">简历 PDF</span>
          </button>
        </div>
      </header>

      {/* Left vertical personal platform icon rail */}
      <SocialRail />

      {/* Growth Path Timeline Card */}
      <AnimatePresence>
        {activeIsland === "growth" && !resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-0 bottom-5 z-20 mx-auto w-[calc(100vw-2.5rem)] max-w-2xl rounded-2xl border border-[#E5E2DA] bg-white/94 p-4 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                GROWTH PATH · 成长之路
              </span>
              <span className="rounded-full border border-[#E5E2DA] bg-[#FAF9F5] px-2 py-0.5 text-[10px] text-stone-500">
                持续完善中
              </span>
            </div>

            {/* Horizontal stepper */}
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
                          selected ? "text-white shadow-sm" : "bg-white text-stone-700 group-hover:scale-105"
                        }`}
                        style={{
                          borderColor: stage.color,
                          backgroundColor: selected ? stage.color : undefined,
                        }}
                      >
                        {stage.language}
                      </span>
                      <span className={`text-[10px] ${selected ? "font-semibold text-stone-800" : "text-stone-400"}`}>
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
              <div className="text-sm font-bold text-stone-900">{selectedGrowth.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{selectedGrowth.summary}</p>
              <ul className="mt-2 space-y-1 text-[11.5px] text-stone-600">
                {selectedGrowth.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: h.startsWith("待补充") ? "#D6D3D1" : selectedGrowth.color }}
                    />
                    <span className={h.startsWith("待补充") ? "italic text-stone-400" : ""}>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* World Overview Minimalist Bottom Hint */}
      <AnimatePresence>
        {activeIsland === "world" && !resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white/90 px-4 py-1.5 text-xs text-stone-600 shadow-sm backdrop-blur-md">
              <Globe className="h-3.5 w-3.5 text-emerald-700" />
              <span>点击任意 3D 岛屿或顶部胶囊飞跃进入</span>
              <span className="hidden text-stone-300 sm:inline">｜</span>
              <span className="hidden text-stone-400 sm:inline">
                拖拽旋转 · 滚轮缩放
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Developer Hub Focused Compact Bottom Card */}
      <AnimatePresence>
        {activeIsland === "hub" && !resumeDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-5 z-20 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border border-[#E5E2DA] bg-white/92 p-4 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-700" />
                <span className="text-sm font-extrabold text-stone-900">
                  刘朔 · 全栈开发工程师
                </span>
              </div>
              <span className="text-[11px] text-stone-400">
                2027 届 · GPA 前 10%
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
              <div className="rounded-lg bg-[#F7F6F2] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">~1.5w行</div>
                <div className="text-[10px] text-stone-500">核心代码</div>
              </div>
              <div className="rounded-lg bg-[#F7F6F2] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">MRR 0.596</div>
                <div className="text-[10px] text-stone-500">混合检索</div>
              </div>
              <div className="rounded-lg bg-[#F7F6F2] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">7,000+ QPS</div>
                <div className="text-[10px] text-stone-500">压测调优</div>
              </div>
              <div className="rounded-lg bg-[#F7F6F2] py-1.5">
                <div className="font-mono text-xs font-bold text-stone-900">217项</div>
                <div className="text-[10px] text-stone-500">单测通过</div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {HUB_ICONS.map((t) => (
                <TechBadge key={t} name={t} compact />
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#ECEAE3] pt-2.5 text-xs">
              <span className="text-stone-500">石家庄 / 北京 / 天津 · {candidateProfile.email}</span>
              <button
                type="button"
                onClick={() => setResumeDrawerOpen(true)}
                className="font-semibold text-emerald-700 hover:underline"
              >
                预览简历 →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portfolio Island Overlay: Project Switcher + Scenario Pills + Soft Right Comper Sidebar */}
      <AnimatePresence>
        {activeProjectSpec && activeProjectMeta && !resumeDrawerOpen && (
          <>
            {/* Top-Left Portfolio Project Switcher + Scenario Flow Pills & 3D/2D Toggle */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="fixed left-4 top-16 z-20 flex flex-col items-start gap-2 sm:left-5"
            >
              {/* Unified Portfolio Project Switcher */}
              <div
                role="tablist"
                aria-label="个人作品集项目切换"
                className="flex flex-wrap items-center gap-1 rounded-full border border-[#E5E2DA] bg-white/92 p-1 shadow-sm backdrop-blur-md"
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
                          ? "bg-stone-900 font-semibold text-white shadow-2xs"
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

              {/* Scenario Flow Pills & 3D/2D Toggle */}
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
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-[#E5E2DA] bg-white/90 text-stone-700 hover:bg-white"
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
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DA] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-stone-600 shadow-2xs backdrop-blur-md hover:bg-white"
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
              </div>
            </motion.div>

            {/* Bottom-Left Scenario Step Player */}
            {activeScenario && activeStep && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="fixed bottom-4 left-4 z-20 w-[calc(100vw-2rem)] max-w-xl rounded-2xl border border-[#E5E2DA] bg-white/95 p-3.5 shadow-lg backdrop-blur-md sm:left-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-stone-900 px-2 py-0.5 text-[10px] font-semibold text-white">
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
                      className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white"
                    >
                      {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => nextStep(activeProjectSpec)}
                      disabled={currentStepIndex + 1 >= activeScenario.steps.length}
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
                <p className="mt-1.5 text-xs text-stone-600">{activeStep.description}</p>
                {activeStep.payloadHint && (
                  <div className="mt-1.5 truncate rounded-md bg-[#F7F6F2] px-2.5 py-1 font-mono text-[10.5px] text-stone-700">
                    {activeStep.payloadHint}
                  </div>
                )}
              </motion.div>
            )}

            {/* Right Soft Comper Sidebar (Insights + Collapsible System Tree) */}
            <motion.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              className="fixed bottom-4 right-4 top-16 z-20 hidden w-[336px] flex-col gap-2.5 lg:flex"
            >
              {/* C1 Soft Insights Card */}
              <div className="rounded-2xl border border-[#E5E2DA] bg-white/92 p-3.5 shadow-sm backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                    C1 架构洞察 · {activeProjectMeta.code} {activeProjectMeta.shortName}
                  </span>
                  {activeProjectSpec.slug === "ml-tutor" && (
                    <Link
                      href="/projects/ml-tutor"
                      className="text-[11px] font-medium text-stone-500 hover:text-stone-900"
                    >
                      评测表 →
                    </Link>
                  )}
                </div>

                <div className="mt-2 space-y-1.5">
                  {activeProjectSpec.insights.map((ins) => {
                    const selected = activeInsightId === ins.id;
                    return (
                      <button
                        key={ins.id}
                        type="button"
                        onClick={() =>
                          selectInsight(activeProjectSpec, selected ? null : ins.id)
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

              {/* SYSTEM Collapsible Module Tree */}
              <div className="flex-1 overflow-y-auto rounded-2xl border border-[#E5E2DA] bg-white/92 p-3.5 shadow-sm backdrop-blur-md">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                  SYSTEM · 模块层级树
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
                          <div className="ml-3 mt-1 space-y-1 border-l border-stone-200 pl-2.5 pb-1">
                            {mod.subModules.map((sub) => {
                              const subOpen = selectedSubId === sub.id;
                              return (
                                <div key={sub.id}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      selectSubModule(mod.id, subOpen ? null : sub.id)
                                    }
                                    className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-[11.5px] transition ${
                                      subOpen
                                        ? "bg-[#F2F6F3] font-semibold text-stone-900"
                                        : "text-stone-600 hover:bg-stone-50"
                                    }`}
                                  >
                                    <span
                                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                                      style={{ backgroundColor: mod.accentColor }}
                                    />
                                    <span className="truncate">{sub.name}</span>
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
                                setShowQAForMacro(showQAForMacro === mod.id ? null : mod.id)
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-stone-500 hover:text-stone-900"
                            >
                              <HelpCircle className="h-3 w-3" />
                              {showQAForMacro === mod.id ? "收起追问" : "设计追问 Q&A"}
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

      {/* Frosted Editorial Markdown Reader Drawer (Triggered by Clicking a 3D Book on Library Island) */}
      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed bottom-4 right-4 top-16 z-30 flex w-[calc(100vw-2rem)] max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white/95 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE3] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                <span className="font-mono">{activePost.date}</span>
                <span>· {activePost.readingMinutes} min</span>
              </div>
              <button
                type="button"
                onClick={() => openBlogPost(null)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <h2 className="text-lg font-extrabold leading-snug text-stone-900">
                {activePost.title}
              </h2>

              {activePost.relatedArchNode && (
                <button
                  type="button"
                  onClick={() =>
                    jumpFromPostToNode(
                      "ml-tutor",
                      activePost.relatedArchNode!,
                      activePost.relatedScenario
                    )
                  }
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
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
            className="fixed bottom-4 right-4 top-16 z-30 flex w-[calc(100vw-2rem)] max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white/95 shadow-2xl backdrop-blur-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] px-4 py-3">
              <div className="flex items-center gap-1">
                {(["java_fullstack", "ai_python", "qa_ops"] as RoleTrackKey[]).map(
                  (key) => (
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
                  )
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={currentResume.resumePdfPath}
                  download={currentResume.resumeDownloadName}
                  className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1 text-xs font-semibold text-white hover:bg-stone-800"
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
