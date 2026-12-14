import type { ArchitectureSpec } from "@/schemas/architecture.schema";
import { mlTutorArchSpec } from "./ml-tutor.arch";
import { veteranPlatformArchSpec } from "./veteran-platform.arch";

export const architectureRegistry: Record<string, ArchitectureSpec> = {
  [mlTutorArchSpec.slug]: mlTutorArchSpec,
  [veteranPlatformArchSpec.slug]: veteranPlatformArchSpec,
};

export const allArchitectures: ArchitectureSpec[] = [
  mlTutorArchSpec,
  veteranPlatformArchSpec,
];
