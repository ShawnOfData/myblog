"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Download, Mail, MapPin } from "lucide-react";
import { candidateProfile, withBasePath } from "@/data/profile";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TechBadge } from "@/components/TechBadge";

const FULLSTACK_CORE_STACK = [
  "Java",
  "Spring Boot",
  "Python",
  "FastAPI",
  "LangChain",
  "RAG",
  "Next.js",
  "Vue 3",
  "TypeScript",
  "MySQL",
  "Redis",
  "Docker",
  "Nginx",
  "JMeter",
  "Three.js",
  "Ollama",
];

export default function HeroRoleCard() {
  return (
    <section className="mx-auto max-w-[1260px] px-4 pt-6 sm:px-6 sm:pt-7">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left 7-Col Minimalist Identity & Core Metrics */}
        <SpotlightCard className="p-6 lg:col-span-7">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  全栈开发工程师
                </span>
                <span className="text-xs text-stone-400">
                  2027 届本科 · GPA 专业前 10%
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                  {candidateProfile.name}
                </h1>
                <span className="text-sm text-stone-500">
                  {candidateProfile.school} · 数据科学与大数据技术
                </span>
              </div>

              <p className="mt-2 text-sm text-stone-600">
                专注 Java / Python 后端架构、RAG &amp; Agent 应用落地与现代 Web 全栈工程交付。
              </p>

              {/* Compact 4-Metric Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2">
                  <div className="font-mono text-[15px] font-bold tabular-nums text-stone-900">
                    ~1.5w 行
                  </div>
                  <div className="text-[11px] text-stone-500">助教核心代码</div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2">
                  <div className="font-mono text-[15px] font-bold tabular-nums text-stone-900">
                    0.375→0.596
                  </div>
                  <div className="text-[11px] text-stone-500">混合检索 MRR</div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2">
                  <div className="font-mono text-[15px] font-bold tabular-nums text-stone-900">
                    7,000+ QPS
                  </div>
                  <div className="text-[11px] text-stone-500">JMeter 压测峰值</div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2">
                  <div className="font-mono text-[15px] font-bold tabular-nums text-stone-900">
                    217 项
                  </div>
                  <div className="text-[11px] text-stone-500">自动化测试通过</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE3] pt-3.5">
              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-stone-400" />
                  石家庄 / 北京 / 天津
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-stone-400" />
                  {candidateProfile.email}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={withBasePath("/resumes/java-fullstack.pdf")}
                  download="刘朔-Java后端与全栈开发-2027届.pdf"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  下载简历
                </a>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-[#EFECE6]"
                >
                  全部版本
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Right 5-Col Visual Iconified Tech Stack (Zero Dense Text Wall) */}
        <SpotlightCard className="p-6 lg:col-span-5">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  CORE TECH STACK
                </span>
                <span className="text-[11px] text-stone-400">
                  后端 · AI · 前端 · 运维
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {FULLSTACK_CORE_STACK.map((tech) => (
                  <TechBadge key={tech} name={tech} />
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-[#ECEAE3] pt-3 text-[11px] text-stone-500">
              蓝桥杯省三 · 挑战杯国家级立项 · 河北大数据大赛二等奖 · 软著已提交
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
