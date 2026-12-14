import { z } from "zod";

export const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

export const SubModuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  roleTag: z.string().min(1),
  offsetXYZ: Vec3Schema,
  modulePath: z.string().min(1),
  metricBadge: z.string().optional(),
  summary: z.string().min(1),
  details: z.array(z.string().min(1)).min(1),
});

export const InterviewQASchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const ArchitectureInsightSchema = z.object({
  id: z.string().min(1),
  badge: z.string().min(1),
  badgeTone: z.enum(["emerald", "amber", "violet", "blue", "rose"]),
  moduleLabel: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  targetMacroId: z.string().min(1),
  targetSubId: z.string().optional(),
  relatedEdgeIds: z.array(z.string().min(1)).optional(),
});

export const MacroModuleSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  code: z.string().min(1), // e.g. "01"
  gradeBadge: z.string().min(1), // e.g. "A+ · 核心" or "MRR 0.596"
  figurineKind: z.enum(["console", "chart", "clipboard", "vault", "analytics"]),
  zoneFill: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  zoneBorder: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  position: Vec3Schema,
  position2D: z.tuple([z.number(), z.number()]),
  headlineMetric: z.string().min(1),
  summary: z.string().min(1),
  techStack: z.array(z.string().min(1)).min(1),
  subModules: z.array(SubModuleSchema).min(1),
  interviewQAs: z.array(InterviewQASchema).min(1),
});

export const MacroEdgeSchema = z.object({
  id: z.string().min(1),
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().min(1),
  kind: z.enum(["primary", "index", "fallback"]),
  arcHeight: z.number().optional(),
});

export const FlowStepSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  activeMacroIds: z.array(z.string().min(1)).min(1),
  activeEdgeIds: z.array(z.string().min(1)),
  highlightSubIds: z.array(z.string().min(1)).optional(),
  payloadHint: z.string().optional(),
});

export const FlowScenarioSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  badge: z.string().min(1),
  summary: z.string().min(1),
  steps: z.array(FlowStepSchema).min(2),
});

export const BenchmarkRowSchema = z.object({
  strategy: z.string().min(1),
  keyMetric: z.string().min(1),
  strength: z.string().min(1),
  boundaryNote: z.string().min(1),
});

export const ArchitectureSpecSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  oneLiner: z.string().min(1),
  problemStatement: z.string().min(1),
  coreApproach: z.string().min(1),
  period: z.string().min(1),
  role: z.string().min(1),
  heroMetrics: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
      detail: z.string().min(1),
    })
  ),
  macroModules: z.array(MacroModuleSchema).min(2),
  edges: z.array(MacroEdgeSchema).min(1),
  scenarios: z.array(FlowScenarioSchema).min(1),
  insights: z.array(ArchitectureInsightSchema).min(1),
  benchmarks: z.array(BenchmarkRowSchema),
});

export type ArchitectureInsightSpec = z.infer<typeof ArchitectureInsightSchema>;

export type SubModuleSpec = z.infer<typeof SubModuleSchema>;
export type MacroModuleSpec = z.infer<typeof MacroModuleSchema>;
export type MacroEdgeSpec = z.infer<typeof MacroEdgeSchema>;
export type FlowStepSpec = z.infer<typeof FlowStepSchema>;
export type FlowScenarioSpec = z.infer<typeof FlowScenarioSchema>;
export type BenchmarkRow = z.infer<typeof BenchmarkRowSchema>;
export type ArchitectureSpec = z.infer<typeof ArchitectureSpecSchema>;

export interface GraphValidationIssue {
  code:
    | "SCHEMA_INVALID"
    | "DUPLICATE_ID"
    | "DANGLING_EDGE"
    | "INVALID_SCENARIO_REF"
    | "MACRO_COLLISION"
    | "SUBMODULE_COLLISION";
  message: string;
}

export function euclideanDistance3D(
  a: [number, number, number],
  b: [number, number, number]
): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Validates both structural Zod contracts and 3D spatial / topological invariants.
 */
