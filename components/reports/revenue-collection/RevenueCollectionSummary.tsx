
"use client";

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock3,
  Wallet,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "@/lib/reports/revenue-collection/helpers";

import type {
  CollectionPipelineItem,
} from "@/lib/reports/revenue-collection/calculations";

type RevenueCollectionSummaryProps = {
  recognized: number;
  recognizedCount: number;
  completedValue: number;
  heldValue: number;
  totalTransactions: number;
  pendingAmount: number;
  pendingCount: number;
  pipeline: CollectionPipelineItem[];
  locale?: string;
  currency?: string;
};

function MetricCard({
  title,
  value,
  helper,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  helper: string;
  icon: typeof Wallet;
  iconClassName: string;
}) {
  return (
    <Card className="min-w-0 shadow-none">
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            {title}
          </p>

          <p className="truncate text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            {value}
          </p>

          <p className="text-xs text-muted-foreground">
            {helper}
          </p>
        </div>

        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
        >
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
  );
}

export function RevenueCollectionSummary({
  recognized,
  recognizedCount,
  completedValue,
  heldValue,
  totalTransactions,
  pendingAmount,
  pendingCount,
  pipeline,
  locale = "en-ET",
  currency = "ETB",
}: RevenueCollectionSummaryProps) {
  const completedShare =
    recognized > 0
      ? (completedValue / recognized) * 100
      : 0;

  const heldShare =
    recognized > 0
      ? (heldValue / recognized) * 100
      : 0;

  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Recognized collections"
          value={formatCompactCurrency(
            recognized,
            currency,
            locale,
          )}
          helper={`${formatNumber(recognizedCount, locale)} recognized payments`}
          icon={Banknote}
          iconClassName="bg-primary/10 text-primary"
        />

        <MetricCard
          title="Completed collection value"
          value={formatCompactCurrency(
            completedValue,
            currency,
            locale,
          )}
          helper={`${completedShare.toFixed(1)}% of recognized collections`}
          icon={CheckCircle2}
          iconClassName="bg-emerald-500/10 text-emerald-600"
        />

        <MetricCard
          title="Cash requiring attention"
          value={formatCompactCurrency(
            heldValue,
            currency,
            locale,
          )}
          helper={`${heldShare.toFixed(1)}% of recognized collections`}
          icon={AlertTriangle}
          iconClassName="bg-amber-500/10 text-amber-600"
        />

        <MetricCard
          title="Total transactions"
          value={formatNumber(totalTransactions, locale)}
          helper={`${formatNumber(pendingCount, locale)} pending payments`}
          icon={Wallet}
          iconClassName="bg-sky-500/10 text-sky-600"
        />
      </div>

      {/* <Card className="shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-base">
                Payment pipeline
              </CardTitle>

              <p className="text-xs text-muted-foreground">
                Payments that are not yet reflected as completed collections
              </p>
            </div>

            <Clock3 className="size-4 shrink-0 text-muted-foreground" />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {pipeline.length === 0 ? (
            <p className="py-3 text-center text-sm text-muted-foreground">
              No outstanding payment activity.
            </p>
          ) : (
            <>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                {pipeline.map((item) => {
                  const total = pipeline.reduce(
                    (sum, entry) => sum + entry.amount,
                    0,
                  );

                  const width =
                    total > 0
                      ? (item.amount / total) * 100
                      : 0;

                  return (
                    <div
                      key={item.key}
                      title={`${item.label}: ${formatCurrency(
                        item.amount,
                        currency,
                        locale,
                      )}`}
                      className="h-full transition-all"
                      style={{
                        width: `${width}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {pipeline.map((item) => (
                  <div
                    key={item.key}
                    className="flex min-w-0 items-start gap-2"
                  >
                    <span
                      className="mt-1.5 size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {item.label}
                      </p>

                      <p className="truncate text-sm font-semibold tabular-nums">
                        {formatCurrency(
                          item.amount,
                          currency,
                          locale,
                        )}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatNumber(item.count, locale)} payments
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {pendingAmount > 0 && (
            <p className="border-t pt-3 text-xs text-muted-foreground">
              Pending amount:{" "}
              <span className="font-medium text-foreground">
                {formatCurrency(
                  pendingAmount,
                  currency,
                  locale,
                )}
              </span>
            </p>
          )}
        </CardContent>
      </Card> */}
    </section>
  );
}
