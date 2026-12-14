"use client";

import React, { useState } from "react";
import { Download, CheckCircle2 } from "lucide-react";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";

const trackOrder: RoleTrackKey[] = ["ai_python", "java_fullstack", "qa_ops"];

export default function ResumeHubPage() {
  const [selected, setSelected] = useState<RoleTrackKey>("ai_python");
  const track = candidateProfile.tracks[selected];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            多岗位方向单页简历中心
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            基于单一真实经历事实库生成的三大岗位方向单页 A4 简历，支持在线直接查阅或一键下载 PDF。
          </p>
        </div>

        <a
          href={track.resumePdfPath}
          download={track.resumeDownloadName}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Download className="h-4 w-4" />
          下载《{track.resumeDownloadName}》
        </a>
      </div>

      {/* Role Track Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {trackOrder.map((key) => {
          const item = candidateProfile.tracks[key];
          const active = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Track Matching Highlights */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              目标岗位定位
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {track.targetRoles}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {track.tagline}
            </p>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="text-xs font-bold text-slate-900">
                该版本核心突出亮点
              </div>
              <ul className="mt-2 space-y-2 text-xs text-slate-700">
                {track.highlightedAchievements.map((ach) => (
                  <li key={ach} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="leading-relaxed">{ach}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Embedded 1-Page PDF Preview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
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
