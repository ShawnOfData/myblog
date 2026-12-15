"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Box, Compass, FileText, Search, X } from "lucide-react";
import { useRoleStore } from "@/store/useRoleStore";
import { allArchitectures } from "@/data/architectures";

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
      kind: "arch" | "post" | "resume" | "page";
    }[] = [
      {
        id: "page-about",
        group: "站内页面",
        title: "关于刘朔 · 教育背景、竞赛奖项与成长之路",
        sub: "河北地质大学 · 数据科学与大数据技术 · GPA 前 10%",
        href: "/about",
        kind: "page",
      },
      {
        id: "page-projects",
        group: "站内页面",
        title: "项目中心 · AI 助教 / 高并发平台 / 3D 作品集",
        sub: "完整背景、系统架构、难点方案与评测指标",
        href: "/projects",
        kind: "page",
      },
      {
        id: "page-skills",
        group: "站内页面",
        title: "技能矩阵 · AI Agent / Java 后端 / 全栈 / 压测运维",
        sub: "与真实项目量化产出锚定",
        href: "/skills",
        kind: "page",
      },
      {
        id: "page-contact",
        group: "站内页面",
        title: "联系方式与求职意向",
        sub: "石家庄 / 北京 / 天津 · 2027 届校招与实习转正",
        href: "/contact",
        kind: "page",
      },
    ];

    for (const spec of allArchitectures) {
      for (const m of spec.macroModules) {
        list.push({
          id: `${spec.slug}-m-${m.id}`,
          group: `${spec.title} · 架构模块`,
          title: `${m.code} ${m.name}`,
          sub: m.headlineMetric,
          href: `/projects/${spec.slug}?node=${m.id}`,
          kind: "arch",
        });
        for (const s of m.subModules) {
          list.push({
            id: `${spec.slug}-s-${s.id}`,
            group: `${spec.title} · 子模块`,
            title: s.name,
            sub: `${m.name} · ${s.modulePath}`,
            href: `/projects/${spec.slug}?node=${s.id}`,
            kind: "arch",
          });
        }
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
    if (!q) return list.slice(0, 12);
    return list
      .filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          x.sub.toLowerCase().includes(q) ||
          x.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [posts, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/25 px-4 pt-20 backdrop-blur-[2px]"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D9D0BB] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#ECEAE3] px-4 py-3">
          <Search className="h-4 w-4 text-stone-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 3D 架构节点、项目、页面或技术博客..."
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
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[#F3F1E9]"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] text-stone-600">
                  {item.kind === "arch" ? (
                    <Box className="h-3.5 w-3.5 text-[#263C32]" />
                  ) : item.kind === "post" ? (
                    <BookOpen className="h-3.5 w-3.5 text-stone-700" />
                  ) : item.kind === "page" ? (
                    <Compass className="h-3.5 w-3.5 text-[#A77D53]" />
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
