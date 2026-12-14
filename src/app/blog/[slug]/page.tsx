import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Compass, ListTree } from "lucide-react";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

function extractHeadings(markdown: string): string[] {
  return markdown
    .split(/\r?\n/)
    .filter((line) => line.startsWith("## "))
    .map((line) => line.replace(/^##\s+/, "").trim());
}

export default function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  const headings = extractHeadings(post.content);

  const archLink = post.relatedArchNode
    ? `/projects/ml-tutor?node=${encodeURIComponent(post.relatedArchNode)}${
        post.relatedScenario
          ? `&scenario=${encodeURIComponent(post.relatedScenario)}`
          : ""
      }`
    : null;

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        返回工程博客列表
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Editorial Reading Sheet */}
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 sm:p-10 lg:col-span-8">
          <header className="border-b border-[#ECEAE3] pb-6">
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

            <h1 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-stone-900 sm:text-2xl">
              {post.title}
            </h1>

            <p className="mt-2.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
              {post.summary}
            </p>
          </header>

          <article className="prose prose-stone mt-7 max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-h2:text-lg prose-p:text-sm prose-p:leading-7 prose-li:text-sm prose-table:text-xs prose-th:bg-[#FAF9F5] prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </article>
        </div>

        {/* Fumadocs-Inspired Right Sticky Context & TOC Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="sticky top-20 space-y-3.5">
            {archLink && (
              <div className="rounded-2xl border border-[#E6E4DD] bg-white p-4">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                  3D 架构联动验证
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  本文所述工程模块已在等轴测三维架构看板中建模，可一键跳转并展开对应子算子与数据流：
                </p>
                <Link
                  href={archLink}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
                >
                  <Compass className="h-3.5 w-3.5" />
                  在等轴测看板中定位该模块 →
                </Link>
              </div>
            )}

            {headings.length > 0 && (
              <div className="rounded-2xl border border-[#E6E4DD] bg-white p-4">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-stone-400">
                  <ListTree className="h-3.5 w-3.5" />
                  本文核心章节
                </div>
                <ul className="mt-2.5 space-y-2 border-l border-[#E6E4DD] pl-3 text-xs text-stone-600">
                  {headings.map((h) => (
                    <li key={h} className="leading-snug">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
