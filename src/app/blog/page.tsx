import React from "react";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { getAllPosts } from "@/lib/posts";

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
        <BookOpen className="h-3.5 w-3.5" />
        Engineering Notes
      </div>
      <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        工程技术复盘与架构手记
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        聚焦真实项目中的架构权衡、检索评测口径与可复现工程细节；每篇文章均可一键联动定位至对应的三维架构模块。
      </p>

      <div className="mt-8 space-y-4">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <time>{post.date}</time>
              <span>·</span>
              <span>约 {post.readingMinutes} 分钟阅读</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>

            <Link href={`/blog/${post.slug}`} className="group block">
              <h2 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-blue-600">
                {post.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {post.summary}
              </p>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                阅读全文
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
