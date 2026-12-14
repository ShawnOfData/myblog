"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import type { SearchablePostItem } from "@/components/CommandSearchModal";

export default function LayoutShell({
  posts,
  children,
}: {
  posts: SearchablePostItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isFull3DHome = pathname === "/";

  if (isFull3DHome) {
    return <main className="h-screen w-screen overflow-hidden">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar posts={posts} />
      <main className="flex-1">{children}</main>
      <footer className="mt-12 border-t border-[#E6E4DD] bg-[#F7F6F2] py-6 text-xs text-stone-500">
        <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            © 2026 刘朔 · 全栈开发工程师（2027 届 · 河北地质大学 数据科学与大数据技术）
          </div>
          <div>石家庄 · 北京 · 天津 ｜ 2742174166@qq.com</div>
        </div>
      </footer>
    </div>
  );
}
