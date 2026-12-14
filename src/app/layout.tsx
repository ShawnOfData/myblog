import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "刘朔 · 等轴测 3D 架构作品集与工程技术博客",
  description:
    "刘朔（2027届数据科学与大数据技术）个人求职作品集：等轴测 C4 三维软件架构看板、RAG/Agent 与 Java 全栈工程实践、深度技术复盘博客。",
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
      <body className="min-h-screen flex flex-col bg-[#F7F6F2] text-stone-900">
        <Navbar posts={posts} />
        <main className="flex-1">{children}</main>
        <footer className="mt-12 border-t border-[#E6E4DD] bg-[#F7F6F2] py-6 text-xs text-stone-500">
          <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div>
              © 2026 刘朔 · 河北地质大学 数据科学与大数据技术（2027 届 · GPA 专业前 10%）
            </div>
            <div>
              意向方向：AI 应用 / Agent / Python · Java 全栈 · 测试开发与运维实施 ｜ 石家庄 · 北京 · 天津
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
