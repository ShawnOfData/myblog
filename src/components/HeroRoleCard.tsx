"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Mail,
  MapPin,
  Phone,
  Terminal,
} from "lucide-react";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";
import { useRoleStore } from "@/store/useRoleStore";
import { SpotlightCard } from "@/components/SpotlightCard";

const trackOrder: RoleTrackKey[] = ["ai_python", "java_fullstack", "qa_ops"];

export default function HeroRoleCard() {
  const { activeRole, setActiveRole } = useRoleStore();
  const track = candidateProfile.tracks[activeRole];

  return (
    <section className="mx-auto max-w-[1260px] px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left 7-Col Bento Identity & Key Quantitative Proof */}
        <SpotlightCard className="p-6 sm:p-7 lg:col-span-7">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                {candidateProfile.cohort}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                  {candidateProfile.name}
                </h1>
                <span className="text-sm font-medium text-stone-500">
                  {candidateProfile.school} · {candidateProfile.major}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                {track.tagline}
              </p>

              {/* Minimalist Tabular Metric Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2.5">
                  <div className="font-mono text-base font-extrabold tabular-nums text-stone-900">
                    ~1.5w 行
                  </div>
                  <div className="text-[11px] text-stone-500">
                    助教核心研发代码
                  </div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2.5">
                  <div className="font-mono text-base font-extrabold tabular-nums text-emerald-800">
                    0.375→0.596
                  </div>
                  <div className="text-[11px] text-stone-500">
                    混合检索 MRR 跃升
                  </div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2.5">
                  <div className="font-mono text-base font-extrabold tabular-nums text-stone-900">
                    7,000+ QPS
                  </div>
                  <div className="text-[11px] text-stone-500">
                    JMeter 压测调优峰值
                  </div>
                </div>
                <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2.5">
                  <div className="font-mono text-base font-extrabold tabular-nums text-stone-900">
                    217 项
                  </div>
                  <div className="text-[11px] text-stone-500">
                    通过聚焦自动化测试
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-[#ECEAE3] pt-3.5 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-stone-400" />
                {candidateProfile.targetCities.join(" / ")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-stone-400" />
                {candidateProfile.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-stone-400" />
                {candidateProfile.email}
              </span>
            </div>
          </div>
        </SpotlightCard>

        {/* Right 5-Col Bento Role-Matched Stack & Resume Action */}
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-5">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  <Terminal className="h-3.5 w-3.5 text-emerald-700" />
                  岗位匹配能力矩阵
                </span>
                <span className="text-[11px] text-stone-400">
                  与右上角视角同步
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl border border-[#E6E4DD] bg-[#F7F6F2] p-1">
                {trackOrder.map((key) => {
                  const item = candidateProfile.tracks[key];
                  const active = activeRole === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveRole(key)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? "bg-white text-stone-900 shadow-xs"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <ul className="mt-3.5 space-y-2 text-xs text-stone-700">
                {track.coreSkills.map((sk) => (
                  <li key={sk} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span className="leading-relaxed">{sk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ECEAE3] pt-3.5">
              <a
                href={track.resumePdfPath}
                download={track.resumeDownloadName}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
              >
                <Download className="h-3.5 w-3.5" />
                下载《{track.label}》PDF 简历
              </a>
              <Link
                href="/resume"
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5E2DA] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-[#EFECE6]"
              >
                预览
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
