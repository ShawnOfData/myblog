"use client";

import React from "react";

interface IconDef {
  color: string;
  bg: string;
  svg: React.ReactNode;
}

const ICONS: Record<string, IconDef> = {
  Java: {
    color: "#B45309",
    bg: "#FEF3C7",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
        <line x1="6" y1="2" x2="6" y2="4" />
        <line x1="10" y1="2" x2="10" y2="4" />
        <line x1="14" y1="2" x2="14" y2="4" />
      </svg>
    ),
  },
  "Spring Boot": {
    color: "#15803D",
    bg: "#DCFCE7",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22c4.5 0 8-3.5 8-8 0-3-1.5-6-3-8-1.5 2-3 3-5 3s-3.5-1-5-3c-1.5 2-3 5-3 8 0 4.5 3.5 8 8 8z" />
        <path d="M8 14c1.5 1.5 5 1.5 7-1" />
      </svg>
    ),
  },
  Python: {
    color: "#1D4ED8",
    bg: "#DBEAFE",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3H9a3 3 0 0 0-3 3v3h6v1H6a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h2" />
        <path d="M12 21h3a3 3 0 0 0 3-3v-3h-6v-1h6a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-2" />
        <circle cx="9.5" cy="6" r="0.7" fill="currentColor" />
        <circle cx="14.5" cy="18" r="0.7" fill="currentColor" />
      </svg>
    ),
  },
  FastAPI: {
    color: "#0F766E",
    bg: "#CCFBF1",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polygon points="13 7 8.5 13 12 13 11 17 15.5 11 12 11 13 7" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  LangChain: {
    color: "#166534",
    bg: "#ECFDF5",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  "Next.js": {
    color: "#1C1917",
    bg: "#F5F5F4",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M9 15V9l7 8" />
        <path d="M15 9v4" />
      </svg>
    ),
  },
  React: {
    color: "#0284C7",
    bg: "#E0F2FE",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  "Vue 3": {
    color: "#059669",
    bg: "#D1FAE5",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 5l9 15L21 5" />
        <path d="M7.5 5L12 12.5 16.5 5" />
      </svg>
    ),
  },
  TypeScript: {
    color: "#2563EB",
    bg: "#EFF6FF",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M7.5 10h5M10 10v7" />
        <path d="M16.5 11.5c-.5-.6-1.2-.8-1.9-.6-.8.2-1.2.8-1 1.5.2.6.8.9 1.6 1.1.9.2 1.5.6 1.5 1.5 0 1-.8 1.6-1.9 1.6-.8 0-1.4-.3-1.8-.8" />
      </svg>
    ),
  },
  MySQL: {
    color: "#0369A1",
    bg: "#E0F2FE",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="6" rx="7" ry="2.8" />
        <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6" />
        <path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
      </svg>
    ),
  },
  Redis: {
    color: "#B91C1C",
    bg: "#FEE2E2",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 3 21 7.5 12 12 3 7.5 12 3" />
        <polyline points="3 12 12 16.5 21 12" />
        <polyline points="3 16.5 12 21 21 16.5" />
      </svg>
    ),
  },
  Docker: {
    color: "#0284C7",
    bg: "#E0F2FE",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="7" width="3.2" height="3" />
        <rect x="9.5" y="7" width="3.2" height="3" />
        <rect x="13" y="7" width="3.2" height="3" />
        <rect x="9.5" y="4" width="3.2" height="3" />
        <path d="M3 13h17.5c-.5 4-3.5 6.5-8.5 6.5S4 17 3 13Z" />
      </svg>
    ),
  },
  Nginx: {
    color: "#15803D",
    bg: "#DCFCE7",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2.5 20 7 20 17 12 21.5 4 17 4 7 12 2.5" />
        <path d="M9 15.5v-7l6 7v-7" />
      </svg>
    ),
  },
  "Three.js": {
    color: "#334155",
    bg: "#F1F5F9",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 3 21 19 3 19 12 3" />
        <polygon points="12 10 16.5 18 7.5 18 12 10" />
      </svg>
    ),
  },
  RAG: {
    color: "#6D28D9",
    bg: "#F3E8FF",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.2-4.2" />
        <path d="M11 8v6M8 11h6" />
      </svg>
    ),
  },
  JMeter: {
    color: "#9A3412",
    bg: "#FFEDD5",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14l4-4" />
        <path d="M3.34 19a10 10 0 1 1 17.32 0" />
      </svg>
    ),
  },
  Ollama: {
    color: "#3F3F46",
    bg: "#F4F4F5",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="6" width="16" height="12" rx="4" />
        <circle cx="9.5" cy="12" r="1.2" fill="currentColor" />
        <circle cx="14.5" cy="12" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  "Vitest / CI": {
    color: "#4D7C0F",
    bg: "#ECFCCB",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  },
};

function matchIconKey(name: string): string | null {
  const lower = name.toLowerCase();
  if (lower.includes("spring")) return "Spring Boot";
  if (lower.includes("java")) return "Java";
  if (lower.includes("python")) return "Python";
  if (lower.includes("fastapi")) return "FastAPI";
  if (lower.includes("langchain")) return "LangChain";
  if (lower.includes("next")) return "Next.js";
  if (lower.includes("react")) return "React";
  if (lower.includes("vue")) return "Vue 3";
  if (lower.includes("typescript")) return "TypeScript";
  if (lower.includes("mysql")) return "MySQL";
  if (lower.includes("redis")) return "Redis";
  if (lower.includes("docker")) return "Docker";
  if (lower.includes("nginx")) return "Nginx";
  if (lower.includes("three")) return "Three.js";
  if (lower.includes("rag") || lower.includes("faiss")) return "RAG";
  if (lower.includes("jmeter")) return "JMeter";
  if (lower.includes("ollama")) return "Ollama";
  if (lower.includes("vitest") || lower.includes("ci")) return "Vitest / CI";
  return null;
}

export function TechBadge({
  name,
  compact = false,
}: {
  name: string;
  compact?: boolean;
}) {
  const key = matchIconKey(name);
  const def = key ? ICONS[key] : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] font-medium text-stone-700 transition hover:border-stone-300 hover:bg-white ${
        compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"
      }`}
    >
      {def && (
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: def.bg, color: def.color }}
        >
          {def.svg}
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}
