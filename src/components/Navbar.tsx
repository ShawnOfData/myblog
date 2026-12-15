"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { useRoleStore } from "@/store/useRoleStore";
import CommandSearchModal, {
  type SearchablePostItem,
} from "@/components/CommandSearchModal";

const navLinks = [
  { href: "/", label: "群岛" },
  { href: "/about", label: "关于" },
  { href: "/projects", label: "项目" },
  { href: "/skills", label: "技能" },
  { href: "/blog", label: "博客" },
  { href: "/resume", label: "简历" },
  { href: "/contact", label: "联系" },
];

export default function Navbar({
  posts = [],
}: {
  posts?: SearchablePostItem[];
}) {
  const pathname = usePathname();
  const { setSearchOpen } = useRoleStore();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#D9D0BB]/70 bg-[#F3F1E9]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1260px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left Brand + Minimalist Nav */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-[#202622]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                className="text-[#263C32]"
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
                shawn
              </span>
            </Link>

            <span className="hidden shrink-0 rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 text-xs font-medium text-stone-600 lg:inline-flex">
              全栈开发工程师
            </span>

            <nav className="ml-1 flex items-center gap-1 overflow-x-auto text-xs sm:text-[13px]">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 font-medium transition sm:px-3 ${
                      isActive
                        ? "bg-[#263C32] font-semibold text-white"
                        : "text-stone-600 hover:bg-[#E7E2D4]/70 hover:text-[#202622]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: ⌘K Search + Avatar */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center justify-between gap-5 rounded-lg border border-[#D9D0BB] bg-white/80 px-3 py-1.5 text-xs text-stone-500 transition hover:border-stone-400 hover:bg-white md:inline-flex"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-3.5 w-3.5 text-stone-400" />
                搜索模块与文章
              </span>
              <kbd className="rounded bg-[#F3F1E9] px-1.5 py-0.5 font-mono text-[10px] text-stone-500">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/resume"
              title="查看简历"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#263C32] text-xs font-bold text-white shadow-xs transition hover:bg-[#1a2b23]"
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
