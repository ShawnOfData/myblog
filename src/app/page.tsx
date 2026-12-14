import React from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, Check, Layers } from "lucide-react";
import HeroRoleCard from "@/components/HeroRoleCard";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";
import { candidateProfile } from "@/data/profile";
import { getAllPosts } from "@/lib/posts";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div>
      {/* 1. Minimalist Identity & Role Perspective Switcher */}
      <HeroRoleCard />

      {/* 2. Flagship Interactive 3D Architecture Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Layers className="h-3.5 w-3.5" />
              核心代表作 01 · 渐进式三维架构可视化
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {mlTutorArchSpec.title}
            </h2>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              {mlTutorArchSpec.oneLiner}
            </p>
          </div>
          <Link
            href="/projects/ml-tutor"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            查看评测数据与完整设计
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 4 Key Measurable Engineering Metrics */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {mlTutorArchSpec.heroMetrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <div className="text-[11px] font-medium text-slate-500">
                {m.label}
              </div>
              <div className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">
                {m.value}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                {m.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Progressive 5-Module 3D / 2D Workbench */}
        <ArchWorkbench spec={mlTutorArchSpec} compact />
      </section>

      {/* 3. Additional Core Engineering Projects */}
      <section className="border-t border-slate-200/80 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            更多完整落地工程项目
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            涵盖高并发 Java/Vue 全栈业务系统交付与前端三维可视化工程实践
          </p>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {candidateProfile.secondaryProjects.map((proj, index) => (
              <div
                key={proj.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/40 p-5 transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-blue-600">
                      代表作 0{index + 2}
                    </span>
                    <span>
                      {proj.role} ｜ {proj.period}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">
                    {proj.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {proj.summary}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                    {proj.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="leading-relaxed">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3">
                  {proj.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Engineering Deep-Dive Blog & Honors */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Engineering Blog */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  工程技术复盘笔记
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                全部文章 →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {posts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>约 {post.readingMinutes} 分钟阅读</span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 sm:text-base">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {post.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Awards & Engineering Process Standards */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-600" />
              <h2 className="text-lg font-bold text-slate-900">
                竞赛荣誉与工程成果
              </h2>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
              <ul className="space-y-2.5 text-xs text-slate-700">
                {candidateProfile.awards.map((aw) => (
                  <li
                    key={aw}
                    className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    {aw}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
