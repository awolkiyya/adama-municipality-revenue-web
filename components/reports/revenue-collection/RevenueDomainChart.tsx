
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  RevenueDomainItem,
} from "@/lib/reports/revenue-collection/calculations";

type RevenueDomainChartProps = {
  data: RevenueDomainItem[];
  locale?: string;
  currency?: string;
};

type TooltipPayloadItem = {
  payload?: RevenueDomainItem;
};

function RevenueDomainTooltip({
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

  const item = payload[0]?.payload;

  if (!item) return null;

  return (
    <div className="rounded-xl border bg-popover p-3 shadow-lg">
      <p className="text-xs font-medium text-muted-foreground">
        {item.name}
      </p>

      <p className="mt-1 text-sm font-semibold tabular-nums">
        {formatCurrency(item.value, currency, locale)}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {formatNumber(item.count, locale)} payments
      </p>
    </div>
  );
}

export function RevenueDomainChart({
  data,
  locale = "en-ET",
  currency = "ETB",
}: RevenueDomainChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  return (
    <Card className="h-full shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Revenue by domain
        </CardTitle>

        <p className="text-xs text-muted-foreground">
          Completed collection value across revenue domains
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              No revenue-domain data is available.
            </p>
          </div>
        ) : (
          <>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  layout="vertical"
                  margin={{
                    top: 4,
                    right: 12,
                    bottom: 4,
                    left: 8,
                  }}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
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

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "var(--muted-foreground)",
                      fontSize: 11,
                    }}
                  />

                  <Tooltip
                    content={
                      <RevenueDomainTooltip
                        locale={locale}
                        currency={currency}
                      />
                    }
                    cursor={{ fill: "var(--muted)" }}
                  />

                  <Bar
                    dataKey="value"
                    name="Collections"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={26}
                  >
                    {data.map((item) => (
                      <Cell
                        key={item.domain}
                        fill={item.color}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3 border-t pt-4">
              {data.map((item, index) => {
                const share =
                  total > 0
                    ? (item.value / total) * 100
                    : 0;

                return (
                  <div
                    key={item.domain}
                    className="flex items-center gap-3"
                  >
                    <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">
                      {index + 1}.
                    </span>

                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-medium">
                          {item.name}
                        </span>

                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {share.toFixed(1)}%
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(0, share))}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>

                    <span className="w-24 shrink-0 text-right text-xs font-semibold tabular-nums">
                      {formatCompactCurrency(
                        item.value,
                        currency,
                        locale,
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t pt-3 text-xs">
              <span className="text-muted-foreground">
                Total domain collections
              </span>

              <span className="font-semibold tabular-nums">
                {formatCurrency(total, currency, locale)}
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
