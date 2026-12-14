import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Box } from "lucide-react";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

export default function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  const archLink = post.relatedArchNode
    ? `/projects/ml-tutor?node=${encodeURIComponent(post.relatedArchNode)}${
        post.relatedScenario
          ? `&scenario=${encodeURIComponent(post.relatedScenario)}`
          : ""
      }`
    : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        返回全部文章
      </Link>

      <header className="mt-4 border-b border-slate-200 pb-6">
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

        <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
          {post.title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {post.summary}
        </p>

        {archLink && (
          <div className="mt-4">
            <Link
              href={archLink}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/80"
            >
              <Box className="h-3.5 w-3.5" />
              在 3D 架构工作台中联动定位本文所属模块 →
            </Link>
          </div>
        )}
      </header>

      <article className="prose prose-slate mt-8 max-w-none rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-sm prose-p:leading-7 prose-li:text-sm prose-table:text-xs">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </article>
    </div>
  );
}
