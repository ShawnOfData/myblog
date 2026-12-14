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
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: mod.accentColor }}
                  />
                  {mod.gradeBadge}
                </span>
                <span className="font-mono text-[10px] text-stone-400">
                  {mod.code}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-bold text-stone-900">
                {mod.name}
              </div>
              <div className="mt-0.5 text-[11px] text-stone-500">
                {mod.subtitle}
              </div>
            </div>
          ),
        },
        style: {
          width: 224,
          borderRadius: 14,
          padding: "10px 12px",
          background: mod.zoneFill,
          border:
            isExpanded || isStepActive
              ? `2px solid ${mod.zoneBorder}`
              : `1.5px dashed ${mod.zoneBorder}`,
          opacity: isDimmed ? 0.38 : 1,
          boxShadow:
            isExpanded || isStepActive
              ? "0 8px 20px -6px rgba(24, 24, 20, 0.12)"
              : "0 1px 2px rgba(24, 24, 20, 0.04)",
          cursor: "pointer",
        },
      });

      if (isExpanded) {
        mod.subModules.forEach((sub, idx) => {
          const offsetX = (idx - (mod.subModules.length - 1) / 2) * 190;
          const subY =
            mod.position2D[1] > 220
              ? mod.position2D[1] + 135
              : mod.position2D[1] - 125;
          const subActive = selectedSubId === sub.id;

          outNodes.push({
            id: sub.id,
            position: { x: mod.position2D[0] + offsetX, y: subY },
            data: {
              label: (
                <div className="text-left">
                  <div className="text-[10px] font-semibold text-stone-400">
                    {sub.roleTag}
                  </div>
                  <div className="text-[11px] font-bold text-stone-800">
                    {sub.name}
                  </div>
                  {sub.metricBadge && (
                    <div className="mt-0.5 text-[10px] font-medium text-emerald-700">
                      {sub.metricBadge}
                    </div>
                  )}
                </div>
              ),
            },
            style: {
              width: 178,
              borderRadius: 10,
              padding: "8px 10px",
              background: "#FFFFFF",
              border: subActive
                ? `2px solid ${mod.accentColor}`
                : "1px solid #D6D3CD",
              cursor: "pointer",
            },
          });

          outEdges.push({
            id: `sub-edge-${mod.id}-${sub.id}`,
            source: mod.id,
            target: sub.id,
            animated: true,
            style: { stroke: mod.accentColor, strokeWidth: 1.5 },
          });
        });
      }
    }

    for (const e of spec.edges) {
      const isActive = currentStep?.activeEdgeIds.includes(e.id) ?? false;
      const stroke =
        e.kind === "fallback"
          ? "#EA580C"
          : e.kind === "index"
          ? "#2563EB"
          : "#15803D";
      outEdges.push({
        id: e.id,
        source: e.from,
        target: e.to,
        label: e.label,
        animated: isActive || e.kind !== "primary",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: stroke,
        },
        style: {
          stroke,
          strokeWidth: isActive ? 2.4 : 1.5,
          opacity: currentStep && !isActive ? 0.25 : 0.88,
        },
        labelStyle: {
          fill: "#44403C",
          fontWeight: 600,
          fontSize: 10.5,
        },
        labelBgStyle: {
          fill: "#FFFFFF",
          fillOpacity: 0.95,
        },
      });
    }

    return { nodes: outNodes, edges: outEdges };
  }, [spec, expandedMacroId, selectedSubId, currentStep]);

  return (
    <div className="h-full w-full bg-white">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.2 }}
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
        <Background color="#EAE8E1" gap={22} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
