import React from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass } from "lucide-react";
import HeroRoleCard from "@/components/HeroRoleCard";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TechBadge } from "@/components/TechBadge";
import ArchWorkbench from "@/engine/arch3d/ArchWorkbench";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";
import { candidateProfile } from "@/data/profile";
import { getAllPosts } from "@/lib/posts";

export default function HomePage() {
  const posts = getAllPosts();

  return (
    <div className="space-y-8 pb-8">
      {/* 1. Clean Full-Stack Bento Hero + Visual Tech Stack Icons */}
      <HeroRoleCard />

      {/* 2. Flagship Isometric 3D Architecture Board */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-500">
              <Compass className="h-3.5 w-3.5 text-emerald-700" />
              代表作 01 · 3D 交互架构看板
            </div>
            <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-stone-900 sm:text-xl">
              {mlTutorArchSpec.title}
            </h2>
          </div>
          <Link
            href="/projects/ml-tutor"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-[#EFECE6]"
          >
            评测对照表
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ArchWorkbench spec={mlTutorArchSpec} showDetailLink />
      </section>

      {/* 3. Concise Secondary Projects (Iconified Tech Stack, Minimal Text) */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <h2 className="mb-3 text-base font-extrabold tracking-tight text-stone-900 sm:text-lg">
          其他工程项目
        </h2>

        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {candidateProfile.secondaryProjects.map((proj, index) => (
            <SpotlightCard key={proj.slug} className="p-5">
              <div className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-stone-400">
                    <span className="font-mono font-semibold text-stone-600">
                      0{index + 2}
                    </span>
                    <span>{proj.period}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-stone-900">
                    {proj.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {proj.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-[#ECEAE3] pt-3">
                  {proj.techStack.slice(0, 6).map((t) => (
                    <TechBadge key={t} name={t} compact />
                  ))}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* 4. Clean Minimalist Engineering Notes List */}
      <section className="mx-auto max-w-[1260px] px-4 sm:px-6">
        <SpotlightCard className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-stone-500" />
              <h2 className="text-base font-extrabold text-stone-900">
                工程技术复盘
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900"
            >
              全部文章
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-3 divide-y divide-[#ECEAE3]">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="text-sm font-semibold text-stone-800 transition group-hover:text-emerald-700">
                  {post.title}
                </span>
                <div className="flex shrink-0 items-center gap-2 text-[11px] text-stone-400">
                  <span className="font-mono">{post.date}</span>
                  <span>·</span>
                  <span>{post.readingMinutes} min</span>
                </div>
              </Link>
            ))}
          </div>
        </SpotlightCard>
      </section>
    </div>
  );
}
