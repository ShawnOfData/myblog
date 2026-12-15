import type { Metadata } from "next";
import "./globals.css";
import LayoutShell from "@/components/LayoutShell";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "刘朔 · 全屏 3D 等轴测工程群岛作品集",
  description:
    "刘朔（全栈开发工程师 · 2027届）全屏等轴测 3D 作品集：个人主岛、AI 助教系统 3D C4 架构岛、7,000+ QPS 退役士兵管理平台岛与工程文献馆。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const posts = getAllPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    tags: p.tags,
  }));

  return (
    <html lang="zh-CN">
      <body className="bg-[#F3F1E9] text-[#202622]">
        <LayoutShell posts={posts}>{children}</LayoutShell>
      </body>
    </html>
  );
}
