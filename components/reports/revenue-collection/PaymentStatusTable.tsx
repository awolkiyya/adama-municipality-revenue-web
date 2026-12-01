
"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RotateCcw,
  XCircle,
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

type PaymentStatusItem = {
  status: string;
  value: number;
  count: number;
};

type PaymentStatusTableProps = {
  data: PaymentStatusItem[];
  locale?: string;
  currency?: string;
};

type StatusConfig = {
  label: string;
  icon: LucideIcon;
  color: string;
  description: string;
};

const STATUS_CONFIG: Record<string, StatusConfig> = {
  COMPLETED: {
    label: "Completed",
    icon: CheckCircle2,
    color: "var(--chart-2)",
    description: "Successfully completed payments",
  },
  PENDING: {
    label: "Pending",
    icon: Clock3,
    color: "var(--chart-3)",
    description: "Awaiting payment or verification",
  },
  PROCESSING: {
    label: "Processing",
    icon: LoaderCircle,
    color: "var(--chart-1)",
    description: "Payments currently being processed",
  },
  REVERSED: {
    label: "Reversed",
    icon: RotateCcw,
    color: "var(--chart-4)",
    description: "Payments that have been reversed",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    color: "var(--muted-foreground)",
    description: "Cancelled payment transactions",
  },
  EXPIRED: {
    label: "Expired",
    icon: AlertCircle,
    color: "var(--destructive)",
    description: "Payments that expired before completion",
  },
};

function getStatusConfig(status: string): StatusConfig {
  return (
    STATUS_CONFIG[status] ?? {
      label: status.replaceAll("_", " "),
      icon: AlertCircle,
      color: "var(--muted-foreground)",
      description: "Payment transactions",
    }
  );
}

export function PaymentStatusTable({
  data,
  locale = "en-ET",
  currency = "ETB",
}: PaymentStatusTableProps) {
  const totalCount = data.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const sortedData = [...data].sort((a, b) => {
    const order = [
      "COMPLETED",
      "PENDING",
      "PROCESSING",
      "REVERSED",
      "CANCELLED",
      "EXPIRED",
    ];

    return (
      order.indexOf(a.status) -
      order.indexOf(b.status)
    );
  });

  return (
    <Card className="h-full shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          Payment status overview
        </CardTitle>

        <p className="text-xs text-muted-foreground">
          Transaction outcomes and outstanding payment activity
        </p>
      </CardHeader>

      <CardContent>
        {sortedData.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              No payment-status data is available.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {sortedData.map((item) => {
              const config = getStatusConfig(item.status);
              const Icon = config.icon;

              const share =
                totalCount > 0
                  ? (item.count / totalCount) * 100
                  : 0;

              return (
                <div
                  key={item.status}
                  className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/40"
                >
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
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium">
                        {config.label}
                      </p>

                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatCompactCurrency(
                          item.value,
                          currency,
                          locale,
                        )}
                      </p>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="truncate text-xs text-muted-foreground">
                        {formatNumber(item.count, locale)} transactions
                      </p>

                      <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {share.toFixed(1)}%
                      </p>
                    </div>

                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.max(0, share))}%`,
                          backgroundColor: config.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {sortedData.length > 0 && (
          <div className="mt-3 flex items-center justify-between border-t pt-3">
            <span className="text-xs text-muted-foreground">
              Total transactions
            </span>

            <span className="text-sm font-semibold tabular-nums">
              {formatNumber(totalCount, locale)}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
