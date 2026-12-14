import React from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { SpotlightCard } from "@/components/SpotlightCard";

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
        <BookOpen className="h-3.5 w-3.5" />
        Engineering Notes
      </div>
      <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
        工程技术复盘与架构手记
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        聚焦真实研发中的架构权衡、检索评测口径与可复现工程细节；每篇文章均可一键联动定位至等轴测三维架构看板对应模块。
      </p>

      <div className="mt-7 space-y-3.5">
        {posts.map((post) => (
          <SpotlightCard key={post.slug} className="p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
              <time className="font-mono">{post.date}</time>
              <span>·</span>
              <span>约 {post.readingMinutes} 分钟阅读</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#F3F1EC] px-2 py-0.5 text-[11px] font-medium text-stone-600"
                >
                  {tag}
                </span>
              ))}
            </div>

            <Link href={`/blog/${post.slug}`} className="group block">
              <h2 className="mt-2 text-lg font-bold text-stone-900 transition group-hover:text-emerald-700">
                {post.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {post.summary}
              </p>
              <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  阅读全文
                  <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
                {post.relatedArchNode && (
                  <span className="inline-flex items-center gap-1 text-stone-400">
                    <Compass className="h-3.5 w-3.5" />
                    关联三维架构模块：{post.relatedArchNode}
                  </span>
                )}
              </div>
            </Link>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
}
