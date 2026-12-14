"use client";

import React, { useMemo } from "react";
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { ArchitectureSpec } from "@/schemas/architecture.schema";
import { useArchStore } from "@/engine/arch3d/store/useArchStore";

export default function Arch2DFlow({ spec }: { spec: ArchitectureSpec }) {
  const {
    expandedMacroId,
    selectedSubId,
    activeScenarioId,
    currentStepIndex,
    focusMacro,
    selectSubModule,
  } = useArchStore();

  const currentStep = useMemo(() => {
    if (!activeScenarioId) return null;
    const sc = spec.scenarios.find((s) => s.id === activeScenarioId);
    return sc?.steps[currentStepIndex] ?? null;
  }, [spec, activeScenarioId, currentStepIndex]);

  const { nodes, edges } = useMemo(() => {
    const outNodes: Node[] = [];
    const outEdges: Edge[] = [];

    for (const mod of spec.macroModules) {
      const isExpanded = expandedMacroId === mod.id;
      const isStepActive =
        currentStep?.activeMacroIds.includes(mod.id) ?? false;
      const isDimmed =
        (expandedMacroId !== null && !isExpanded) ||
        (currentStep !== null && !isStepActive);

      outNodes.push({
        id: mod.id,
        position: { x: mod.position2D[0], y: mod.position2D[1] },
        data: {
          label: (
            <div className="text-left">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: mod.accentColor }}
                >
                  {mod.code}
                </span>
                <span className="text-[10px] text-slate-400">
                  {isExpanded ? "已展开" : `${mod.subModules.length} 子模块`}
                </span>
              </div>
              <div className="mt-1 text-xs font-bold text-slate-900">
                {mod.name}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {mod.subtitle}
              </div>
              <div className="mt-1.5 border-t border-slate-100 pt-1 text-[10px] font-medium text-blue-700">
                {mod.headlineMetric}
              </div>
            </div>
          ),
        },
        style: {
          width: 230,
          borderRadius: 12,
          padding: "10px 12px",
          background: "#FFFFFF",
          border:
            isExpanded || isStepActive
              ? `2px solid ${mod.accentColor}`
              : "1px solid #CBD5E1",
          opacity: isDimmed ? 0.38 : 1,
          boxShadow:
            isExpanded || isStepActive
              ? "0 8px 20px -6px rgba(15, 23, 42, 0.14)"
              : "0 1px 3px rgba(15, 23, 42, 0.06)",
          cursor: "pointer",
        },
      });

      if (isExpanded) {
        mod.subModules.forEach((sub, idx) => {
          const offsetX = (idx - (mod.subModules.length - 1) / 2) * 195;
          const subY =
            mod.position2D[1] > 200
              ? mod.position2D[1] + 150
              : mod.position2D[1] - 135;
          const subActive = selectedSubId === sub.id;

          outNodes.push({
            id: sub.id,
            position: { x: mod.position2D[0] + offsetX, y: subY },
            data: {
              label: (
                <div className="text-left">
                  <div className="text-[10px] font-semibold text-slate-400">
                    {sub.roleTag}
                  </div>
                  <div className="text-[11px] font-bold text-slate-800">
                    {sub.name}
                  </div>
                  {sub.metricBadge && (
                    <div className="mt-0.5 text-[10px] text-blue-700">
                      {sub.metricBadge}
                    </div>
                  )}
                </div>
              ),
            },
            style: {
              width: 180,
              borderRadius: 10,
              padding: "8px 10px",
              background: subActive ? "#EFF6FF" : "#FFFFFF",
              border: subActive
                ? `2px solid ${mod.accentColor}`
                : "1px solid #94A3B8",
              cursor: "pointer",
            },
          });

          outEdges.push({
            id: `sub-edge-${mod.id}-${sub.id}`,
            source: mod.id,
            target: sub.id,
            animated: true,
            style: { stroke: mod.accentColor, strokeWidth: 1.6 },
          });
        });
      }
    }

    for (const e of spec.edges) {
      const isActive = currentStep?.activeEdgeIds.includes(e.id) ?? false;
      outEdges.push({
        id: e.id,
        source: e.from,
        target: e.to,
        label: isActive ? e.label : undefined,
        animated: isActive,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isActive ? "#2563EB" : "#94A3B8",
        },
        style: {
          stroke: isActive ? "#2563EB" : "#CBD5E1",
          strokeWidth: isActive ? 2.4 : 1.4,
        },
        labelStyle: {
          fill: "#1E293B",
          fontWeight: 600,
          fontSize: 11,
        },
      });
    }

    return { nodes: outNodes, edges: outEdges };
  }, [spec, expandedMacroId, selectedSubId, currentStep]);

  return (
    <div className="h-full w-full bg-slate-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        nodesDraggable={false}
        nodesConnectable={false}
        onPaneClick={() => focusMacro(null)}
        onNodeClick={(_, node) => {
          const macro = spec.macroModules.find((m) => m.id === node.id);
          if (macro) {
            focusMacro(expandedMacroId === macro.id ? null : macro.id);
            return;
          }
          for (const m of spec.macroModules) {
            if (m.subModules.some((s) => s.id === node.id)) {
              selectSubModule(m.id, node.id);
              return;
            }
          }
        }}
      >
        <Background color="#E2E8F0" gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
