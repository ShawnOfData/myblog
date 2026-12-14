import React from "react";
import Link from "next/link";
import { Box, FileText, BookOpen, Home } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-slate-900"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
            LS
          </span>
          <span>刘朔 · 工程作品集</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium text-slate-600">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">首页</span>
          </Link>
          <Link
            href="/projects/ml-tutor"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Box className="h-3.5 w-3.5 text-blue-600" />
            <span>3D 架构展厅</span>
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>工程博客</span>
          </Link>
          <Link
            href="/resume"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>多方向简历</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
