
"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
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
  PaymentMethodItem,
} from "@/lib/reports/revenue-collection/calculations";

type PaymentMethodChartProps = {
  data: PaymentMethodItem[];
  total: number;
  locale?: string;
  currency?: string;
};

type TooltipPayloadItem = {
  payload?: PaymentMethodItem;
};

function PaymentMethodTooltip({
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

export function PaymentMethodChart({
  data,
  total,
  locale = "en-ET",
  currency = "ETB",
}: PaymentMethodChartProps) {
  return (
    <Card className="h-full shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Payment method distribution
        </CardTitle>

        <p className="text-xs text-muted-foreground">
          Share of completed collection value by payment method
        </p>
      </CardHeader>

      <CardContent>
        {data.length === 0 || total <= 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              No payment-method data is available.
            </p>
          </div>
        ) : (
          <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="relative mx-auto h-56 w-full max-w-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    content={
                      <PaymentMethodTooltip
                        locale={locale}
                        currency={currency}
                      />
                    }
                  />

                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="62%"
                    outerRadius="88%"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {data.map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-muted-foreground">
                  Total collected
                </span>

                <span className="mt-1 max-w-[80%] truncate text-xl font-semibold tabular-nums">
                  {formatCompactCurrency(
                    total,
                    currency,
                    locale,
                  )}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {data.map((item) => {
                const share =
                  total > 0
                    ? (item.value / total) * 100
                    : 0;

                return (
                  <div
                    key={item.name}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: item.color,
                          }}
                        />

                        <span className="truncate text-sm font-medium">
                          {item.name}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs font-medium tabular-nums">
                        {share.toFixed(1)}%
                      </span>
                    </div>

                    <p className="text-sm font-semibold tabular-nums">
                      {formatCurrency(
                        item.value,
                        currency,
                        locale,
                      )}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatNumber(item.count, locale)} payments
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
