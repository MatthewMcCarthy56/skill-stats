"use client";

import { useState } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  TooltipContentProps,
  BaseTickContentProps,
  useChartWidth,
  useChartHeight,
  useMargin,
  ZIndexLayer,
  DefaultZIndexes,
} from "recharts";
import { Domain } from "@/types/domain";
import { getDomainBaseScore, getDomainScore } from "@/lib/domains";

const BASE_COLOR = "#3b82f6";
const INCREASE_COLOR = "#4ade80";
const OUTER_RADIUS_PERCENT = 70;
const START_ANGLE = 90;
const END_ANGLE = -270;
const RADIAN = Math.PI / 180;

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
) {
  return {
    x: cx + Math.cos(-angleDeg * RADIAN) * radius,
    y: cy + Math.sin(-angleDeg * RADIAN) * radius,
  };
}

function midpoint(a: { x: number; y: number }, b: { x: number; y: number }) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Invisible hit areas, one per domain, each a "kite" from the chart center
// out to the midpoints of the two adjacent hexagon edges and the domain's
// own vertex — following the grid's straight polygon edges (not an arc) so
// together the wedges exactly tile the hexagon. Rendered in a ZIndexLayer
// above Radar's fill (area) layer so clicks land on the wedge instead of
// being swallowed by the Base/Total polygons.
function ClickableDomainSectors({
  domains,
  onSelectDomain,
}: {
  domains: Domain[];
  onSelectDomain: (domainId: string) => void;
}) {
  const width = useChartWidth();
  const height = useChartHeight();
  const margin = useMargin();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!width || !height || domains.length === 0) return null;

  const cx = width / 2;
  const cy = height / 2;
  const maxRadius =
    Math.min(
      width - (margin?.left ?? 0) - (margin?.right ?? 0),
      height - (margin?.top ?? 0) - (margin?.bottom ?? 0)
    ) / 2;
  const outerRadius = maxRadius * (OUTER_RADIUS_PERCENT / 100);
  const step = (END_ANGLE - START_ANGLE) / domains.length;
  const n = domains.length;

  const vertices = domains.map((_, i) =>
    polarToCartesian(cx, cy, outerRadius, START_ANGLE + step * i)
  );

  return (
    <ZIndexLayer zIndex={DefaultZIndexes.area + 1}>
      <g>
        {domains.map((domain, i) => {
          const prev = vertices[(i - 1 + n) % n];
          const curr = vertices[i];
          const next = vertices[(i + 1) % n];
          const before = midpoint(prev, curr);
          const after = midpoint(curr, next);
          const path = `M ${cx} ${cy} L ${before.x} ${before.y} L ${curr.x} ${curr.y} L ${after.x} ${after.y} Z`;

          return (
            <path
              key={domain.id}
              d={path}
              fill={domain.color}
              fillOpacity={hoveredIndex === i ? 0.12 : 0}
              stroke="none"
              tabIndex={-1}
              style={{
                cursor: "pointer",
                outline: "none",
                transition: "fill-opacity 120ms ease",
              }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() =>
                setHoveredIndex((cur) => (cur === i ? null : cur))
              }
              onClick={() => onSelectDomain(domain.id)}
            />
          );
        })}
      </g>
    </ZIndexLayer>
  );
}

interface RadarChartComponentProps {
  domains: Domain[];
  onSelectDomain: (domainId: string) => void;
}

function StatTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  const domainName = (payload[0]?.payload as { domain?: string } | undefined)
    ?.domain;
  const base = payload.find((p) => p.dataKey === "base")?.value;
  const total = payload.find((p) => p.dataKey === "total")?.value;
  const baseValue = typeof base === "number" ? base : 0;
  const totalValue = typeof total === "number" ? total : 0;
  const increase = totalValue - baseValue;

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-sm shadow-xl">
      <div className="mb-1 font-semibold text-slate-100">{domainName}</div>
      <div style={{ color: BASE_COLOR }}>Base: {baseValue}</div>
      {increase > 0 && (
        <div style={{ color: INCREASE_COLOR }}>+{increase} from goals</div>
      )}
      <div className="text-slate-300">Total: {totalValue} / 100</div>
    </div>
  );
}

function makeClickableTick(
  domains: Domain[],
  onSelectDomain: (domainId: string) => void
) {
  return function ClickableTick({ x, y, textAnchor, payload }: BaseTickContentProps) {
    const domain = domains.find((d) => d.name === payload?.value);
    return (
      <text
        x={x}
        y={y}
        textAnchor={textAnchor}
        fill={domain ? domain.color : "#cbd5e1"}
        fontSize={13}
        fontWeight={600}
        className="cursor-pointer select-none outline-none hover:underline"
        style={{ outline: "none" }}
        tabIndex={-1}
        onClick={() => domain && onSelectDomain(domain.id)}
      >
        {payload?.value}
      </text>
    );
  };
}

export default function RadarChartComponent({
  domains,
  onSelectDomain,
}: RadarChartComponentProps) {
  const data = domains.map((d) => ({
    domain: d.name,
    base: getDomainBaseScore(d),
    total: getDomainScore(d),
    fullMark: 100,
  }));

  return (
    <div>
      <div className="h-[440px] w-full sm:h-[560px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius={`${OUTER_RADIUS_PERCENT}%`}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis
              dataKey="domain"
              tick={makeClickableTick(domains, onSelectDomain)}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tickCount={6}
              tick={{ fill: "#64748b", fontSize: 10 }}
              axisLine={false}
            />
            {/* Rendered first (behind): total score, so any excess over the
                base polygon shows through as the green "increase" halo. */}
            <Radar
              name="Total"
              dataKey="total"
              stroke={INCREASE_COLOR}
              strokeWidth={2}
              fill={INCREASE_COLOR}
              fillOpacity={0.35}
              dot={{ r: 3, strokeWidth: 1, stroke: "#0f172a" }}
              isAnimationActive
              animationDuration={350}
              animationEasing="ease-out"
            />
            {/* Rendered second (in front): base score, covering the inner
                region up to each skill's base level. */}
            <Radar
              name="Base"
              dataKey="base"
              stroke={BASE_COLOR}
              strokeWidth={2}
              fill={BASE_COLOR}
              fillOpacity={0.55}
              dot={{ r: 3, strokeWidth: 1, stroke: "#0f172a" }}
              isAnimationActive
              animationDuration={350}
              animationEasing="ease-out"
            />
            <Tooltip content={StatTooltip} isAnimationActive={false} />
            {/* Rendered last (on top): invisible per-domain wedges so a
                click anywhere in a domain's slice navigates to it, not
                just clicks on the axis label. */}
            <ClickableDomainSectors
              domains={domains}
              onSelectDomain={onSelectDomain}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-1 flex items-center justify-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: BASE_COLOR }}
          />
          Base
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: INCREASE_COLOR }}
          />
          From goals
        </span>
      </div>
    </div>
  );
}
