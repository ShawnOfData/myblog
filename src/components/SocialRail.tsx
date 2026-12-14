"use client";

import React from "react";
import { socialLinks, type SocialLink } from "@/data/social";

const ICON_MAP: Record<SocialLink["icon"], React.ReactNode> = {
  github: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  ),
  repo: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  ),
  blog: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  ),
};

/** 左侧竖向个人平台图标栏（悬停显示名称） */
export default function SocialRail() {
  return (
    <nav
      aria-label="个人平台"
      className="pointer-events-auto fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-1.5 rounded-full border border-[#E5E2DA] bg-white/90 p-1.5 shadow-sm backdrop-blur-md sm:flex"
    >
      {socialLinks.map((link) => (
        <a
          key={link.id}
          href={link.href}
          target={link.href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noreferrer"
          className="group relative flex h-8 w-8 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-900 hover:text-white"
        >
          {ICON_MAP[link.icon]}
          <span className="pointer-events-none absolute left-10 whitespace-nowrap rounded-md border border-[#E5E2DA] bg-white px-2 py-1 text-[11px] font-medium text-stone-700 opacity-0 shadow-sm transition group-hover:opacity-100">
            {link.label}
          </span>
        </a>
      ))}
    </nav>
  );
}

export { ICON_MAP as SOCIAL_ICON_MAP };
