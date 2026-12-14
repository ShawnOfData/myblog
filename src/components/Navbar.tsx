"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import { useRoleStore } from "@/store/useRoleStore";
import type { RoleTrackKey } from "@/data/profile";
import CommandSearchModal, {
  type SearchablePostItem,
} from "@/components/CommandSearchModal";

const roleLabels: Record<RoleTrackKey, string> = {
  ai_python: "AI Agent 面试官",
  java_fullstack: "Java 全栈架构师",
  qa_ops: "测开与交付主管",
};

const navLinks = [
  { href: "/", label: "概览" },
  { href: "/projects/ml-tutor", label: "架构看板" },
  { href: "/blog", label: "工程博客" },
  { href: "/resume", label: "简历中心" },
];

export default function Navbar({
  posts = [],
}: {
  posts?: SearchablePostItem[];
}) {
  const pathname = usePathname();
  const { activeRole, setActiveRole, setSearchOpen } = useRoleStore();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E6E4DD] bg-[#F7F6F2]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1260px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left Comper-inspired Isometric Cube Cluster Brand + Context Badge */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-bold tracking-tight text-stone-900"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                className="text-stone-900"
              >
                <path
                  d="M12 2.5L19.5 6.8V15.4L12 19.7L4.5 15.4V6.8L12 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 11.1L19.5 6.8M12 11.1V19.7M12 11.1L4.5 6.8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
              <span className="text-[15px] font-extrabold tracking-tight">
                liushuo
              </span>
            </Link>

            <span className="hidden rounded-lg border border-[#E5E2DA] bg-white px-2.5 py-1 text-xs font-medium text-stone-600 md:inline-flex">
              2027 届求职作品集
            </span>

            {/* Editorial Navigation Pills */}
            <nav className="ml-1 flex items-center gap-1 text-xs sm:text-[13px]">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-lg px-3 py-1.5 font-medium transition ${
                      isActive
                        ? "bg-[#EAE6DD] font-semibold text-stone-900"
                        : "text-stone-600 hover:bg-[#EFECE6]/70 hover:text-stone-900"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: ⌘K Search + "View as: Interviewer Role" Pill + Green Avatar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center justify-between gap-6 rounded-lg border border-[#E5E2DA] bg-[#EFECE6]/65 px-3 py-1.5 text-xs text-stone-500 transition hover:border-stone-300 hover:bg-white sm:inline-flex"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-3.5 w-3.5 text-stone-400" />
                搜索模块与文章
              </span>
              <kbd className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-stone-400">
                ⌘K
              </kbd>
            </button>

            {/* Comper "View as: CTO ▾" Analogue */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] bg-[#EFECE6]/80 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-[#EAE6DD]"
              >
                <span className="hidden text-stone-500 sm:inline">视角:</span>
                <span className="font-semibold text-stone-900">
                  {roleLabels[activeRole]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
              </button>

              {roleMenuOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-48 rounded-xl border border-[#E5E2DA] bg-white p-1.5 shadow-lg"
                  onMouseLeave={() => setRoleMenuOpen(false)}
                >
                  {(Object.keys(roleLabels) as RoleTrackKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setActiveRole(key);
                        setRoleMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        activeRole === key
                          ? "bg-[#EFECE6] font-bold text-stone-900"
                          : "text-stone-600 hover:bg-[#FAF9F5]"
                      }`}
                    >
                      <span>{roleLabels[key]}</span>
                      {activeRole === key && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/resume"
              title="查看刘朔多方向简历"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#15803D] text-xs font-bold text-white shadow-xs transition hover:bg-[#166534]"
            >
              LS
            </Link>
          </div>
        </div>
      </header>

      <CommandSearchModal posts={posts} />
    </>
  );
}
