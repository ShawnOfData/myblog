import type { ArchitectureSpec } from "@/schemas/architecture.schema";
import { mlTutorArchSpec } from "./ml-tutor.arch";

export const architectureRegistry: Record<string, ArchitectureSpec> = {
  [mlTutorArchSpec.slug]: mlTutorArchSpec,
};

export const allArchitectures: ArchitectureSpec[] = [mlTutorArchSpec];
