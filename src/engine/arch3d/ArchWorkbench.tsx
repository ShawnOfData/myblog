"use client";

import React, { Component, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  GitBranch,
  HelpCircle,
  Layers,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  Workflow,
} from "lucide-react";
import type {
  ArchitectureInsightSpec,
  ArchitectureSpec,
} from "@/schemas/architecture.schema";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import Arch2DFlow from "@/engine/arch3d/fallback/Arch2DFlow";

const Arch3DScene = dynamic(
  () => import("@/engine/arch3d/scene/Arch3DScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-white text-xs text-stone-400">
        正在渲染等轴测架构画布...
      </div>
    ),
  }
);

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// Soft, low-saturation editorial tones (calm warm-stone & muted pastel)
const badgeToneClasses: Record<
  ArchitectureInsightSpec["badgeTone"],
  string
> = {
  emerald: "bg-[#F2F6F3] text-[#42634F] border-[#E1EAE3]",
  rose: "bg-[#F8F3F2] text-[#835B56] border-[#EBDFDD]",
  amber: "bg-[#F8F5EE] text-[#7A6542] border-[#EBE3D3]",
  blue: "bg-[#F2F5F8] text-[#4D6378] border-[#E0E7EE]",
  violet: "bg-[#F5F3F8] text-[#5F5675] border-[#E5E0EC]",
};

