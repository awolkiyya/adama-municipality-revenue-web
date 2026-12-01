
/* -------------------------------------------------------------------------- */
/* Revenue collection calculations                                            */
/* -------------------------------------------------------------------------- */

export type ReportNumber = number | string | null | undefined;

type SummaryInput = {
  total_collected?: ReportNumber;
  collected_count?: ReportNumber;
  completed_count?: ReportNumber;
  non_cash_collected?: ReportNumber;
  non_cash_collected_count?: ReportNumber;
  reconciled_cash?: ReportNumber;
  reconciled_cash_count?: ReportNumber;
  unreconciled_cash?: ReportNumber;
  unreconciled_cash_count?: ReportNumber;
  discrepancy_cash?: ReportNumber;
  discrepancy_cash_count?: ReportNumber;
  total_transactions?: ReportNumber;
  pending_amount?: ReportNumber;
  pending_count?: ReportNumber;
  processing_amount?: ReportNumber;
  processing_count?: ReportNumber;
  reversed_amount?: ReportNumber;
  reversed_count?: ReportNumber;
};

type DailyInput = {
  period?: string;
  completed_amount?: ReportNumber;
  completed_count?: ReportNumber;
};

type MethodInput = {
  label?: string;
  completed_amount?: ReportNumber;
  completed_count?: ReportNumber;
};

type SourceInput = {
  label?: string;
  completed_amount?: ReportNumber;
  completed_count?: ReportNumber;
};

type DomainInput = {
  revenue_domain?: string;
  completed_amount?: ReportNumber;
  completed_count?: ReportNumber;
};

/**
 * The API permits administrative_unit_id to be null.
 * Keep that nullable type here to preserve compatibility with
 * RevenueCollectionReport.
 */
type UnitInput = {
  administrative_unit_id?: string | null;
  administrative_unit_name?: string | null;
  completed_amount?: ReportNumber;
  completed_count?: ReportNumber;
};

export type RevenueCollectionCalculationInput = {
  summary?: SummaryInput | null;
  daily_collections?: readonly DailyInput[] | null;
  payment_methods?: readonly MethodInput[] | null;
  payment_sources?: readonly SourceInput[] | null;
  revenue_domains?: readonly DomainInput[] | null;
  administrative_units?: readonly UnitInput[] | null;
};

const COLORS = {
  recognized: "var(--chart-2)",
  cash: "var(--chart-1)",
  held: "var(--chart-4)",
  discrepancy: "var(--destructive)",
  processing: "var(--chart-3)",
  reversed: "var(--chart-5)",
  neutral: "var(--muted-foreground)",
} as const;

const METHODS = [
  { value: "CASH", label: "Cash", color: COLORS.cash },
  {
    value: "BANK_TRANSFER",
    label: "Bank transfer",
    color: COLORS.recognized,
  },
  { value: "ONLINE", label: "Online", color: COLORS.processing },
] as const;

const DOMAIN_COLORS: Record<string, string> = {
  TAX: "var(--chart-2)",
  RENT: "var(--chart-1)",
  INVESTMENT: "var(--chart-5)",
  SERVICE: "var(--chart-4)",
  SALE: "var(--chart-3)",
  CAPITAL: "var(--muted-foreground)",
};

/* -------------------------------------------------------------------------- */
/* Basic utilities                                                            */
/* -------------------------------------------------------------------------- */

export function toNumber(value: ReportNumber): number {
  const parsed = Number(value ?? 0);

  return Number.isFinite(parsed) ? parsed : 0;
}

export function getShare(part: number, total: number): number {
  return total > 0 ? (part / total) * 100 : 0;
}

export function getReportLabel(value: string): string {
  const text = value.toLowerCase().replace(/_/g, " ");

  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatReportPeriod(
  period: string,
  locale: string,
): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    return new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
    }).format(new Date(`${period}T00:00:00`));
  }

  if (/^\d{4}-\d{2}$/.test(period)) {
    const [year, month] = period.split("-").map(Number);

    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
    }).format(new Date(year, month - 1, 1));
  }

  return period;
}

/* -------------------------------------------------------------------------- */
/* Result types                                                               */
/* -------------------------------------------------------------------------- */

export type CollectionPipelineItem = {
  key: string;
  label: string;
  amount: number;
  count: number;
  color: string;
};

export type CollectionTrendItem = {
  period: string;
  label: string;
  collected: number;
  cumulative: number;
  count: number;
};

export type PaymentMethodItem = {
  name: string;
  value: number;
  count: number;
  color: string;
};

export type RevenueDomainItem = {
  domain: string;
  name: string;
  value: number;
  count: number;
  color: string;
};

