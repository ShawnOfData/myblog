import type { ArchitectureSpec } from "@/schemas/architecture.schema";
import { mlTutorArchSpec } from "./ml-tutor.arch";
import { veteranPlatformArchSpec } from "./veteran-platform.arch";

export type ProjectSlug = "ml-tutor" | "veteran-platform";

export interface PortfolioProjectMeta {
  slug: ProjectSlug;
  code: string;
  shortName: string;
  pillLabel: string;
  subtitle: string;
  tint: string;
  border: string;
  accent: string;
  spec: ArchitectureSpec;
}

export const portfolioProjects: PortfolioProjectMeta[] = [
  {
    slug: "ml-tutor",
    code: "01",
    shortName: "机器学习智能助教",
    pillLabel: "01 AI助教",
    subtitle: "MRR 0.375→0.596 · 429页知识库",
    tint: "#EEF6F0",
    border: "#5B9A68",
    accent: "#15803D",
    spec: mlTutorArchSpec,
  },
  {
    slug: "veteran-platform",
    code: "02",
    shortName: "退役士兵高并发平台",
    pillLabel: "02 高并发平台",
    subtitle: "7,000+ QPS · Spring Boot + Redis",
    tint: "#EEF5FF",
    border: "#528BFF",
    accent: "#2563EB",
    spec: veteranPlatformArchSpec,
  },
];

export const architectureRegistry: Record<string, ArchitectureSpec> = {
  [mlTutorArchSpec.slug]: mlTutorArchSpec,
  [veteranPlatformArchSpec.slug]: veteranPlatformArchSpec,
};

export const portfolioProjectMap: Record<ProjectSlug, PortfolioProjectMeta> = {
  "ml-tutor": portfolioProjects[0],
  "veteran-platform": portfolioProjects[1],
};

export const allArchitectures: ArchitectureSpec[] = portfolioProjects.map(
  (p) => p.spec
);
