
"use client";

import type { ReactNode } from "react";

import {
  RevenueCollectionSummary,
} from "@/components/reports/revenue-collection/RevenueCollectionSummary";

import {
  RevenueRecognitionPanel,
} from "@/components/reports/revenue-collection/RevenueRecognitionPanel";

import {
  CollectionChannels,
} from "@/components/reports/revenue-collection/CollectionChannels";

import {
  RevenueCollectionInsights,
} from "@/components/reports/revenue-collection/RevenueCollectionInsights";

import {
  CollectionTrendChart,
} from "@/components/reports/revenue-collection/CollectionTrendChart";

import {
  PaymentMethodChart,
} from "@/components/reports/revenue-collection/PaymentMethodChart";

import {
  RevenueDomainChart,
} from "@/components/reports/revenue-collection/RevenueDomainChart";

import {
  AdministrativeUnitTable,
} from "@/components/reports/revenue-collection/AdministrativeUnitTable";

import {
  PaymentSourceTable,
} from "@/components/reports/revenue-collection/PaymentSourceTable";

import {
  PaymentStatusTable,
} from "@/components/reports/revenue-collection/PaymentStatusTable";

import type {
  RevenueCollectionCalculations,
} from "@/lib/reports/revenue-collection/calculations";

type RevenueCollectionDashboardProps = {
  calculated: RevenueCollectionCalculations;
  locale: string;
  currency?: string;
  totalTransactions: number;
  pendingAmount: number;
  pendingCount: number;
  nonCash: number;
  reconciledCash: number;
  unreconciledCash: number;
  discrepancyCash: number;
  paymentSources: {
    source: string;
    value: number;
    count: number;
  }[];
  paymentStatuses: {
    status: string;
    value: number;
    count: number;
  }[];
  header?: ReactNode;
  filters?: ReactNode;
};

export function RevenueCollectionDashboard({
  calculated,
  locale,
  currency = "ETB",
  totalTransactions,
  pendingAmount,
  pendingCount,
  nonCash,
  reconciledCash,
  unreconciledCash,
  discrepancyCash,
  paymentSources,
  paymentStatuses,
  header,
  filters,
}: RevenueCollectionDashboardProps) {
  return (
    <div className="space-y-6">
      {header}

      {filters}

      <RevenueCollectionSummary
        recognized={calculated.recognized}
        recognizedCount={calculated.recognizedCount}
        completedValue={calculated.completedValue}
        heldValue={calculated.heldValue}
        totalTransactions={totalTransactions}
        pendingAmount={pendingAmount}
        pendingCount={pendingCount}
        pipeline={calculated.pipeline}
        locale={locale}
        currency={currency}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <RevenueRecognitionPanel
          recognized={calculated.recognized}
          nonCash={nonCash}
          reconciledCash={reconciledCash}
          unreconciledCash={unreconciledCash}
          discrepancyCash={discrepancyCash}
          locale={locale}
          currency={currency}
        />

        <CollectionChannels
          methodData={calculated.methodData}
          methodTotal={calculated.methodTotal}
          digitalShare={calculated.digitalShare}
          locale={locale}
          currency={currency}
        />
      </div>

      <RevenueCollectionInsights
        insights={calculated.insights}
        topDomain={calculated.topDomain}
        topUnit={calculated.topUnit}
        topMethod={calculated.topMethod}
        peak={calculated.peak}
      />

      <CollectionTrendChart
        data={calculated.trend}
        locale={locale}
        currency={currency}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <PaymentMethodChart
          data={calculated.methodData}
          total={calculated.methodTotal}
          locale={locale}
          currency={currency}
        />

        <RevenueDomainChart
          data={calculated.domainData}
          locale={locale}
          currency={currency}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <AdministrativeUnitTable
          data={calculated.rankedUnits}
          locale={locale}
          currency={currency}
        />

        <PaymentSourceTable
          data={paymentSources}
          locale={locale}
          currency={currency}
        />
      </div>

      <PaymentStatusTable
        data={paymentStatuses}
        locale={locale}
        currency={currency}
      />
    </div>
  );
}
