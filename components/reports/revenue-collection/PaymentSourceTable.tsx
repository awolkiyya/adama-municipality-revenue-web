
"use client";

import {
  ArrowDownToLine,
  Globe,
  Monitor,
  Smartphone,
  Users,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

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

type PaymentSourceItem = {
  source: string;
  value: number;
  count: number;
};

type PaymentSourceTableProps = {
  data: PaymentSourceItem[];
  locale?: string;
  currency?: string;
};

type SourceConfig = {
  label: string;
  icon: LucideIcon;
  color: string;
};

const SOURCE_CONFIG: Record<string, SourceConfig> = {
  ONLINE: {
    label: "Online",
    icon: Globe,
    color: "var(--chart-1)",
  },
  AGENT_ASSISTED: {
    label: "Agent assisted",
    icon: Users,
    color: "var(--chart-2)",
  },
  OFFICE_RECORDED: {
    label: "Office recorded",
    icon: Monitor,
    color: "var(--chart-3)",
  },
  FIELD_COLLECTION: {
    label: "Field collection",
    icon: Smartphone,
    color: "var(--chart-4)",
  },
  SYSTEM: {
    label: "System",
    icon: ArrowDownToLine,
    color: "var(--chart-5)",
  },
};

function getSourceConfig(source: string): SourceConfig {
  return (
    SOURCE_CONFIG[source] ?? {
      label: source.replaceAll("_", " "),
      icon: ArrowDownToLine,
      color: "var(--muted-foreground)",
    }
  );
}

export function PaymentSourceTable({
  data,
  locale = "en-ET",
  currency = "ETB",
}: PaymentSourceTableProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  const totalCount = data.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const sortedData = [...data].sort(
    (a, b) => b.value - a.value,
  );

  return (
    <Card className="h-full shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Payment sources
        </CardTitle>

        <p className="text-xs text-muted-foreground">
          Where collected payments originate
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {sortedData.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              No payment-source data is available.
            </p>
          </div>
        ) : (
          <>
            {sortedData.map((item) => {
              const config = getSourceConfig(item.source);
              const Icon = config.icon;

              const share =
                total > 0
                  ? (item.value / total) * 100
                  : 0;

              return (
                <div
                  key={item.source}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${config.color} 12%, transparent)`,
                      }}
                    >
                      <Icon
                        className="size-4"
                        style={{ color: config.color }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {config.label}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatNumber(item.count, locale)} transactions
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCompactCurrency(
                          item.value,
                          currency,
                          locale,
                        )}
                      </p>

                      <p className="text-xs text-muted-foreground tabular-nums">
                        {share.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, share))}%`,
                        backgroundColor: config.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <p className="text-xs text-muted-foreground">
                  Total transactions
                </p>

                <p className="text-sm font-semibold tabular-nums">
                  {formatNumber(totalCount, locale)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">
                  Total collected
                </p>

                <p className="text-sm font-semibold tabular-nums">
                  {formatCurrency(total, currency, locale)}
                </p>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