export type AdministrativeUnitItem = {
  administrative_unit_id?: string | null;
  administrative_unit_name: string;
  completed_amount: number;
  completed_count: number;
};

export type AttentionItem = {
  key: string;
  title: string;
  amount: number;
  count: number;
  color: string;
  status: string;
  method?: string;
};

export type RevenueCollectionCalculations = {
  recognized: number;
  recognizedCount: number;

  nonCash: number;
  reconciledCash: number;
  unreconciledCash: number;
  discrepancyCash: number;

  completedValue: number;
  heldValue: number;
  totalTransactions: number;

  pipeline: CollectionPipelineItem[];

  trend: CollectionTrendItem[];

  methodData: PaymentMethodItem[];
  methodTotal: number;
  onlineAmount: number;
  cashAmount: number;
  bankAmount: number;
  digitalShare: number;

  domainData: RevenueDomainItem[];

  rankedUnits: AdministrativeUnitItem[];
  unitsTotal: number;
  maxUnit: number;

  pendingAmount: number;
  pendingCount: number;

  attention: AttentionItem[];

  topDomain: RevenueDomainItem | undefined;
  topUnit: AdministrativeUnitItem | undefined;
  topMethod: PaymentMethodItem | undefined;
  peak: CollectionTrendItem | undefined;

  insights: string[];
};

/* -------------------------------------------------------------------------- */
/* Main calculation                                                           */
/* -------------------------------------------------------------------------- */

