"use client";

import React, { Component, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { ArchitectureSpec } from "@/schemas/architecture.schema";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";
import Arch2DFlow from "@/engine/arch3d/fallback/Arch2DFlow";

const Arch3DScene = dynamic(
  () => import("@/engine/arch3d/scene/Arch3DScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-50 text-sm text-slate-500">
        正在加载三维架构视图...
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

export default function ArchWorkbench({
  spec,
  initialNode,
  initialScenario,
  compact = false,
}: {
  spec: ArchitectureSpec;
  initialNode?: string | null;
  initialScenario?: string | null;
  compact?: boolean;
}) {
  const {
    viewMode,
    expandedMacroId,
    selectedSubId,
    activeScenarioId,
    currentStepIndex,
    isPlaying,
    setViewMode,
    focusMacro,
    selectSubModule,
    startScenario,
    nextStep,
    prevStep,
    setPlaying,
    resetOverview,
    applyDeepLink,
  } = useArchStore();

  const [openQA, setOpenQA] = useState(false);

  useEffect(() => {
    if (initialNode || initialScenario) {
      applyDeepLink(spec, initialNode, initialScenario);
    }
  }, [spec, initialNode, initialScenario, applyDeepLink]);

  // Auto-advance timer when scenario playback is active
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

  const activeSub = useMemo(
    () =>
      activeMacro?.subModules.find((s) => s.id === selectedSubId) ?? null,
    [activeMacro, selectedSubId]
  );

  const activeScenario = useMemo(
    () => spec.scenarios.find((s) => s.id === activeScenarioId) ?? null,
    [spec, activeScenarioId]
  );

  const activeStep = activeScenario?.steps[currentStepIndex] ?? null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Top Minimalist Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={resetOverview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            全景（5大核心模块）
          </button>
          {activeMacro && (
            <>
              <span className="text-slate-300">/</span>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                {activeMacro.code} {activeMacro.name}
              </span>
            </>
          )}
        </div>

        {/* One-Click Core Flow Scenarios */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden text-xs font-medium text-slate-400 sm:inline">
            动态链路演示：
          </span>
          {spec.scenarios.map((sc) => {
            const selected = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(selected ? null : sc.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                  selected
                    ? "bg-slate-900 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {sc.name}
              </button>
            );
          })}
        </div>

        {/* 3D / 2D View Switch */}
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === "3d"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D 立体
          </button>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === "2d"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            2D 拓扑
          </button>
        </div>
      </div>

      {/* Main Split Body: Canvas + Progressive Right Inspector */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          compact ? "min-h-[510px]" : "min-h-[600px]"
        }`}
      >
        {/* Left Interactive Viewport */}
        <div
          className={`relative lg:col-span-8 ${
            compact ? "h-[440px] lg:h-[520px]" : "h-[480px] lg:h-[600px]"
          }`}
        >
          {viewMode === "3d" ? (
            <WebGLErrorBoundary fallback={<Arch2DFlow spec={spec} />}>
              <Arch3DScene spec={spec} />
            </WebGLErrorBoundary>
          ) : (
            <Arch2DFlow spec={spec} />
          )}

          {/* Subtle bottom-left interaction hint when idle */}
          {!activeScenario && !activeMacro && (
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-200/80 bg-white/90 px-3 py-1.5 text-[11px] text-slate-500 backdrop-blur-sm">
              拖拽旋转 · 滚轮缩放 · <strong>点击任意模块</strong>展开内部子架构
            </div>
          )}

          {/* Floating Scenario Step Controller (only visible during scenario playback) */}
          <AnimatePresence>
            {activeScenario && activeStep && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                className="absolute inset-x-3 bottom-3 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-lg backdrop-blur"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {activeScenario.badge} · Step {currentStepIndex + 1}/
                      {activeScenario.steps.length}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {activeStep.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={prevStep}
                      disabled={currentStepIndex === 0}
                      className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                      aria-label="上一步"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaying(!isPlaying)}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3 w-3" /> 暂停
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> 播放
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => nextStep(spec)}
                      disabled={
                        currentStepIndex + 1 >= activeScenario.steps.length
                      }
                      className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-35"
                      aria-label="下一步"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startScenario(null)}
                      className="ml-1 rounded-md px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100"
                    >
                      关闭
                    </button>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {activeStep.description}
                </p>
                {activeStep.payloadHint && (
                  <div className="mt-2 truncate rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700">
                    {activeStep.payloadHint}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Progressive Disclosure Panel */}
        <div className="flex flex-col border-t border-slate-200 bg-white p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          <AnimatePresence mode="wait">
            {!activeMacro ? (
              <motion.div
                key="overview-directory"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Layers className="h-3.5 w-3.5" />
                    系统全景导览
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">
                    五大高内聚核心模块
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    首屏仅保留系统最核心的 5 个子系统以保证架构一目了然。点击画布或下方任意模块，即可原位展开其内部算子与工程指标：
                  </p>

                  <div className="mt-4 space-y-2">
                    {spec.macroModules.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setOpenQA(false);
                          focusMacro(m.id);
                        }}
                        className="group flex w-full items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/50 px-3 py-2.5 text-left transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                              style={{ backgroundColor: m.accentColor }}
                            >
                              {m.code}
                            </span>
                            <span className="truncate text-xs font-bold text-slate-900">
                              {m.name}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-slate-500">
                            {m.headlineMetric}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
                  <strong>核心设计逻辑：</strong>先把 442 页扫描教材变成带页码与确定性图谱的版本库（04），再通过五路可切换检索与协议守卫（03）支撑可核对的教学问答（01-02）。
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeMacro.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
                className="flex h-full flex-col justify-between overflow-y-auto"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-xs font-bold text-white"
                      style={{ backgroundColor: activeMacro.accentColor }}
                    >
                      模块 {activeMacro.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => focusMacro(null)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900"
                    >
                      ← 返回五模块全景
                    </button>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {activeMacro.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {activeMacro.summary}
                  </p>

                  {/* Tech Stack Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {activeMacro.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Expanded Submodules Selector (Progressive Level 2) */}
                  <div className="mt-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      内部子模块（点击查看实现要点）
                    </div>
                    <div className="mt-2 space-y-2">
                      {activeMacro.subModules.map((sub) => {
                        const isOpen = activeSub?.id === sub.id;
                        return (
                          <div
                            key={sub.id}
                            className={`rounded-xl border transition ${
                              isOpen
                                ? "border-blue-500 bg-blue-50/30"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                selectSubModule(
                                  activeMacro.id,
                                  isOpen ? null : sub.id
                                )
                              }
                              className="flex w-full items-center justify-between px-3 py-2 text-left"
                            >
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-900">
                                    {sub.name}
                                  </span>
                                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                                    {sub.roleTag}
                                  </span>
                                </div>
                                {sub.metricBadge && (
                                  <div className="mt-0.5 text-[11px] font-medium text-blue-700">
                                    {sub.metricBadge}
                                  </div>
                                )}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 text-slate-400 transition-transform ${
                                  isOpen ? "rotate-180 text-blue-600" : ""
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="border-t border-slate-200/70 px-3 pb-3 pt-2 text-xs text-slate-600">
                                <div className="mb-1.5 font-mono text-[10px] text-slate-400">
                                  源码定位：{sub.modulePath}
                                </div>
                                <p className="leading-relaxed text-slate-700">
                                  {sub.summary}
                                </p>
                                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-slate-600">
                                  {sub.details.map((d) => (
                                    <li key={d}>{d}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Collapsible Engineering Trade-off Q&A Accordion (hidden until clicked!) */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setOpenQA(!openQA)}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <span>工程权衡与设计追问（{activeMacro.interviewQAs.length}）</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform ${
                        openQA ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openQA && (
                    <div className="mt-2 space-y-2.5 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3 text-xs">
                      {activeMacro.interviewQAs.map((qa) => (
                        <div key={qa.question}>
                          <div className="font-bold text-slate-900">
                            Q：{qa.question}
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-600">
                            {qa.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
