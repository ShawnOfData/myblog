"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Box, CheckCircle2, Compass, Layers } from "lucide-react";
import { portfolioProjects } from "@/data/architectures";
import { candidateProfile } from "@/data/profile";

type CategoryFilter = "all" | "ai" | "fullstack";

export default function ProjectsPage() {
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const filteredProjects = useMemo(() => {
    if (filter === "all") return portfolioProjects;
    if (filter === "ai") {
      return portfolioProjects.filter((p) => p.slug === "ml-tutor");
    }
    return portfolioProjects.filter((p) => p.slug === "veteran-platform");
  }, [filter]);

  const archPrismMeta = candidateProfile.secondaryProjects.find(
    (p) => p.slug === "archprism-portfolio"
  );

  return (
    <div className="mx-auto max-w-[1160px] space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
            <Layers className="h-3.5 w-3.5" />
            Projects Laboratory
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#202622] sm:text-3xl">
            真实工程项目中心
          </h1>
          <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
            所有项目指标与架构实现均基于真实仓库与已交付系统，支持进入独立 3D/2D 交互式 C4 架构看板与基准对照表。
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#D9D0BB] bg-white p-1">
          {(
            [
              { id: "all", label: "全部核心项目" },
              { id: "ai", label: "AI / RAG & Agent" },
              { id: "fullstack", label: "Java 高并发全栈" },
            ] as { id: CategoryFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? "bg-[#263C32] text-white"
                  : "text-stone-600 hover:bg-[#F3F1E9]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Architecture Showcase Projects */}
      <div className="space-y-6">
        {filteredProjects.map((proj) => {
          const { spec } = proj;
          return (
            <article
              key={proj.slug}
              className="rounded-3xl border border-[#D9D0BB] bg-white p-6 shadow-xs sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono font-bold text-white"
                      style={{ backgroundColor: proj.accent }}
                    >
                      {proj.code} · {proj.pillLabel}
                    </span>
                    <span className="font-mono text-stone-400">
                      {spec.period}
                    </span>
                    <span className="rounded-md bg-[#F3F1E9] px-2 py-0.5 font-medium text-stone-600">
                      {spec.role}
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-[#202622]">
                    {spec.title}
                  </h2>
                  <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {spec.oneLiner}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#263C32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1a2b23]"
                  >
                    <Box className="h-3.5 w-3.5" />
                    打开 3D/2D 架构看板
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3.5 py-2 text-xs font-semibold text-[#202622] transition hover:bg-white"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    群岛视角
                  </Link>
                </div>
              </div>

              {/* Hero Metrics */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {spec.heroMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-[#ECE8DF] bg-[#FAF9F5] p-3.5"
                  >
                    <div className="text-[11px] font-medium text-stone-500">
                      {m.label}
                    </div>
                    <div className="mt-1 font-mono text-base font-extrabold text-[#202622]">
                      {m.value}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-stone-500">
                      {m.detail}
                    </div>
                  </div>
                ))}
              </div>

              {/* Problem & Approach */}
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-4">
                  <div className="text-xs font-bold text-[#202622]">
                    解决的核心问题
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {spec.problemStatement}
                  </p>
                </div>
                <div className="rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-4">
                  <div className="text-xs font-bold text-[#202622]">
                    工程架构与关键方法
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {spec.coreApproach}
                  </p>
                </div>
              </div>

              {/* Tech badges from macro modules */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {Array.from(
                  new Set(spec.macroModules.flatMap((m) => m.techStack))
                ).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#D9D0BB]/70 bg-[#F3F1E9] px-2.5 py-0.5 text-[11px] font-medium text-stone-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* 本站工程实践卡片 (ArchPrism / Shawn's Island) */}
      {archPrismMeta && filter === "all" && (
        <article className="rounded-3xl border border-[#D9D0BB] bg-white p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-[#A77D53] px-2.5 py-0.5 font-mono font-bold text-white">
                03 · 工程作品集本站
              </span>
              <span className="font-mono text-stone-400">
                {archPrismMeta.period}
              </span>
              <span className="rounded-md bg-[#F3F1E9] px-2 py-0.5 font-medium text-stone-600">
                {archPrismMeta.role}
              </span>
            </div>
            <Link
              href="/blog/progressive-3d-architecture-engine"
              className="text-xs font-semibold text-[#263C32] hover:underline"
            >
              查看 3D 架构引擎设计手记 →
            </Link>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-[#202622]">
            {archPrismMeta.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {archPrismMeta.summary}
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-stone-700">
            {archPrismMeta.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#263C32]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {archPrismMeta.techStack.map((t) => (
              <span
                key={t}
                className="rounded-md border border-[#D9D0BB]/70 bg-[#F3F1E9] px-2.5 py-0.5 text-[11px] font-medium text-stone-700"
              >
                {t}
              </span>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
