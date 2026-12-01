
"use client";

import {
  Activity,
  ArrowUpRight,
  Building2,
  Lightbulb,
  TrendingUp,
  Wallet,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type {
  AdministrativeUnitItem,
  CollectionTrendItem,
  PaymentMethodItem,
  RevenueDomainItem,
} from "@/lib/reports/revenue-collection/calculations";

type RevenueCollectionInsightsProps = {
  insights: string[];
  topDomain?: RevenueDomainItem;
  topUnit?: AdministrativeUnitItem;
  topMethod?: PaymentMethodItem;
  peak?: CollectionTrendItem;
};

export function RevenueCollectionInsights({
  insights,
  topDomain,
  topUnit,
  topMethod,
  peak,
}: RevenueCollectionInsightsProps) {
  const leaders = [
    topDomain
      ? {
          key: "domain",
          label: "Leading revenue domain",
          value: topDomain.name,
          description: "Highest completed collection value",
          icon: Activity,
        }
      : null,
    topMethod
      ? {
          key: "method",
          label: "Leading payment method",
          value: topMethod.name,
          description: "Highest completed payment value",
          icon: Wallet,
        }
      : null,
    topUnit
      ? {
          key: "unit",
          label: "Leading administrative unit",
          value: topUnit.administrative_unit_name,
          description: "Highest completed unit collections",
          icon: Building2,
        }
      : null,
    peak
      ? {
          key: "peak",
          label: "Peak collection period",
          value: peak.label,
          description: "Highest collection amount in the trend",
          icon: TrendingUp,
        }
      : null,
  ].filter(Boolean) as {
    key: string;
    label: string;
    value: string;
    description: string;
    icon: typeof Activity;
  }[];

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">
              Collection insights
            </CardTitle>

            <p className="text-xs text-muted-foreground">
              Key observations from the current report
            </p>
          </div>

          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Lightbulb className="size-4" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {leaders.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {leaders.map((leader) => {
              const Icon = leader.icon;

              return (
                <div
                  key={leader.key}
                  className="flex min-w-0 items-start gap-3 rounded-xl border p-3"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {leader.label}
                    </p>

                    <p className="mt-1 truncate text-sm font-semibold">
                      {leader.value}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {leader.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-lg bg-muted/50 px-4 py-5 text-center text-sm text-muted-foreground">
            No leading performers can be identified from the current report.
          </p>
        )}

        {insights.length > 0 && (
          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center gap-2">
              <ArrowUpRight className="size-4 text-muted-foreground" />

              <h3 className="text-sm font-medium">
                Report observations
              </h3>
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {insights.map((insight, index) => (
                <li
                  key={`${index}-${insight}`}
                  className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-sm leading-6"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
