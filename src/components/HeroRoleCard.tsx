"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Download, Mail, MapPin, Phone } from "lucide-react";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";

const trackOrder: RoleTrackKey[] = ["ai_python", "java_fullstack", "qa_ops"];

export default function HeroRoleCard() {
  const [activeKey, setActiveKey] = useState<RoleTrackKey>("ai_python");
  const track = candidateProfile.tracks[activeKey];

  return (
    <section className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          {/* Left Identity */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {candidateProfile.cohort}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {candidateProfile.name}
              <span className="ml-3 text-base font-medium text-slate-500 sm:text-xl">
                {candidateProfile.school} · {candidateProfile.major}
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {track.tagline}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {candidateProfile.targetCities.join(" / ")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {candidateProfile.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {candidateProfile.email}
              </span>
            </div>
          </div>

          {/* Right Role Lens Switcher & Direct Resume Action */}
          <div className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:max-w-md">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              按招聘岗位切换匹配能力视角
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
              {trackOrder.map((key) => {
                const item = candidateProfile.tracks[key];
                const active = activeKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveKey(key)}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <ul className="mt-3.5 space-y-1.5 text-xs text-slate-700">
              {track.coreSkills.map((sk) => (
                <li key={sk} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                  <span>{sk}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
              <a
                href={track.resumePdfPath}
                download={track.resumeDownloadName}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                下载该方向单页 PDF 简历
              </a>
              <Link
                href="/resume"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                在线预览
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