export function calculateRevenueCollection(
  report: RevenueCollectionCalculationInput | null | undefined,
  locale: string,
): RevenueCollectionCalculations {
  const summary = report?.summary;

  const daily = report?.daily_collections ?? [];
  const methods = report?.payment_methods ?? [];
  const domains = report?.revenue_domains ?? [];
  const units = report?.administrative_units ?? [];

  /* -------------------------- Revenue recognition ------------------------- */

  const recognized = toNumber(summary?.total_collected);

  const recognizedCount = toNumber(
    summary?.collected_count ?? summary?.completed_count,
  );

  const nonCash = toNumber(summary?.non_cash_collected);
  const reconciledCash = toNumber(summary?.reconciled_cash);
  const unreconciledCash = toNumber(summary?.unreconciled_cash);
  const discrepancyCash = toNumber(summary?.discrepancy_cash);

  const completedValue =
    nonCash +
    reconciledCash +
    unreconciledCash +
    discrepancyCash;

  const heldValue = unreconciledCash + discrepancyCash;

  const totalTransactions = toNumber(summary?.total_transactions);

  /* --------------------------- Payment pipeline --------------------------- */

  const pipeline: CollectionPipelineItem[] = [
    {
      key: "pending",
      label: "Pending",
      amount: toNumber(summary?.pending_amount),
      count: toNumber(summary?.pending_count),
      color: COLORS.held,
    },
    {
      key: "processing",
      label: "Processing",
      amount: toNumber(summary?.processing_amount),
      count: toNumber(summary?.processing_count),
      color: COLORS.processing,
    },
    {
      key: "reversed",
      label: "Reversed",
      amount: toNumber(summary?.reversed_amount),
      count: toNumber(summary?.reversed_count),
      color: COLORS.reversed,
    },
  ];

  /* -------------------------------- Trend --------------------------------- */

  const trend: CollectionTrendItem[] = daily.reduce(
    (result: CollectionTrendItem[], item) => {
      const period = item.period ?? "";
      const collected = toNumber(item.completed_amount);

      result.push({
        period,
        label: formatReportPeriod(period, locale),
        collected,
        cumulative:
          (result.at(-1)?.cumulative ?? 0) + collected,
        count: toNumber(item.completed_count),
      });

      return result;
    },
    [],
  );

  /* ---------------------------- Payment methods --------------------------- */

  const methodData: PaymentMethodItem[] = methods
    .map((item) => {
      const method = METHODS.find(
        (option) => option.value === item.label,
      );

      return {
        name: method?.label ?? getReportLabel(item.label ?? ""),
        value: toNumber(item.completed_amount),
        count: toNumber(item.completed_count),
        color: method?.color ?? COLORS.neutral,
      };
    })
    .filter((item) => item.value > 0);

  const methodTotal = methodData.reduce(
    (total, item) => total + item.value,
    0,
  );

  const onlineAmount =
    methodData.find((item) => item.name === "Online")?.value ?? 0;

  const cashAmount =
    methodData.find((item) => item.name === "Cash")?.value ?? 0;

  const bankAmount =
    methodData.find((item) => item.name === "Bank transfer")?.value ?? 0;

  const digitalShare = getShare(onlineAmount, methodTotal);

  /* ---------------------------- Revenue domains -------------------------- */

  const domainData: RevenueDomainItem[] = domains
    .map((item) => {
      const domain = item.revenue_domain ?? "";

      return {
        domain,
        name: getReportLabel(domain),
        value: toNumber(item.completed_amount),
        count: toNumber(item.completed_count),
        color: DOMAIN_COLORS[domain] ?? COLORS.neutral,
      };
    })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  /* ------------------------- Administrative units ------------------------ */

  const rankedUnits: AdministrativeUnitItem[] = units
    .map((item) => ({
      administrative_unit_id:
        item.administrative_unit_id ?? undefined,
      administrative_unit_name:
        item.administrative_unit_name || "Unknown unit",
      completed_amount: toNumber(item.completed_amount),
      completed_count: toNumber(item.completed_count),
    }))
    .sort(
      (a, b) => b.completed_amount - a.completed_amount,
    );

  const unitsTotal = rankedUnits.reduce(
    (total, item) => total + item.completed_amount,
    0,
  );

  const maxUnit = Math.max(
    1,
    ...rankedUnits.map((item) => item.completed_amount),
  );

  /* ------------------------------ Attention ------------------------------ */

  const pendingAmount = toNumber(summary?.pending_amount);
  const pendingCount = toNumber(summary?.pending_count);

  const attention: AttentionItem[] = [
    {
      key: "unreconciled",
      title: "Cash awaiting reconciliation",
      amount: unreconciledCash,
      count: toNumber(summary?.unreconciled_cash_count),
      color: COLORS.held,
      status: "COMPLETED",
      method: "CASH",
    },
    {
      key: "discrepancy",
      title: "Cash with discrepancies",
      amount: discrepancyCash,
      count: toNumber(summary?.discrepancy_cash_count),
      color: COLORS.discrepancy,
      status: "COMPLETED",
      method: "CASH",
    },
    {
      key: "pending",
      title: "Pending payments",
      amount: pendingAmount,
      count: pendingCount,
      color: COLORS.held,
      status: "PENDING",
    },
  ].filter((item) => item.count > 0 || item.amount > 0);

  /* -------------------------------- Insights ------------------------------ */

  const topDomain = domainData[0];
  const topUnit = rankedUnits[0];

  const topMethod = [...methodData].sort(
    (a, b) => b.value - a.value,
  )[0];

  const peak = [...trend].sort(
    (a, b) => b.collected - a.collected,
  )[0];

  const insights = [
    topDomain &&
      `${topDomain.name} leads with ${getShare(
        topDomain.value,
        domainData.reduce(
          (total, item) => total + item.value,
          0,
        ),
      ).toFixed(1).replace(/\.0$/, "")}% of domain collections.`,

    topMethod &&
      `${topMethod.name} is the leading payment method at ${getShare(
        topMethod.value,
        methodTotal,
      ).toFixed(1).replace(/\.0$/, "")}% of completed payment value.`,

    topUnit &&
      topUnit.completed_amount > 0 &&
      `${topUnit.administrative_unit_name} is the leading administrative unit with ${getShare(
        topUnit.completed_amount,
        unitsTotal,
      ).toFixed(1).replace(/\.0$/, "")}% of unit collections.`,

    peak &&
      peak.collected > 0 &&
      `The strongest collection period was ${peak.label}, with ${formatCompactAmount(
        peak.collected,
      )} ETB.`,
  ].filter((item): item is string => Boolean(item));

  return {
    recognized,
    recognizedCount,

    nonCash,
    reconciledCash,
    unreconciledCash,
    discrepancyCash,

    completedValue,
    heldValue,
    totalTransactions,

    pipeline,

    trend,

    methodData,
    methodTotal,
    onlineAmount,
    cashAmount,
    bankAmount,
    digitalShare,

    domainData,

    rankedUnits,
    unitsTotal,
    maxUnit,

    pendingAmount,
    pendingCount,

    attention,

    topDomain,
    topUnit,
    topMethod,
    peak,

    insights,
  };
}

/* -------------------------------------------------------------------------- */
/* Compact amount formatting                                                  */
/* -------------------------------------------------------------------------- */

export function formatCompactAmount(value: ReportNumber): string {
  const amount = toNumber(value);

  if (Math.abs(amount) >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1)}B`;
  }

  if (Math.abs(amount) >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M`;
  }

  if (Math.abs(amount) >= 1_000) {
    return `${(amount / 1_000).toFixed(1)}K`;
  }

  return amount.toLocaleString();
}
