
"use client";

import {
  Building2,
  MapPin,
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
  AdministrativeUnitItem,
} from "@/lib/reports/revenue-collection/calculations";

type AdministrativeUnitTableProps = {
  data: AdministrativeUnitItem[];
  locale?: string;
  currency?: string;
  maxRows?: number;
};

export function AdministrativeUnitTable({
  data,
  locale = "en-ET",
  currency = "ETB",
  maxRows = 8,
}: AdministrativeUnitTableProps) {
  const visibleUnits = data.slice(0, maxRows);

  const total = data.reduce(
    (sum, item) => sum + item.completed_amount,
    0,
  );

  return (
    <Card className="h-full shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              Administrative unit performance
            </CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">
              Collection ranking across administrative units
            </p>
          </div>

          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Building2 className="size-4 text-muted-foreground" />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {visibleUnits.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg bg-muted/30">
            <p className="text-sm text-muted-foreground">
              No administrative-unit data is available.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleUnits.map((unit, index) => {
              const share =
                total > 0
                  ? (unit.completed_amount / total) * 100
                  : 0;

              return (
                <div
                  key={
                    unit.administrative_unit_id ??
                    unit.administrative_unit_name
                  }
                  className="space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold tabular-nums">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="size-3 shrink-0 text-muted-foreground" />

                        <p className="truncate text-sm font-medium">
                          {unit.administrative_unit_name}
                        </p>
                      </div>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatNumber(
                          unit.completed_count,
                          locale,
                        )}{" "}
                        transactions
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCompactCurrency(
                          unit.completed_amount,
                          currency,
                          locale,
                        )}
                      </p>

                      <p className="text-xs text-muted-foreground tabular-nums">
                        {share.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="ml-11 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, share),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data.length > 0 && (
          <div className="mt-5 flex items-center justify-between border-t pt-3 text-xs">
            <span className="text-muted-foreground">
              {data.length > maxRows
                ? `Showing ${visibleUnits.length} of ${data.length} units`
                : `${data.length} administrative units`}
            </span>

            <span className="font-semibold tabular-nums">
              {formatCurrency(total, currency, locale)}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
