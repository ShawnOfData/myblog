"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Box, FileText, Search, X } from "lucide-react";
import { useRoleStore } from "@/store/useRoleStore";
import { mlTutorArchSpec } from "@/data/architectures/ml-tutor.arch";

export interface SearchablePostItem {
  slug: string;
  title: string;
  tags: string[];
}

export default function CommandSearchModal({
  posts,
}: {
  posts: SearchablePostItem[];
}) {
  const router = useRouter();
  const { searchOpen, setSearchOpen } = useRoleStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const items = useMemo(() => {
    const list: {
      id: string;
      group: string;
      title: string;
      sub: string;
      href: string;
      kind: "arch" | "post" | "resume";
    }[] = [];

    for (const m of mlTutorArchSpec.macroModules) {
      list.push({
        id: `m-${m.id}`,
        group: "三维架构模块",
        title: `${m.code} ${m.name}`,
        sub: m.headlineMetric,
        href: `/projects/ml-tutor?node=${m.id}`,
        kind: "arch",
      });
      for (const s of m.subModules) {
        list.push({
          id: `s-${s.id}`,
          group: "子模块算子",
          title: s.name,
          sub: `${m.name} · ${s.modulePath}`,
          href: `/projects/ml-tutor?node=${s.id}`,
          kind: "arch",
        });
      }
    }

    for (const p of posts) {
      list.push({
        id: `p-${p.slug}`,
        group: "工程复盘文章",
        title: p.title,
        sub: p.tags.join(" · "),
        href: `/blog/${p.slug}`,
        kind: "post",
      });
    }

    list.push({
      id: "res-center",
      group: "简历中心",
      title: "多岗位方向单页 PDF 简历预览与下载",
      sub: "AI Agent / Java 全栈 / 测试运维实施",
      href: "/resume",
      kind: "resume",
    });

    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 10);
    return list
      .filter(
        (x) =>
          x.title.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [posts, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/25 px-4 pt-20 backdrop-blur-[2px]"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#ECEAE3] px-4 py-3">
          <Search className="h-4 w-4 text-stone-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 3D 架构节点、源码模块或技术博客..."
            className="flex-1 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400">
              未找到匹配项
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  router.push(item.href);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[#F7F6F2]"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] text-stone-600">
                  {item.kind === "arch" ? (
                    <Box className="h-3.5 w-3.5 text-emerald-700" />
                  ) : item.kind === "post" ? (
                    <BookOpen className="h-3.5 w-3.5 text-stone-700" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 text-amber-700" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-stone-900">
                    {item.title}
                  </div>
                  <div className="truncate text-[11px] text-stone-500">
                    {item.group} · {item.sub}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
