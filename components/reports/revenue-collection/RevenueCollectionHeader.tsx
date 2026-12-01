
"use client";

import {
  CalendarDays,
  Download,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type {
  RevenueCollectionDatePreset,
} from "@/hooks/report/use-revenue-collection-filters";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type RevenueCollectionHeaderProps = {
  title: string;
  description: string;
  onExport: () => void;
  onApplyPreset: (preset: RevenueCollectionDatePreset) => void;
  activePreset: RevenueCollectionDatePreset | null;
  exportDisabled?: boolean;
  rangeInvalid?: boolean;
};

/* -------------------------------------------------------------------------- */
/* Presets                                                                     */
/* -------------------------------------------------------------------------- */

const PRESETS: {
  value: RevenueCollectionDatePreset;
  label: string;
}[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "month", label: "This month" },
  { value: "30d", label: "Last 30 days" },
  { value: "quarter", label: "This quarter" },
  { value: "ytd", label: "Year to date" },
];

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function RevenueCollectionHeader({
  title,
  description,
  onExport,
  onApplyPreset,
  activePreset,
  exportDisabled = false,
  rangeInvalid = false,
}: RevenueCollectionHeaderProps) {
  const isExportDisabled = exportDisabled || rangeInvalid;

  return (
    <section
      aria-labelledby="revenue-collection-title"
      className="space-y-4"
    >
      {/* Heading and export */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1
            id="revenue-collection-title"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            {title}
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExport}
          disabled={isExportDisabled}
          className="w-full shrink-0 sm:w-auto"
        >
          <Download className="mr-2 size-4" />
          Export CSV
        </Button>
      </div>

      {/* Quick date presets */}
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex shrink-0 items-center gap-2 text-sm font-medium">
          <CalendarDays
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />

          <span>Date range</span>
        </div>

        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Quick date range presets"
        >
          {PRESETS.map((preset) => {
            const active = activePreset === preset.value;

            return (
              <Button
                key={preset.value}
                type="button"
                size="sm"
                variant={active ? "secondary" : "ghost"}
                onClick={() => onApplyPreset(preset.value)}
                aria-pressed={active}
                className="h-8 px-3"
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Date validation */}
      {rangeInvalid && (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          The start date cannot be later than the end date.
        </p>
      )}
    </section>
  );
}
