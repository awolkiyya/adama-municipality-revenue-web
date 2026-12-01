
"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  Smartphone,
  Wallet,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";

import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "@/lib/reports/revenue-collection/helpers";

import type {
  PaymentMethodItem,
} from "@/lib/reports/revenue-collection/calculations";

type CollectionChannelsProps = {
  methodData: PaymentMethodItem[];
  methodTotal: number;
  digitalShare: number;
  locale?: string;
  currency?: string;
};

type Metric = "amount" | "count";

const METHOD_ICONS: Record<string, typeof Wallet> = {
  Cash: Banknote,
  "Bank transfer": CreditCard,
  Online: Smartphone,
};

export function CollectionChannels({
  methodData,
  methodTotal,
  digitalShare,
  locale = "en-ET",
  currency = "ETB",
}: CollectionChannelsProps) {
  const [metric, setMetric] = useState<Metric>("amount");

  const countTotal = useMemo(
    () =>
      methodData.reduce(
        (total, method) => total + method.count,
        0,
      ),
    [methodData],
  );

  const rows = useMemo(() => {
    const total = metric === "amount" ? methodTotal : countTotal;

    return methodData
      .map((method) => {
        const value =
          metric === "amount" ? method.value : method.count;

        return {
          ...method,
          share: total > 0 ? (value / total) * 100 : 0,
          average:
            method.count > 0
              ? method.value / method.count
              : 0,
        };
      })
      .sort((a, b) =>
        metric === "amount"
          ? b.value - a.value
          : b.count - a.count,
      );
  }, [methodData, methodTotal, countTotal, metric]);

  const hasData = methodTotal > 0 && methodData.length > 0;

  const topMethod = useMemo(
    () =>
      [...methodData]
        .filter((method) => method.value > 0)
        .sort((a, b) => b.value - a.value)[0],
    [methodData],
  );

  const topShare =
    methodTotal > 0 && topMethod
      ? (topMethod.value / methodTotal) * 100
      : 0;

  const insight = useMemo(() => {
    if (!topMethod) return null;

    if (topShare >= 70) {
      return `${topMethod.name} accounts for ${topShare.toFixed(0)}% of collections. Revenue is heavily dependent on this channel.`;
    }

    if (topShare < 50 && methodData.filter((item) => item.value > 0).length > 1) {
      return "Collections are distributed across multiple payment channels.";
    }

    return `${topMethod.name} is the leading collection channel.`;
  }, [topMethod, topShare, methodData]);

  return (
    <Card className="h-full min-w-0 shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base">
              Collection channels
            </CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">
              Completed collections by payment method
            </p>
          </div>

          <Wallet
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              Total collected
            </p>

            <p className="mt-1 break-words text-2xl font-semibold tracking-tight tabular-nums">
              {formatCompactCurrency(
                methodTotal,
                currency,
                locale,
              )}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {formatNumber(countTotal, locale)} payments
            </p>
          </div>

          <div className="min-w-0 border-l pl-4">
            <p className="text-xs text-muted-foreground">
              Digital share
            </p>

            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              {digitalShare.toFixed(1)}%
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Online collections
            </p>
          </div>
        </div>

        {hasData ? (
          <>
            {/* Distribution */}
            <div
              className="flex h-2.5 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={rows
                .map(
                  (row) =>
                    `${row.name}: ${row.share.toFixed(1)}%`,
                )
                .join(", ")}
            >
              {rows
                .filter((row) => row.share > 0)
                .map((row) => (
                  <div
                    key={row.name}
                    className="h-full transition-[width] duration-300"
                    style={{
                      width: `${row.share}%`,
                      backgroundColor: row.color,
                    }}
                  />
                ))}
            </div>

            {/* Breakdown heading */}
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">
                Payment breakdown
              </p>

              <div
                className="inline-flex rounded-md border bg-muted/40 p-0.5"
                role="group"
                aria-label="Breakdown metric"
              >
                <button
                  type="button"
                  onClick={() => setMetric("amount")}
                  aria-pressed={metric === "amount"}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    metric === "amount"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Amount
                </button>

                <button
                  type="button"
                  onClick={() => setMetric("count")}
                  aria-pressed={metric === "count"}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    metric === "count"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Payments
                </button>
              </div>
            </div>

            {/* Channels */}
            <div className="divide-y">
              {rows.map((row, index) => {
                const Icon =
                  METHOD_ICONS[row.name] ?? Wallet;

                return (
                  <div
                    key={row.name}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${row.color} 12%, transparent)`,
                        color: row.color,
                      }}
                    >
                      <Icon
                        className="size-4"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium">
                          {row.name}
                        </p>

                        {index === 0 && rows.length > 1 && (
                          <span className="text-[10px] font-medium text-muted-foreground">
                            Leading
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {metric === "amount"
                          ? `${formatNumber(row.count, locale)} payments`
                          : formatCurrency(
                              row.value,
                              currency,
                              locale,
                            )}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {metric === "amount"
                          ? formatCompactCurrency(
                              row.value,
                              currency,
                              locale,
                            )
                          : formatNumber(row.count, locale)}
                      </p>

                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {row.share.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* One useful insight */}
            {insight && (
              <div className="border-t pt-3">
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Insight:
                  </span>{" "}
                  {insight}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-lg border border-dashed px-4 py-8 text-center">
            <p className="text-sm font-medium">
              No payment data yet
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Completed payment-method data will appear here.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