export default function ArchWorkbench({
  spec,
  initialNode,
  initialScenario,
  showDetailLink = false,
}: {
  spec: ArchitectureSpec;
  initialNode?: string | null;
  initialScenario?: string | null;
  showDetailLink?: boolean;
}) {
  const {
    viewMode,
    expandedMacroId,
    selectedSubId,
    activeInsightId,
    activeScenarioId,
    currentStepIndex,
    isPlaying,
    showZones,
    setViewMode,
    focusMacro,
    selectSubModule,
    selectInsight,
    startScenario,
    nextStep,
    prevStep,
    setPlaying,
    toggleZones,
    resetOverview,
    applyDeepLink,
  } = useArchStore();

  const [showQAForMacro, setShowQAForMacro] = useState<string | null>(null);

  useEffect(() => {
    resetOverview();
    if (initialNode || initialScenario) {
      applyDeepLink(spec, initialNode, initialScenario);
    }
  }, [spec, initialNode, initialScenario, applyDeepLink, resetOverview]);

  useEffect(() => {
    if (!isPlaying || !activeScenarioId) return;
    const timer = setInterval(() => {
      nextStep(spec);
    }, 3200);
    return () => clearInterval(timer);
  }, [isPlaying, activeScenarioId, currentStepIndex, nextStep, spec]);

  const activeMacro = useMemo(
    () => spec.macroModules.find((m) => m.id === expandedMacroId) ?? null,
    [spec, expandedMacroId]
  );

  const activeScenario = useMemo(
    () => spec.scenarios.find((s) => s.id === activeScenarioId) ?? null,
    [spec, activeScenarioId]
  );

  const activeStep = activeScenario?.steps[currentStepIndex] ?? null;

  return (
    <div className="rounded-[20px] border border-[#E5E2DA] bg-[#F7F6F2] p-2.5 shadow-[0_2px_12px_rgba(24,24,20,0.04)]">
      <div className="flex flex-col gap-2.5 lg:flex-row">
        {/* 1. Left Slim Comper Vertical Tool Rail */}
        <aside className="flex items-center justify-between rounded-2xl border border-[#E6E4DD] bg-white px-2.5 py-1.5 lg:w-12 lg:flex-col lg:justify-start lg:gap-2 lg:px-1.5 lg:py-3">
          <div className="flex items-center gap-1.5 lg:flex-col lg:gap-2">
            <button
              type="button"
              onClick={resetOverview}
              title="复位 C1 全景视图"
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                !expandedMacroId && !activeScenarioId
                  ? "bg-[#EFECE6] text-stone-900"
                  : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleZones}
              title="切换虚线菱形领地底座"
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                showZones
                  ? "bg-[#EFECE6] text-stone-900"
                  : "text-stone-400 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <Layers className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                startScenario(
                  activeScenarioId ? null : spec.scenarios[0]?.id ?? null
                )
              }
              title="播放/关闭核心问答数据流"
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                activeScenarioId
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <Workflow className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === "3d" ? "2d" : "3d")}
              title={
                viewMode === "3d" ? "切换至 2D 平面流程图" : "切换至 3D 等轴测看板"
              }
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                viewMode === "2d"
                  ? "bg-[#EFECE6] text-stone-900"
                  : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              {viewMode === "3d" ? (
                <GitBranch className="h-4 w-4" />
              ) : (
                <Box className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="hidden lg:mt-auto lg:flex lg:flex-col lg:items-center lg:gap-2">
            <button
              type="button"
              onClick={resetOverview}
              title="重置视角"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>

        {/* 2. Center Pure-White Isometric Architecture Canvas */}
        <div className="relative h-[500px] flex-1 overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white lg:h-[630px]">
          {/* Subtle Top-Left Context Pill + Top-Right Flow Pills */}
          <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-white/95 px-3 py-1 text-[11px] font-medium text-stone-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur">
              <Compass className="h-3.5 w-3.5 text-emerald-700" />
              <span>
                {activeMacro
                  ? `C2 子系统展开 · ${activeMacro.name}`
                  : "C1 系统全景 · 5 大核心域"}
              </span>
              {activeMacro && (
                <button
                  type="button"
                  onClick={() => focusMacro(null)}
                  className="ml-1 rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-700 hover:bg-stone-200"
                >
                  收起 ×
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {spec.scenarios.map((sc) => {
                const active = activeScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => startScenario(active ? null : sc.id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                        : "border-stone-200/90 bg-white/95 text-stone-600 hover:border-stone-300 hover:bg-[#FAF9F5]"
                    }`}
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    {sc.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Isometric Board or 2D React Flow */}
          {viewMode === "3d" ? (
            <WebGLErrorBoundary fallback={<Arch2DFlow spec={spec} />}>
              <Arch3DScene spec={spec} />
            </WebGLErrorBoundary>
          ) : (
            <Arch2DFlow spec={spec} />
          )}

          {/* Subtle Legend Bottom-Left (hidden during scenario toast) */}
          {!activeScenario && (
            <div className="pointer-events-none absolute bottom-3 left-3.5 z-10 flex flex-wrap items-center gap-3 rounded-full border border-stone-200/80 bg-white/90 px-3 py-1 text-[10.5px] text-stone-500 backdrop-blur-sm">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-3.5 bg-emerald-700" />
                在线主链路
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-blue-600" />
                索引与嵌入
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-orange-600" />
                证据回传/降级
              </span>
              <span className="hidden sm:inline text-stone-400">
                ｜ 点击菱形展开子模块
              </span>
            </div>
          )}

          {/* Scenario Playback Floating Controller */}
          <AnimatePresence>
            {activeScenario && activeStep && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute inset-x-3.5 bottom-3.5 z-20 rounded-xl border border-[#E5E2DA] bg-white/95 p-3.5 shadow-lg backdrop-blur"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {activeScenario.badge} · {currentStepIndex + 1}/
                      {activeScenario.steps.length}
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
                      className="rounded-md border border-stone-200 p-1 text-stone-600 hover:bg-stone-50 disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaying(!isPlaying)}
                      className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-stone-800"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3 w-3" /> 暂停
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> 继续
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => nextStep(spec)}
                      disabled={
                        currentStepIndex + 1 >= activeScenario.steps.length
                      }
                      className="rounded-md border border-stone-200 p-1 text-stone-600 hover:bg-stone-50 disabled:opacity-35"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startScenario(null)}
                      className="ml-1 rounded-md px-2 py-1 text-[11px] text-stone-500 hover:bg-stone-100"
                    >
                      退出
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {activeStep.description}
                </p>
                {activeStep.payloadHint && (
                  <div className="mt-2 truncate rounded-md bg-[#F7F6F2] px-2.5 py-1 font-mono text-[10.5px] text-stone-700">
                    {activeStep.payloadHint}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. Right Comper Dual-Card Sidebar: [C1 CONTEXT INSIGHTS] + [SYSTEM HIERARCHY TREE] */}
        <div className="flex w-full flex-col gap-2.5 lg:w-[356px] lg:shrink-0">
          {/* Top Card: C1 ENGINEERING INSIGHTS */}
          <div className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                C1 架构关键洞察
              </span>
              {activeInsightId && (
                <button
                  type="button"
                  onClick={() => selectInsight(spec, null)}
                  className="text-[11px] font-medium text-stone-400 hover:text-stone-700"
                >
                  清除高亮
                </button>
              )}
            </div>

            <div className="mt-2 space-y-1.5">
              {spec.insights.map((ins) => {
                const selected = activeInsightId === ins.id;
                return (
                  <button
                    key={ins.id}
                    type="button"
                    onClick={() =>
                      selectInsight(spec, selected ? null : ins.id)
                    }
                    className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                      selected
                        ? "border-stone-400 bg-[#FAF9F5]"
                        : "border-[#EFECE6] bg-[#FCFBF9] hover:border-[#DFDCD4] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                            badgeToneClasses[ins.badgeTone]
                          }`}
                        >
                          {ins.badge}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {ins.moduleLabel}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-stone-400 transition-transform ${
                          selected ? "rotate-180 text-stone-700" : ""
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

            {showDetailLink && (
              <div className="mt-2.5 text-right">
                <Link
                  href="/projects/ml-tutor"
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  进入完整评测看板 &gt;
                </Link>
              </div>
            )}
          </div>

          {/* Middle Quick Module Jump Strip (Comper icon strip analogue) */}
          <div className="flex items-center justify-between rounded-xl border border-[#E6E4DD] bg-white px-3 py-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
              快速定位
            </span>
            <div className="flex items-center gap-1">
              {spec.macroModules.map((m) => {
                const active = expandedMacroId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => focusMacro(active ? null : m.id)}
                    title={m.name}
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                      active
                        ? "bg-stone-900 text-white"
                        : "text-stone-500 hover:bg-[#EFECE6] hover:text-stone-900"
                    }`}
                  >
                    {m.code}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Card: SYSTEM HIERARCHY TREE (Comper SYSTEM tree panel) */}
          <div className="flex-1 overflow-y-auto rounded-2xl border border-[#E6E4DD] bg-white p-3.5 lg:max-h-[305px]">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
              SYSTEM · 模块层级树
            </div>

            <div className="mt-2 text-xs">
              <div className="flex items-center justify-between py-1 font-bold text-stone-900">
                <span className="inline-flex items-center gap-1.5">
                  <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
                  {spec.title}
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
              </div>

              <div className="ml-2 border-l border-stone-200 pl-2.5 space-y-1">
                {spec.macroModules.map((mod) => {
                  const isOpen = expandedMacroId === mod.id;
                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        onClick={() => focusMacro(isOpen ? null : mod.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition ${
                          isOpen
                            ? "bg-[#F4F2EC] font-bold text-stone-900"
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

                      {/* Leaf Submodules */}
                      {isOpen && (
                        <div className="ml-3 mt-1 space-y-1 border-l border-stone-200/80 pl-2.5 pb-1">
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
                                  className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-[11.5px] transition ${
                                    subOpen
                                      ? "bg-emerald-50/80 font-semibold text-emerald-950"
                                      : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1.5 truncate">
                                    <span
                                      className="inline-block h-2 w-2 shrink-0 rounded-full border-[1.5px]"
                                      style={{
                                        borderColor: mod.accentColor,
                                        backgroundColor: subOpen
                                          ? mod.accentColor
                                          : "transparent",
                                      }}
                                    />
                                    <span className="truncate">{sub.name}</span>
                                  </span>
                                </button>

                                {subOpen && (
                                  <div className="mt-1 rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-[11px] text-stone-600">
                                    <div className="flex items-center gap-1 font-mono text-[10px] text-stone-400">
                                      <Code2 className="h-3 w-3" />
                                      {sub.modulePath}
                                    </div>
                                    <p className="mt-1 leading-relaxed text-stone-700">
                                      {sub.summary}
                                    </p>
                                    <ul className="mt-1.5 list-disc space-y-0.5 pl-3.5 text-[10.5px] text-stone-600">
                                      {sub.details.map((d) => (
                                        <li key={d}>{d}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Optional Design Q&A Toggle inside expanded module */}
                          <button
                            type="button"
                            onClick={() =>
                              setShowQAForMacro(
                                showQAForMacro === mod.id ? null : mod.id
                              )
                            }
                            className="mt-1 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                          >
                            <HelpCircle className="h-3 w-3" />
                            {showQAForMacro === mod.id
                              ? "收起设计追问"
                              : `查看设计权衡追问 (${mod.interviewQAs.length})`}
                          </button>

                          {showQAForMacro === mod.id && (
                            <div className="space-y-2 rounded-lg border border-emerald-200/70 bg-emerald-50/40 p-2.5 text-[11px]">
                              {mod.interviewQAs.map((qa) => (
                                <div key={qa.question}>
                                  <div className="font-bold text-stone-900">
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
          </div>
        </div>
      </div>
    </div>
  );
}
