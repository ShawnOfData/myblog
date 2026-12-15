"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Download, Printer } from "lucide-react";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";
import { useRoleStore } from "@/store/useRoleStore";

const trackOrder: RoleTrackKey[] = ["ai_python", "java_fullstack", "qa_ops"];

export default function ResumeHubPage() {
  const { activeRole, setActiveRole } = useRoleStore();
  const track = candidateProfile.tracks[activeRole];

  return (
    <div className="mx-auto max-w-[1260px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
            多岗位方向单页简历中心
          </h1>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            基于单一真实经历事实库生成的三大岗位方向单页 A4 简历（与顶部视角同步），支持在线查阅或一键下载 PDF。
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-[#F3F1E9]"
          >
            <Printer className="h-4 w-4" />
            打印当前页
          </button>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3.5 py-2.5 text-xs font-semibold text-[#202622] transition hover:bg-white"
          >
            联系我 →
          </Link>
          <a
            href={track.resumePdfPath}
            download={track.resumeDownloadName}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#263C32] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1a2b23]"
          >
            <Download className="h-4 w-4" />
            下载《{track.resumeDownloadName}》
          </a>
        </div>
      </div>

      {/* Role Track Tabs */}
      <div className="mt-5 inline-flex flex-wrap gap-1.5 rounded-xl border border-[#E6E4DD] bg-white p-1.5">
        {trackOrder.map((key) => {
          const item = candidateProfile.tracks[key];
          const active = activeRole === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveRole(key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#EAE6DD] text-stone-900"
                  : "text-stone-600 hover:bg-[#FAF9F5] hover:text-stone-900"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#E6E4DD] bg-white p-5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
              目标岗位定位
            </div>
            <div className="mt-1 text-sm font-bold text-stone-900">
              {track.targetRoles}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              {track.tagline}
            </p>

            <div className="mt-4 border-t border-[#ECEAE3] pt-3.5">
              <div className="text-xs font-bold text-stone-900">
                该版本核心突出亮点
              </div>
              <ul className="mt-2 space-y-2 text-xs text-stone-700">
                {track.highlightedAchievements.map((ach) => (
                  <li key={ach} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span className="leading-relaxed">{ach}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white shadow-xs lg:col-span-8">
          <iframe
            key={track.resumePdfPath}
            src={track.resumePdfPath}
            title={track.resumeDownloadName}
            className="h-[780px] w-full"
          />
        </div>
      </div>
    </div>
  );
}