export function validateArchitectureSpec(
  input: unknown,
  minMacroDistance = 2.8,
  minSubDistance = 1.2
): { valid: boolean; issues: GraphValidationIssue[] } {
  const parsed = ArchitectureSpecSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      issues: parsed.error.issues.map((i) => ({
        code: "SCHEMA_INVALID",
        message: `${i.path.join(".")}: ${i.message}`,
      })),
    };
  }

  const spec = parsed.data;
  const issues: GraphValidationIssue[] = [];

  const macroIds = new Set<string>();
  const subIds = new Set<string>();
  const edgeIds = new Set<string>();

  for (const m of spec.macroModules) {
    if (macroIds.has(m.id)) {
      issues.push({
        code: "DUPLICATE_ID",
        message: `Duplicate macro module id: ${m.id}`,
      });
    }
    macroIds.add(m.id);

    for (const s of m.subModules) {
      if (subIds.has(s.id) || macroIds.has(s.id)) {
        issues.push({
          code: "DUPLICATE_ID",
          message: `Duplicate submodule id: ${s.id}`,
        });
      }
      subIds.add(s.id);
    }

    // Check pairwise spacing among submodules of the same macro module
    for (let i = 0; i < m.subModules.length; i++) {
      for (let j = i + 1; j < m.subModules.length; j++) {
        const dist = euclideanDistance3D(
          m.subModules[i].offsetXYZ,
          m.subModules[j].offsetXYZ
        );
        if (dist < minSubDistance) {
          issues.push({
            code: "SUBMODULE_COLLISION",
            message: `Submodules ${m.subModules[i].id} and ${m.subModules[j].id} are too close (${dist.toFixed(2)} < ${minSubDistance})`,
          });
        }
      }
    }
  }

  // Check pairwise 3D spacing among macro modules so default view is crystal clear
  for (let i = 0; i < spec.macroModules.length; i++) {
    for (let j = i + 1; j < spec.macroModules.length; j++) {
      const dist = euclideanDistance3D(
        spec.macroModules[i].position,
        spec.macroModules[j].position
      );
      if (dist < minMacroDistance) {
        issues.push({
          code: "MACRO_COLLISION",
          message: `Macro modules ${spec.macroModules[i].id} and ${spec.macroModules[j].id} are too close (${dist.toFixed(2)} < ${minMacroDistance})`,
        });
      }
    }
  }

  for (const e of spec.edges) {
    if (edgeIds.has(e.id)) {
      issues.push({
        code: "DUPLICATE_ID",
        message: `Duplicate edge id: ${e.id}`,
      });
    }
    edgeIds.add(e.id);

    if (!macroIds.has(e.from) || !macroIds.has(e.to)) {
      issues.push({
        code: "DANGLING_EDGE",
        message: `Edge ${e.id} references unknown macro endpoint (${e.from} -> ${e.to})`,
      });
    }
  }

  for (const sc of spec.scenarios) {
    for (const [idx, step] of sc.steps.entries()) {
      for (const mid of step.activeMacroIds) {
        if (!macroIds.has(mid)) {
          issues.push({
            code: "INVALID_SCENARIO_REF",
            message: `Scenario ${sc.id} step ${idx + 1} references unknown macro id: ${mid}`,
          });
        }
      }
      for (const eid of step.activeEdgeIds) {
        if (!edgeIds.has(eid)) {
          issues.push({
            code: "INVALID_SCENARIO_REF",
            message: `Scenario ${sc.id} step ${idx + 1} references unknown edge id: ${eid}`,
          });
        }
      }
      for (const sid of step.highlightSubIds ?? []) {
        if (!subIds.has(sid)) {
          issues.push({
            code: "INVALID_SCENARIO_REF",
            message: `Scenario ${sc.id} step ${idx + 1} references unknown submodule id: ${sid}`,
          });
        }
      }
    }
  }

  return { valid: issues.length === 0, issues };
}
