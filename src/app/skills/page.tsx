import React from "react";
import Link from "next/link";
import { Cpu, Database, Gauge, Globe, Sparkles } from "lucide-react";
import { TechBadge } from "@/components/TechBadge";
import { SpotlightCard } from "@/components/SpotlightCard";

interface SkillDomain {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badges: string[];
  details: string[];
  evidenceProject: { label: string; href: string };
}

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: "ai-agent",
    title: "AI 应用开发 · RAG 与受控 Agent",
    subtitle: "可核对检索、混合召回排序与本地/云端混合推理",
    icon: <Sparkles className="h-4 w-4 text-[#263C32]" />,
    badges: ["Python", "FastAPI", "LangChain", "RAG", "FAISS", "Ollama"],
    details: [
      "基于 LangChain 与 FastAPI 构建 RESTful / WebSocket AI 服务接口，支持多格式教材解析、智能分块与向量入库",
      "优化中文分词 BM25 + 768 维向量 + RRF 融合，20 题同条件检索 MRR 由 0.375 提升至 0.596，多跳覆盖率 0.452 → 0.667",
      "落地标签协议循环、漏调强制检索回退与无证据诚实拒答策略，支持 Ollama 本地模型与云端 API 切换",
    ],
    evidenceProject: { label: "查看 AI 助教架构看板 →", href: "/projects/ml-tutor" },
  },
  {
    id: "java-backend",
    title: "Java 后端与高并发服务",
    subtitle: "Spring Boot 业务闭环、鉴权隔离与数据库连接池调优",
    icon: <Database className="h-4 w-4 text-[#2563EB]" />,
    badges: ["Java", "Spring Boot", "MySQL 8.0", "Redis", "JWT"],
    details: [
      "独立完成 MySQL 8.0 建模与 30+ 后端核心接口开发，覆盖注册、三类档案提交审核闭环、积分核发与 PDF 生成",
      "基于 Spring Security + JWT + Redis 实现双端隔离鉴权与 60 秒内 10 次提交的接口防刷限流",
      "使用 JMeter 定位 80 并发数据库连接池瓶颈并完成扩池调优，使读接口稳定支撑 7,000+ QPS，服务 200+ 真实用户",
    ],
    evidenceProject: {
      label: "查看高并发平台架构看板 →",
      href: "/projects/veteran-platform",
    },
  },
  {
    id: "frontend-3d",
    title: "现代前端全栈与 3D 交互工程",
    subtitle: "Vue 3 / Next.js 业务联调与 Three.js 等轴测可视化",
    icon: <Globe className="h-4 w-4 text-[#A77D53]" />,
    badges: ["Next.js", "React", "TypeScript", "Vue 3", "Three.js", "Tailwind"],
    details: [
      "熟练使用 Vue 3 + Element Plus 及 React / Next.js + TypeScript 完成前后端接口联调与响应式页面开发",
      "基于 React Three Fiber / Three.js + Zustand + React Flow 构建 3D/2D 双模架构引擎与多光照群岛世界",
      "遵循 prefers-reduced-motion、键盘可达性、WebGL 降级与资源显式释放（dispose）工程规范",
    ],
    evidenceProject: { label: "查看项目中心 →", href: "/projects" },
  },
  {
    id: "qa-ops",
    title: "性能压测、容器化运维与工程交付",
    subtitle: "JMeter 压测、自动化单测门禁与 Docker/Nginx 上线",
    icon: <Gauge className="h-4 w-4 text-[#263C32]" />,
    badges: ["JMeter", "Docker", "Nginx", "Vitest", "Pytest", "GitHub Actions"],
    details: [
      "熟练编写 JMeter 基准、阶梯、峰值等 6 类压测脚本，具备全链路瓶颈排查与服务稳定性调优实战经验",
      "使用 Docker / Docker Compose 与 Nginx 完成前后端分离系统容器化打包上线与 GitHub Actions 静态 CI 部署",
      "落地 217 项核心系统自动化测试与 Zod 契约校验门禁；具备软著全套源码与操作说明书独立交付能力",
    ],
    evidenceProject: { label: "查看单页简历中心 →", href: "/resume" },
  },
];

export default function SkillsPage() {
  return (
    <div className="mx-auto max-w-[1160px] space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
            <Cpu className="h-3.5 w-3.5" />
            Skills Observatory
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#202622] sm:text-3xl">
            全栈工程技能矩阵
          </h1>
          <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
            每项技术栈均锚定真实项目产出与可验证指标，覆盖 AI Agent、Java 高并发后端、现代前端与压测运维交付。
          </p>
        </div>

        <Link
          href="/resume"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#263C32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1a2b23]"
        >
          按岗位方向查阅 PDF 简历 →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SKILL_DOMAINS.map((domain) => (
          <SpotlightCard key={domain.id} className="flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#202622]">
                {domain.icon}
                {domain.title}
              </div>
              <p className="mt-1 text-xs text-stone-500">{domain.subtitle}</p>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {domain.badges.map((b) => (
                  <TechBadge key={b} name={b} compact />
                ))}
              </div>

              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-stone-600">
                {domain.details.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#263C32]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 border-t border-[#ECE8DF] pt-3 text-right">
              <Link
                href={domain.evidenceProject.href}
                className="text-xs font-semibold text-[#263C32] hover:underline"
              >
                {domain.evidenceProject.label}
              </Link>
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* AI Coding Workflow */}
      <section className="rounded-2xl border border-[#D9D0BB] bg-white p-6">
        <h2 className="text-sm font-extrabold text-[#202622]">
          AI Coding 工程提效实践
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
          参加校级专业 AI Coding 培训，熟练结合 Claude Code、Cursor、OpenCode 进行架构边界梳理、模块生成与契约测试门禁编写；坚持以 SRS/ADR 规范与自动化测试守住代码质量与交付可控性。
        </p>
      </section>
    </div>
  );
}
