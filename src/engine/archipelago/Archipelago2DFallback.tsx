"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Compass,
  FileText,
  Layers,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { portfolioProjectMap, portfolioProjects } from "@/data/architectures";
import { candidateProfile } from "@/data/profile";
import { growthStages } from "@/data/growth";
import Arch2DFlow from "@/engine/arch3d/fallback/Arch2DFlow";
import { useWorldStore } from "@/engine/archipelago/useWorldStore";
import type { ArchipelagoPostSummary } from "@/engine/archipelago/ArchipelagoCanvas";

export default function Archipelago2DFallback({
  posts,
}: {
  posts: ArchipelagoPostSummary[];
}) {
  const {
    activeProjectSlug,
    sceneError,
    selectProject,
    openBlogPost,
    setResumeDrawerOpen,
    setSceneFallback2D,
    reportSceneError,
  } = useWorldStore();

  const currentProject = portfolioProjectMap[activeProjectSlug];

  return (
    <div className="h-screen w-screen overflow-y-auto bg-[#F3F1E9] px-4 pb-16 pt-20 text-[#202622] sm:px-6">
      <div className="mx-auto max-w-[1260px] space-y-6">
        {/* Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9D0BB] bg-white/90 px-5 py-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#263C32]">
              <Layers className="h-3.5 w-3.5" />
              2D 群岛降级拓扑视图
            </div>
            <p className="mt-1 text-xs text-stone-600">
              {sceneError
                ? `检测到 WebGL 渲染受限（${sceneError}），已自动切换至无损 2D 工程群岛模式，全部项目、架构图与简历入口完整可用。`
                : "当前处于低功耗 / 2D 平面工程模式，您可以流畅浏览全部岛屿板块与二维交互式系统拓扑。"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                reportSceneError(null);
                setSceneFallback2D(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#263C32] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1b2c24]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              重新启用 3D 群岛
            </button>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3.5 py-2 text-xs font-semibold text-[#202622] hover:bg-white"
            >
              进入项目中心
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Island 1: Hub Summary + Quick Links */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D9D0BB] bg-white p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
                01 · 个人主岛 Central Residence
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500">
                <MapPin className="h-3 w-3" />
                石家庄 / 北京 / 天津
              </span>
            </div>
            <h1 className="mt-2 text-xl font-extrabold text-[#202622]">
              {candidateProfile.name} · 全栈开发工程师
            </h1>
            <p className="mt-1 text-xs text-stone-600">
              {candidateProfile.school} · {candidateProfile.major} · {candidateProfile.cohort}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setResumeDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#202622] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#263C32]"
              >
                <FileText className="h-3.5 w-3.5" />
                打开单页 PDF 简历
              </button>
              <Link
                href="/about"
                className="rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3 py-2 text-xs font-semibold text-[#202622] hover:bg-white"
              >
                个人简介
              </Link>
              <Link
                href="/skills"
                className="rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3 py-2 text-xs font-semibold text-[#202622] hover:bg-white"
              >
                技能矩阵
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3 py-2 text-xs font-semibold text-[#202622] hover:bg-white"
              >
                联系与求职
              </Link>
            </div>
          </div>

          {/* Island 3: Growth Path */}
          <div className="rounded-2xl border border-[#D9D0BB] bg-white p-5 lg:col-span-7">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A77D53]">
              03 · 成长之路 Observatory
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {growthStages.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-3"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className="font-mono font-bold"
                      style={{ color: stage.color }}
                    >
                      {stage.language}
                    </span>
                    <span className="text-stone-400">{stage.period}</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#202622]">
                    {stage.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-stone-600">
                    {stage.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Island 2: Portfolio 2D Interactive Flow */}
        <section className="rounded-2xl border border-[#D9D0BB] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
                02 · 个人作品集 2D 拓扑展台 Laboratory
              </div>
              <h2 className="mt-1 text-base font-extrabold text-[#202622]">
                {currentProject.spec.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {portfolioProjects.map((proj) => (
                <button
                  key={proj.slug}
                  type="button"
                  onClick={() => selectProject(proj.slug, false)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    activeProjectSlug === proj.slug
                      ? "bg-[#263C32] text-white"
                      : "border border-[#D9D0BB] bg-[#F3F1E9] text-stone-700 hover:bg-white"
                  }`}
                >
                  {proj.code} {proj.shortName}
                </button>
              ))}
              <Link
                href={`/projects/${currentProject.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-[#D9D0BB] bg-white px-3 py-1.5 text-xs font-semibold text-[#263C32] hover:bg-[#F3F1E9]"
              >
                <Box className="h-3.5 w-3.5" />
                完整项目详情 →
              </Link>
            </div>
          </div>

          <div className="mt-4 h-[460px] overflow-hidden rounded-xl border border-[#ECE8DF]">
            <Arch2DFlow spec={currentProject.spec} />
          </div>
        </section>

        {/* Island 4: Engineering Library */}
        <section className="rounded-2xl border border-[#D9D0BB] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
              04 · 工程文献馆 Library
            </div>
            <Link
              href="/blog"
              className="text-xs font-semibold text-[#263C32] hover:underline"
            >
              全部文章 →
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {posts.map((post) => (
              <div
                key={post.slug}
                className="flex flex-col justify-between rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-4"
              >
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-stone-400">
                    <BookOpen className="h-3 w-3 text-[#263C32]" />
                    {post.date} · {post.readingMinutes} min
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#202622]">
                    {post.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                    {post.summary}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => openBlogPost(post.slug)}
                    className="inline-flex items-center gap-1 text-[#263C32] hover:underline"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    抽屉阅读
                  </button>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-stone-500 hover:text-stone-900"
                  >
                    独立页 →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
