import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Compass,
} from "lucide-react";
import HeroRoleCard from "@/components/HeroRoleCard";
import { SpotlightCard } from "@/components/SpotlightCard";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";
import { candidateProfile } from "@/data/profile";
import { getAllPosts } from "@/lib/posts";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div className="space-y-10 pb-8">
      {/* 1. Asymmetric Bento Hero */}
      <HeroRoleCard />

      {/* 2. Flagship Comper-Style Isometric 3D Architecture Board */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <div className="mb-3.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <Compass className="h-3.5 w-3.5" />
              代表作 01 · 等轴测 C4 三维架构交互看板
            </div>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900 sm:text-2xl">
              {mlTutorArchSpec.title}
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-stone-600 sm:text-[13px]">
              {mlTutorArchSpec.oneLiner}
            </p>
          </div>
          <Link
            href="/projects/ml-tutor"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E5E2DA] bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-2xs transition hover:bg-[#EFECE6]"
          >
            展开五路检索实验对比表
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ArchWorkbench spec={mlTutorArchSpec} showDetailLink />
      </section>

      {/* 3. Bento Showcase: Secondary Full-Stack Projects */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <div className="mb-3.5 flex items-baseline justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-stone-900 sm:text-xl">
              更多完整落地工程项目
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              涵盖 Spring Boot 高并发压测调优闭环（7,000+ QPS）与规范软件工程可视化实践
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {candidateProfile.secondaryProjects.map((proj, index) => (
            <SpotlightCard key={proj.slug} className="p-6">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="rounded-md bg-[#EFECE6] px-2 py-0.5 font-mono text-[11px] font-bold text-stone-800">
                      PROJECT 0{index + 2}
                    </span>
                    <span>
                      {proj.role} · {proj.period}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-stone-900">
                    {proj.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {proj.summary}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 text-xs text-stone-700">
                    {proj.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        <span className="leading-relaxed">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ECEAE3] pt-3.5">
                  {proj.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-[#E6E4DD] bg-[#FAF9F5] px-2 py-0.5 text-[11px] font-medium text-stone-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* 4. Bento Engineering Notes & Honors */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          {/* Blog Articles */}
          <div className="lg:col-span-8">
            <SpotlightCard className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-emerald-700" />
                  <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">
                    工程技术复盘笔记
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  全部文章
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 divide-y divide-[#ECEAE3]">
                {posts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className="group block py-3.5 first:pt-1 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400">
                      <span className="font-mono">{post.date}</span>
                      <span>·</span>
                      <span>{post.readingMinutes} min read</span>
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-[#F3F1EC] px-1.5 py-0.5 font-medium text-stone-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-stone-900 transition group-hover:text-emerald-700 sm:text-[15px]">
                      {post.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {post.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </SpotlightCard>
          </div>

          {/* Honors & Software Engineering Artifacts */}
          <div className="lg:col-span-4">
            <SpotlightCard className="p-6">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-700" />
                <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">
                  竞赛获奖与学术表现
                </h2>
              </div>

              <ul className="mt-4 divide-y divide-[#ECEAE3] text-xs text-stone-700">
                {candidateProfile.awards.map((aw) => (
                  <li key={aw} className="py-2.5 first:pt-1 last:pb-0 leading-relaxed">
                    {aw}
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-3 text-[11px] leading-relaxed text-stone-500">
                <strong className="text-stone-700">规范软件工程实践：</strong>
                本系统配套完整的 SRS 需求规格书、SAD/ADR 架构决策、Zod 拓扑防碰撞单测与 CI 静态构建门禁（详见仓库 <code>docs/</code> 目录）。
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>
    </div>
  );
}
