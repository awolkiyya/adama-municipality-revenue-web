"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { cn } from "@/lib/utils";
import { IconType } from "@/types/dashboard";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type MetricCardProps = {
  title: string;
  value: string;
  helper: string;
  icon: IconType;
  iconClassName?: string;
  trend?: number | null;
  trendData?: number[];
};

/* -------------------------------------------------------------------------- */
/* Smooth monotone path (no overshoot)                                        */
/* -------------------------------------------------------------------------- */

function smoothPath(pts: { x: number; y: number }[]) {
  const n = pts.length;
  const dx: number[] = [];
  const s: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    s[i] = (pts[i + 1].y - pts[i].y) / dx[i];
  }

  const t: number[] = [s[0]];
  for (let i = 1; i < n - 1; i++) {
    t[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
  }
  t[n - 1] = s[n - 2];

  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) {
      t[i] = t[i + 1] = 0;
      continue;
    }
    const a = t[i] / s[i];
    const b = t[i + 1] / s[i];
    const h = Math.hypot(a, b);
    if (h > 3) {
      const k = 3 / h;
      t[i] = k * a * s[i];
      t[i + 1] = k * b * s[i];
    }
  }

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const k = dx[i] / 3;
    d += ` C ${p0.x + k} ${p0.y + t[i] * k}, ${p1.x - k} ${p1.y - t[i + 1] * k}, ${p1.x} ${p1.y}`;
  }
  return d;
}

/* -------------------------------------------------------------------------- */
/* Sparkline                                                                  */
/* -------------------------------------------------------------------------- */

function Sparkline({
  data,
  positive,
}: {
  data: number[];
  positive: boolean;
}) {
  const width = 120;
  const height = 40;
  const pad = 3;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - pad - ((v - min) / range) * (height - pad * 2),
  }));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Historical trend"
      className={cn(
        "h-10 w-24 shrink-0 overflow-visible sm:w-28",
        positive ? "text-emerald-500" : "text-rose-500",
      )}
    >
      <path
        d={smoothPath(points)}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Metric Card                                                                */
/* -------------------------------------------------------------------------- */

export default function MetricCard({
  title,
  value,
  helper,
  icon: Icon,
  iconClassName,
  trend,
  trendData,
}: MetricCardProps) {
  const hasTrend = typeof trend === "number" && Number.isFinite(trend);

  const series = (trendData ?? []).filter(Number.isFinite);
  const hasChart = series.length >= 2;

  const isPositive = hasTrend
    ? trend >= 0
    : hasChart
      ? series[series.length - 1] >= series[0]
      : true;

  return (
    <Card
      className={cn(
        "min-w-0 overflow-hidden",
        "border bg-card shadow-none",
        "transition-colors duration-200",
        "hover:bg-muted/[0.15]",
      )}
    >
      <CardContent className="flex items-center justify-between gap-3 p-4">
        {/* Left: text */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Icon
              className={cn(
                "size-4 shrink-0",
                iconClassName ?? "text-muted-foreground",
              )}
            />
            <p className="break-words text-xs font-medium text-muted-foreground sm:text-sm">
              {title}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
            <p className="break-words text-2xl font-semibold leading-none tracking-tight tabular-nums sm:text-3xl">
              {value}
            </p>

            {hasTrend && (
              <span
                className={cn(
                  "inline-flex items-center text-xs font-medium tabular-nums",
                  isPositive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400",
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="size-3" />
                ) : (
                  <ArrowDownRight className="size-3" />
                )}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
          </div>

          <p className="break-words text-[11px] text-muted-foreground sm:text-xs">
            {helper}
          </p>
        </div>

        {/* Right: sparkline */}
        {hasChart && <Sparkline data={series} positive={isPositive} />}
      </CardContent>
    </Card>
  );
}