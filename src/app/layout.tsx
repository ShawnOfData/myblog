import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "刘朔 · 工程作品集与 3D 架构技术博客",
  description:
    "刘朔（2027届数据科学与大数据技术）个人求职作品集：交互式渐进 3D 软件架构可视化、RAG/Agent 与 Java 全栈工程实践、深度技术复盘博客。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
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
