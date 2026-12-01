
"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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
  CollectionTrendItem,
} from "@/lib/reports/revenue-collection/calculations";

type CollectionTrendChartProps = {
  data: CollectionTrendItem[];
  locale?: string;
  currency?: string;
};

type TooltipPayloadItem = {
  payload?: CollectionTrendItem;
};

function TrendTooltip({
  active,
  payload,
  locale,
  currency,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  locale: string;
  currency: string;
}) {
  if (!active || !payload?.length) return null;

  const item = payload.find(
    (entry) => entry.payload,
  )?.payload;

  if (!item) return null;

  return (
    <div className="min-w-44 rounded-lg border bg-popover p-3 shadow-md">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {item.label}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground">
            Collected
          </span>

          <span className="text-sm font-semibold tabular-nums">
            {formatCurrency(
              item.collected,
              currency,
              locale,
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground">
            Cumulative
          </span>

          <span className="text-sm font-medium tabular-nums">
            {formatCurrency(
              item.cumulative,
              currency,
              locale,
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground">
            Payments
          </span>

          <span className="text-sm font-medium tabular-nums">
            {formatNumber(item.count, locale)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CollectionTrendChart({
  data,
  locale = "en-ET",
  currency = "ETB",
}: CollectionTrendChartProps) {
  const totalCollected = data.reduce(
    (total, item) => total + item.collected,
    0,
  );

  const totalPayments = data.reduce(
    (total, item) => total + item.count,
    0,
  );

  const hasData = data.some(
    (item) => item.collected > 0 || item.count > 0,
  );

  return (
    <Card className="h-full min-w-0 shadow-none">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Collection trend
            </CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">
              Daily and cumulative completed collections
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <div>
              <span className="text-muted-foreground">
                Collected{" "}
              </span>

              <span className="font-semibold tabular-nums">
                {formatCompactCurrency(
                  totalCollected,
                  currency,
                  locale,
                )}
              </span>
            </div>

            <div>
              <span className="text-muted-foreground">
                Payments{" "}
              </span>

              <span className="font-semibold tabular-nums">
                {formatNumber(totalPayments, locale)}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {!hasData ? (
          <div className="flex h-72 items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">
              No collection data available for this period.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[var(--chart-2)]" />
                Daily collections
              </span>

              <span className="flex items-center gap-2">
                <span className="h-0.5 w-4 bg-[var(--chart-1)]" />
                Cumulative collections
              </span>
            </div>

            <div
              className="h-72 w-full"
              role="img"
              aria-label="Chart showing daily and cumulative completed collections"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data}
                  margin={{
                    top: 8,
                    right: 8,
                    bottom: 0,
                    left: 4,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="dailyCollectionGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--chart-2)"
                        stopOpacity={0.22}
                      />

                      <stop
                        offset="100%"
                        stopColor="var(--chart-2)"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "var(--muted-foreground)",
                      fontSize: 11,
                    }}
                    minTickGap={24}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tick={{
                      fill: "var(--muted-foreground)",
                      fontSize: 11,
                    }}
                    tickFormatter={(value: number) =>
                      formatCompactCurrency(
                        value,
                        currency,
                        locale,
                      )
                    }
                  />

                  <Tooltip
                    content={
                      <TrendTooltip
                        locale={locale}
                        currency={currency}
                      />
                    }
                    cursor={{
                      stroke: "var(--border)",
                      strokeDasharray: "3 3",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="collected"
                    name="Daily collections"
                    stroke="var(--chart-2)"
                    strokeWidth={2}
                    fill="url(#dailyCollectionGradient)"
                    dot={false}
                    activeDot={{ r: 4 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    name="Cumulative collections"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
