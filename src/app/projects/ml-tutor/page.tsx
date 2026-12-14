"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BarChart3, BookOpen, ChevronDown } from "lucide-react";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

function ShowcaseInteractiveContent() {
  const searchParams = useSearchParams();
  const nodeParam = searchParams.get("node");
  const scenarioParam = searchParams.get("scenario");
  const [showBenchmarks, setShowBenchmarks] = useState(true);

  return (
    <div className="mx-auto max-w-[1260px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回概览首页
        </Link>

        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl">
            {mlTutorArchSpec.title}
          </h1>
          <span className="text-xs font-medium text-stone-500">
            {mlTutorArchSpec.role} ｜ {mlTutorArchSpec.period}
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:grid-cols-2">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
              要解决的核心工程矛盾
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-700">
              {mlTutorArchSpec.problemStatement}
            </p>
          </div>
          <div className="border-t border-[#ECEAE3] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
              架构设计闭环思路
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-700">
              {mlTutorArchSpec.coreApproach}
            </p>
          </div>
        </div>
      </div>

      {/* Comper Isometric 3D / 2D Architecture Board */}
      <ArchWorkbench
        spec={mlTutorArchSpec}
        initialNode={nodeParam}
        initialScenario={scenarioParam}
      />

      {/* Collapsible Retrieval Benchmark Comparison Card */}
      <div className="mt-5 rounded-2xl border border-[#E6E4DD] bg-white">
        <button
          type="button"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-4 w-4 text-emerald-700" />
            <div>
              <span className="text-sm font-bold text-stone-900">
                五路检索同条件实验对照与评测边界口径
              </span>
              <span className="ml-2 text-xs text-stone-500">
                （20 题单跳 + 7 题跨章多跳实测）
              </span>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-stone-400 transition-transform ${
              showBenchmarks ? "rotate-180" : ""
            }`}
          />
        </button>

        {showBenchmarks && (
          <div className="border-t border-[#ECEAE3] px-5 pb-5 pt-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECEAE3] text-stone-500">
                    <th className="pb-2 pr-4 font-semibold">检索策略</th>
                    <th className="pb-2 pr-4 font-semibold">核心同条件指标</th>
                    <th className="pb-2 pr-4 font-semibold">优势场景</th>
                    <th className="pb-2 font-semibold">严谨工程口径说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA] text-stone-700">
                  {mlTutorArchSpec.benchmarks.map((row) => (
                    <tr key={row.strategy}>
                      <td className="py-2.5 pr-4 font-semibold text-stone-900">
                        {row.strategy}
                      </td>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-emerald-800">
                        {row.keyMetric}
                      </td>
                      <td className="py-2.5 pr-4">{row.strength}</td>
                      <td className="py-2.5 text-stone-500">
                        {row.boundaryNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
              <Link
                href="/blog/textbook-rag-pipeline"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F5] px-3 py-1.5 font-medium text-stone-700 hover:bg-[#EFECE6]"
              >
                <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                阅读：442页扫描教材离线建库与 Parent CAS 发布复盘 →
              </Link>
              <Link
                href="/blog/hybrid-rrf-and-graph-retrieval"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F5] px-3 py-1.5 font-medium text-stone-700 hover:bg-[#EFECE6]"
              >
                <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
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
        <div className="mx-auto max-w-[1260px] px-6 py-16 text-xs text-stone-400">
          正在初始化等轴测架构工作台...
        </div>
      }
    >
      <ShowcaseInteractiveContent />
    </Suspense>
  );
}
