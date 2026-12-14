"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BarChart3, ChevronDown, BookOpen } from "lucide-react";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

function ShowcaseInteractiveContent() {
  const searchParams = useSearchParams();
  const nodeParam = searchParams.get("node");
  const scenarioParam = searchParams.get("scenario");
  const [showBenchmarks, setShowBenchmarks] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回作品集首页
        </Link>

        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-3xl">
            {mlTutorArchSpec.title}
          </h1>
          <span className="text-xs font-medium text-slate-500">
            {mlTutorArchSpec.role} ｜ {mlTutorArchSpec.period}
          </span>
        </div>

        {/* Clean Problem vs Engineering Solution 2-Column Brief */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              要解决的核心矛盾
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {mlTutorArchSpec.problemStatement}
            </p>
          </div>
          <div className="border-t border-slate-100 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              架构设计闭环思路
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {mlTutorArchSpec.coreApproach}
            </p>
          </div>
        </div>
      </div>

      {/* Main 3D / 2D Progressive Architecture Workbench */}
      <ArchWorkbench
        spec={mlTutorArchSpec}
        initialNode={nodeParam}
        initialScenario={scenarioParam}
      />

      {/* Progressive Collapsible Benchmark Comparison Section */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-4 w-4 text-blue-600" />
            <div>
              <span className="text-sm font-bold text-slate-900">
                五路检索同条件实验对照与评测边界口径
              </span>
              <span className="ml-2 text-xs text-slate-500">
                （点击按需展开实验数据表）
              </span>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              showBenchmarks ? "rotate-180" : ""
            }`}
          />
        </button>

        {showBenchmarks && (
          <div className="border-t border-slate-200 px-5 pb-5 pt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 pr-4 font-semibold">检索策略</th>
                    <th className="pb-2 pr-4 font-semibold">核心同条件指标</th>
                    <th className="pb-2 pr-4 font-semibold">优势场景</th>
                    <th className="pb-2 font-semibold">严谨工程口径说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {mlTutorArchSpec.benchmarks.map((row) => (
                    <tr key={row.strategy}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">
                        {row.strategy}
                      </td>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                        {row.keyMetric}
                      </td>
                      <td className="py-2.5 pr-4">{row.strength}</td>
                      <td className="py-2.5 text-slate-500">
                        {row.boundaryNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <Link
                href="/blog/textbook-rag-pipeline"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                阅读：442页扫描教材离线建库与 Parent CAS 发布复盘 →
              </Link>
              <Link
                href="/blog/hybrid-rrf-and-graph-retrieval"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                阅读：中文分词 BM25 与 RRF 混合检索调优复盘 →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MLTutorShowcasePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-16 text-sm text-slate-500">
          正在初始化项目架构工作台...
        </div>
      }
    >
      <ShowcaseInteractiveContent />
    </Suspense>
  );
}
