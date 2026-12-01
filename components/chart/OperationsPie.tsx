"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type OperationsPieItem = {
  key: string;
  label: string;
  value: number;
  icon: LucideIcon;
  /** Tailwind text color, e.g. "text-sky-500". Used for the slice and the dot. */
  colorClass: string;
};

/* -------------------------------------------------------------------------- */
/* Operations donut                                                           */
/* -------------------------------------------------------------------------- */

export default function OperationsPie({
  items,
}: {
  items: OperationsPieItem[];
}) {
  const [active, setActive] = useState<string | null>(null);

  // Hover on desktop, tap on touch screens
  const toggle = (key: string) =>
    setActive((current) => (current === key ? null : key));

  const total = items.reduce((sum, item) => sum + item.value, 0);

  // Internal drawing units only. The SVG scales to its container.
  const size = 168;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const visibleCount = items.filter((item) => item.value > 0).length;
  const gap = visibleCount > 1 ? 3 : 0;

  let offset = 0;

  const slices = items.map((item) => {
    const length = total > 0 ? (item.value / total) * circumference : 0;
    const slice = { item, length, offset };
    offset += length;
    return slice;
  });

  const activeItem = items.find((item) => item.key === active) ?? null;

  const percent = (value: number) =>
    total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";

  const summary = items
    .map((item) => `${item.label}: ${item.value.toLocaleString()}`)
    .join(", ");

  return (
    // flex-wrap: when the card is too narrow, the legend drops under the donut
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-6">
      {/* Donut: fluid size between 9rem and 11rem */}
      <div className="relative aspect-square w-36 shrink-0 sm:w-44">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Revenue operations. ${summary}`}
          className="size-full -rotate-90"
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-muted"
          />

          {slices.map(({ item, length, offset: start }) =>
            length > 0 ? (
              <circle
                key={item.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(length - gap, 0)} ${circumference}`}
                strokeDashoffset={-start}
                onMouseEnter={() => setActive(item.key)}
                onMouseLeave={() => setActive(null)}
                onClick={() => toggle(item.key)}
                className={cn(
                  item.colorClass,
                  "cursor-pointer transition-opacity duration-150",
                  active && active !== item.key && "opacity-30",
                )}
              />
            ) : null,
          )}
        </svg>

        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-[22%] text-center">
          <span className="text-xl font-semibold leading-none tracking-tight tabular-nums sm:text-2xl">
            {(activeItem ? activeItem.value : total).toLocaleString()}
          </span>

          <span className="mt-1.5 line-clamp-2 text-[11px] leading-tight text-muted-foreground sm:text-xs">
            {activeItem
              ? `${percent(activeItem.value)}% · ${activeItem.label}`
              : "Total records"}
          </span>
        </div>
      </div>

      {/* Legend: sits beside the donut when there is room, below it when not */}
      <dl className="min-w-0 flex-[1_1_15rem] space-y-1">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.key}
              onMouseEnter={() => setActive(item.key)}
              onMouseLeave={() => setActive(null)}
              onClick={() => toggle(item.key)}
              className={cn(
                "flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2.5 transition-colors",
                active === item.key ? "bg-muted/60" : "hover:bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "size-2.5 shrink-0 rounded-full bg-current",
                  item.colorClass,
                )}
                aria-hidden="true"
              />

              <Icon
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />

              <dt className="min-w-0 flex-1 basis-28 break-words text-sm font-medium text-muted-foreground">
                {item.label}
              </dt>

              <dd className="ml-auto flex shrink-0 items-baseline gap-2">
                <span className="text-sm font-semibold tabular-nums">
                  {item.value.toLocaleString()}
                </span>

                <span className="w-12 text-right text-xs tabular-nums text-muted-foreground">
                  {percent(item.value)}%
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}