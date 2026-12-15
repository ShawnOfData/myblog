"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { candidateProfile, type RoleTrackKey } from "@/data/profile";
import { socialLinks } from "@/data/social";

const trackOrder: RoleTrackKey[] = ["java_fullstack", "ai_python", "qa_ops"];

export default function ContactPage() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="mx-auto max-w-[1060px] space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#263C32]">
          <Send className="h-3.5 w-3.5" />
          Harbor · 联系与职业意向
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#202622] sm:text-3xl">
          期待加入工程团队，一起把想法落地
        </h1>
        <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">
          {candidateProfile.cohort} · 欢迎全栈开发、AI 应用 / Python、Java 后端或测试开发/运维实施相关实习转正与 2027 届校招机会联系。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Direct Contact Channels */}
        <div className="space-y-4 rounded-2xl border border-[#D9D0BB] bg-white p-6 lg:col-span-6">
          <h2 className="text-sm font-extrabold text-[#202622]">
            直接联系方式
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-3.5">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#263C32]" />
                <div>
                  <div className="text-[11px] text-stone-500">电子邮箱</div>
                  <a
                    href={`mailto:${candidateProfile.email}`}
                    className="font-mono text-xs font-bold text-[#202622] hover:underline"
                  >
                    {candidateProfile.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("email", candidateProfile.email)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-[#F3F1E9]"
              >
                {copiedField === "email" ? (
                  <>
                    <Check className="h-3 w-3 text-[#263C32]" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> 复制
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-3.5">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#263C32]" />
                <div>
                  <div className="text-[11px] text-stone-500">联系电话</div>
                  <span className="font-mono text-xs font-bold text-[#202622]">
                    {candidateProfile.phone}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("phone", candidateProfile.phone)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9D0BB] bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:bg-[#F3F1E9]"
              >
                {copiedField === "phone" ? (
                  <>
                    <Check className="h-3 w-3 text-[#263C32]" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> 复制
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-3.5">
              <MapPin className="h-4 w-4 shrink-0 text-[#A77D53]" />
              <div>
                <div className="text-[11px] text-stone-500">意向工作城市</div>
                <div className="text-xs font-semibold text-[#202622]">
                  {candidateProfile.targetCities.join(" · ")}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#ECE8DF] pt-4">
            <div className="text-xs font-bold text-[#202622]">GitHub 与站点源码</div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9D0BB] bg-[#F3F1E9] px-3 py-1.5 text-xs font-semibold text-[#202622] hover:bg-white"
                >
                  {link.label}
                  <ExternalLink className="h-3 w-3 text-stone-400" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Single-Page PDF Resumes Quick Download */}
        <div className="space-y-4 rounded-2xl border border-[#D9D0BB] bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#202622]">
              三大岗位方向单页 A4 简历下载
            </h2>
            <Link
              href="/resume"
              className="text-xs font-semibold text-[#263C32] hover:underline"
            >
              在线预览 →
            </Link>
          </div>

          <div className="space-y-3">
            {trackOrder.map((key) => {
              const track = candidateProfile.tracks[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#202622]">
                      {track.label}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-stone-500">
                      {track.targetRoles}
                    </div>
                  </div>
                  <a
                    href={track.resumePdfPath}
                    download={track.resumeDownloadName}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#263C32] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1a2b23]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
