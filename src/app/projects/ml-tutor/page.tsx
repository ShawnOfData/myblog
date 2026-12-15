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
  const [showBenchmarks, setShowBenchmarks] = useState(false);

  return (
    <div className="mx-auto max-w-[1260px] px-4 py-5 sm:px-6 sm:py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-xs text-stone-500">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 hover:text-stone-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回项目中心
            </Link>
            <span>｜</span>
            <Link
              href="/projects/veteran-platform"
              className="hover:text-[#263C32]"
            >
              切换：退役士兵高并发平台 →
            </Link>
          </div>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl">
            {mlTutorArchSpec.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            429页 · 1,155片段
          </span>
          <span className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            MRR 0.375 → 0.596
          </span>
          <span className="rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            217 项测试通过
          </span>
        </div>
      </div>

      {/* Isometric 3D / 2D Architecture Board Immediately Above the Fold */}
      <ArchWorkbench
        spec={mlTutorArchSpec}
        initialNode={nodeParam}
        initialScenario={scenarioParam}
      />

      {/* Collapsible Retrieval Benchmark Comparison Card */}
      <div className="mt-4 rounded-2xl border border-[#E6E4DD] bg-white">
        <button
          type="button"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left"
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-stone-500" />
            <span className="text-sm font-bold text-stone-900">
              五路检索实验对照表
            </span>
            <span className="text-xs text-stone-400">
              （点击展开 20 题单跳 + 7 题多跳指标）
            </span>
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
                    <th className="pb-2 pr-4 font-semibold">同条件指标</th>
                    <th className="pb-2 pr-4 font-semibold">适用场景</th>
                    <th className="pb-2 font-semibold">口径说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA] text-stone-700">
                  {mlTutorArchSpec.benchmarks.map((row) => (
                    <tr key={row.strategy}>
                      <td className="py-2.5 pr-4 font-semibold text-stone-900">
                        {row.strategy}
                      </td>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-stone-800">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] bg-[#FAF9F5] px-3 py-1.5 font-medium text-stone-700 hover:bg-[#EFECE6]"
              >
                <BookOpen className="h-3.5 w-3.5 text-stone-500" />
                离线建库与 Parent CAS 复盘 →
              </Link>
              <Link
                href="/blog/hybrid-rrf-and-graph-retrieval"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] bg-[#FAF9F5] px-3 py-1.5 font-medium text-stone-700 hover:bg-[#EFECE6]"
              >
                <BookOpen className="h-3.5 w-3.5 text-stone-500" />
                中文分词 BM25 与 RRF 调优复盘 →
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
          正在加载架构看板...
        </div>
      }
    >
      <ShowcaseInteractiveContent />
    </Suspense>
  );
}
