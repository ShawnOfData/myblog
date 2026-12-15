"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BarChart3, ChevronDown } from "lucide-react";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { veteranPlatformArchSpec } from "@/data/architectures/veteran-platform.arch";

function VeteranShowcaseContent() {
  const searchParams = useSearchParams();
  const nodeParam = searchParams.get("node");
  const scenarioParam = searchParams.get("scenario");
  const [showBenchmarks, setShowBenchmarks] = useState(true);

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
            <Link href="/projects/ml-tutor" className="hover:text-[#263C32]">
              切换：机器学习智能助教 →
            </Link>
          </div>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl">
            {veteranPlatformArchSpec.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            7,000+ QPS
          </span>
          <span className="rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            200+ 真实用户
          </span>
          <span className="rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 font-mono font-semibold text-stone-700">
            30+ REST API · 软著已提交
          </span>
        </div>
      </div>

      <ArchWorkbench
        spec={veteranPlatformArchSpec}
        initialNode={nodeParam}
        initialScenario={scenarioParam}
      />

      {/* Problem & Approach Summary */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#D9D0BB] bg-white p-5">
          <h2 className="text-sm font-bold text-[#202622]">项目背景与痛点</h2>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {veteranPlatformArchSpec.problemStatement}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D9D0BB] bg-white p-5">
          <h2 className="text-sm font-bold text-[#202622]">系统架构与解决思路</h2>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {veteranPlatformArchSpec.coreApproach}
          </p>
        </div>
      </div>

      {/* Collapsible JMeter & Concurrency Benchmark Table */}
      <div className="mt-4 rounded-2xl border border-[#D9D0BB] bg-white">
        <button
          type="button"
          onClick={() => setShowBenchmarks(!showBenchmarks)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left"
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-stone-500" />
            <span className="text-sm font-bold text-stone-900">
              JMeter 压测场景与工程调优对照表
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
                    <th className="pb-2 pr-4 font-semibold">压测 / 调优维度</th>
                    <th className="pb-2 pr-4 font-semibold">关键指标</th>
                    <th className="pb-2 pr-4 font-semibold">核心方案</th>
                    <th className="pb-2 font-semibold">边界与说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA] text-stone-700">
                  {veteranPlatformArchSpec.benchmarks.map((row) => (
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
          </div>
        )}
      </div>
    </div>
  );
}

export default function VeteranPlatformShowcasePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1260px] px-6 py-16 text-xs text-stone-400">
          正在加载退役士兵管理平台架构看板...
        </div>
      }
    >
      <VeteranShowcaseContent />
    </Suspense>
  );
}
