
"use client";

import { Skeleton } from "@/components/ui/skeleton";

function MetricCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-9 rounded-lg" />
      </div>

      <Skeleton className="mt-5 h-8 w-36" />
      <Skeleton className="mt-2 h-3 w-24" />

      <Skeleton className="mt-5 h-1.5 w-full rounded-full" />
    </div>
  );
}

function PanelSkeleton({
  height = "h-72",
}: {
  height?: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="space-y-2">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-3 w-60 max-w-full" />
      </div>

      <Skeleton className={`mt-6 w-full rounded-lg ${height}`} />
    </div>
  );
}

export function RevenueCollectionSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading revenue collection report"
    >
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
      </div>

      {/* Date range and filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center">
        <Skeleton className="h-9 w-64 max-w-full" />

        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <MetricCardSkeleton key={index} />
        ))}
      </div>

      {/* Recognition and pipeline */}
      <div className="grid gap-4 xl:grid-cols-2">
        <PanelSkeleton height="h-56" />
        <PanelSkeleton height="h-56" />
      </div>

      {/* Collection trend */}
      <PanelSkeleton height="h-80" />

      {/* Payment methods and domains */}
      <div className="grid gap-4 xl:grid-cols-2">
        <PanelSkeleton height="h-64" />
        <PanelSkeleton height="h-64" />
      </div>

      {/* Administrative units and payment sources */}
      <div className="grid gap-4 xl:grid-cols-2">
        <PanelSkeleton height="h-72" />
        <PanelSkeleton height="h-72" />
      </div>

      {/* Payment status */}
      <PanelSkeleton height="h-64" />
    </div>
  );
}
