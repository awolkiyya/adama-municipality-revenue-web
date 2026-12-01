
"use client";

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ShieldCheck,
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
} from "@/lib/reports/revenue-collection/helpers";

type RevenueRecognitionPanelProps = {
  recognized: number;
  nonCash: number;
  reconciledCash: number;
  unreconciledCash: number;
  discrepancyCash: number;
  locale?: string;
  currency?: string;
};

const RECOGNITION_ITEMS = [
  {
    key: "non-cash",
    label: "Non-cash collections",
    description: "Received through non-cash payment channels",
    icon: CircleDollarSign,
    color: "var(--chart-2)",
  },
  {
    key: "reconciled",
    label: "Reconciled cash",
    description: "Confirmed through cash reconciliation",
    icon: ShieldCheck,
    color: "var(--chart-1)",
  },
  {
    key: "unreconciled",
    label: "Unreconciled cash",
    description: "Awaiting reconciliation",
    icon: Clock3,
    color: "var(--chart-4)",
  },
  {
    key: "discrepancy",
    label: "Cash discrepancies",
    description: "Differences identified during reconciliation",
    icon: AlertTriangle,
    color: "var(--destructive)",
  },
] as const;

export function RevenueRecognitionPanel({
  recognized,
  nonCash,
  reconciledCash,
  unreconciledCash,
  discrepancyCash,
  locale = "en-ET",
  currency = "ETB",
}: RevenueRecognitionPanelProps) {
  const amounts = [
    nonCash,
    reconciledCash,
    unreconciledCash,
    discrepancyCash,
  ];

  const items = RECOGNITION_ITEMS.map((item, index) => ({
    ...item,
    amount: amounts[index],
  }));

  const breakdownTotal = items.reduce(
    (total, item) => total + item.amount,
    0,
  );

  const difference = Math.abs(breakdownTotal - recognized);
  const isBalanced = difference <= 0.01;

  const getShare = (amount: number) =>
    recognized > 0
      ? Math.min(100, Math.max(0, (amount / recognized) * 100))
      : 0;

  const hasData = recognized > 0;

  return (
    <Card className="h-full min-w-0 shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base">
              Revenue recognition
            </CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">
              Collection composition and reconciliation status
            </p>
          </div>

          <Banknote
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Recognized total */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              Recognized collections
            </p>

            <p className="mt-1 break-words text-2xl font-semibold tracking-tight tabular-nums">
              {formatCompactCurrency(
                recognized,
                currency,
                locale,
              )}
            </p>
          </div>

          <p className="text-xs tabular-nums text-muted-foreground">
            {formatCurrency(recognized, currency, locale)}
          </p>
        </div>

        {hasData ? (
          <>
            {/* Composition */}
            <div
              className="flex h-3 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={items
                .map(
                  (item) =>
                    `${item.label}: ${getShare(item.amount).toFixed(1)}%`,
                )
                .join(", ")}
            >
              {items
                .filter((item) => item.amount > 0)
                .map((item) => (
                  <div
                    key={item.key}
                    className="h-full"
                    style={{
                      width: `${getShare(item.amount)}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.label}: ${formatCurrency(
                      item.amount,
                      currency,
                      locale,
                    )}`}
                  />
                ))}
            </div>

            {/* Recognition breakdown */}
            <div className="divide-y">
              {items.map((item) => {
                const Icon = item.icon;
                const share = getShare(item.amount);

                return (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${item.color} 12%, transparent)`,
                        color: item.color,
                      }}
                    >
                      <Icon
                        className="size-4"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {item.label}
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCurrency(
                          item.amount,
                          currency,
                          locale,
                        )}
                      </p>

                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {share.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reconciliation check */}
            <div className="border-t pt-3">
              {isBalanced ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2
                    className="size-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />

                  <span>
                    Breakdown matches recognized collections.
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <AlertTriangle
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />

                    Reconciliation difference
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Breakdown total:{" "}
                    {formatCurrency(
                      breakdownTotal,
                      currency,
                      locale,
                    )}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Difference:{" "}
                    {formatCurrency(
                      difference,
                      currency,
                      locale,
                    )}
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-dashed px-4 py-8 text-center">
            <p className="text-sm font-medium">
              No recognition data yet
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Collection recognition figures will appear here.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
