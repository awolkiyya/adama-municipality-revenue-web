"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Check,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { EthiopianDatePicker } from "@/components/input/EthiopianDatePicker";
import { RevenueServiceSelector } from "@/components/input/RevenueServiceSelector";

import {
  RevenueCollectionDashboard,
} from "@/components/reports/revenue-collection/RevenueCollectionDashboard";

import {
  RevenueCollectionHeader,
} from "@/components/reports/revenue-collection/RevenueCollectionHeader";

import {
  RevenueCollectionFilters,
} from "@/components/reports/revenue-collection/RevenueCollectionFilters";

import {
  useRevenueCollectionReport,
} from "@/hooks/report/use-revenue-collection-report";

import type {
  RevenueCollectionDatePreset,
} from "@/hooks/report/use-revenue-collection-filters";

import {
  useRevenueCategories,
} from "@/hooks/revenue/revenueCategory.hook";

import {
  useRevenueServices,
} from "@/hooks/revenue/revenueService.hook";

import {
  calculateRevenueCollection,
} from "@/lib/reports/revenue-collection/calculations";

import {
  toRevenueCollectionReportFilters,
} from "@/lib/reports/revenue-collection/filters";

import {
  exportRevenueCollectionReport,
} from "@/lib/reports/revenue-collection/export";

import {
  gregorianToEth,
} from "@/utils/ethiopianCalendar";

import {
  formatEthiopianDate,
} from "@/lib/utils";

import type {
  RevenueCollectionReportFilters,
} from "@/types/report/revenue-report";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type ReportFilters = {
  startDate: string;
  endDate: string;
  method: string;
  provider: string;
  source: string;
  status: string;
  domain: string;
  revenueCategoryId: string;
  serviceId: string;
  administrativeUnitId: string;
};

type Option = {
  id: string;
  name: string;
};

type Choice = {
  value: string;
  label: string;
};

type Preset = {
  key: RevenueCollectionDatePreset;
  label: string;
  range: () => [string, string];
};

/* -------------------------------------------------------------------------- */
/* Filter options                                                             */
/* -------------------------------------------------------------------------- */

const METHODS: Choice[] = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "ONLINE", label: "Online" },
];

const PROVIDERS: Choice[] = [
  { value: "CASH", label: "Cash" },
  { value: "BANK", label: "Bank" },
  { value: "CHAPA", label: "Chapa" },
  { value: "TELEBIRR", label: "Telebirr" },
];

const SOURCES: Choice[] = [
  { value: "ONLINE", label: "Online" },
  { value: "AGENT_ASSISTED", label: "Agent assisted" },
  { value: "OFFICE_RECORDED", label: "Office recorded" },
  { value: "FIELD_COLLECTION", label: "Field collection" },
  { value: "SYSTEM", label: "System" },
];

const STATUSES: Choice[] = [
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "REVERSED", label: "Reversed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
];

const DOMAINS: Choice[] = [
  { value: "TAX", label: "Tax" },
  { value: "RENT", label: "Rent" },
  { value: "INVESTMENT", label: "Investment" },
  { value: "SERVICE", label: "Service" },
  { value: "SALE", label: "Sale" },
  { value: "CAPITAL", label: "Capital" },
];

/* -------------------------------------------------------------------------- */
/* Date helpers                                                               */
/* -------------------------------------------------------------------------- */

const toIso = (date: Date): string =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const isoToDate = (iso: string): Date | undefined => {
  if (!iso) return undefined;

  const date = new Date(`${iso}T00:00:00`);

  return Number.isNaN(date.getTime()) ? undefined : date;
};

const startOfDay = (date: Date): Date =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

const subtractDays = (date: Date, days: number): Date => {
  const result = startOfDay(date);
  result.setDate(result.getDate() - days);

  return result;
};

const getDefaultFilters = (): ReportFilters => {
  const now = new Date();

  return {
    startDate: `${now.getFullYear()}-01-01`,
    endDate: toIso(now),
    method: "all",
    provider: "all",
    source: "all",
    status: "all",
    domain: "all",
    revenueCategoryId: "all",
    serviceId: "all",
    administrativeUnitId: "all",
  };
};

/* -------------------------------------------------------------------------- */
/* Date presets                                                               */
/* -------------------------------------------------------------------------- */

const PRESETS: Preset[] = [
  {
    key: "today",
    label: "Today",
    range: () => {
      const today = toIso(new Date());

      return [today, today];
    },
  },
  {
    key: "7d",
    label: "Last 7 days",
    range: () => {
      const now = new Date();

      return [
        toIso(subtractDays(now, 6)),
        toIso(now),
      ];
    },
  },
  {
    key: "month",
    label: "This month",
    range: () => {
      const now = startOfDay(new Date());
      const ethiopianDate = gregorianToEth(now);

      // Calculate the beginning of the current Ethiopian month.
      // The API continues to receive Gregorian ISO dates.
      const monthStart = new Date(now);
      monthStart.setDate(now.getDate() - (ethiopianDate.day - 1));

      return [toIso(monthStart), toIso(now)];
    },
  },
  {
    key: "30d",
    label: "Last 30 days",
    range: () => {
      const now = new Date();

      return [
        toIso(subtractDays(now, 29)),
        toIso(now),
      ];
    },
  },
  {
    key: "quarter",
    label: "This quarter",
    range: () => {
      const now = new Date();
      const quarterStart = Math.floor(now.getMonth() / 3) * 3;

      return [
        toIso(new Date(now.getFullYear(), quarterStart, 1)),
        toIso(now),
      ];
    },
  },
  {
    key: "ytd",
    label: "Year to date",
    range: () => {
      const now = new Date();

      return [
        toIso(new Date(now.getFullYear(), 0, 1)),
        toIso(now),
      ];
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Small filter controls                                                      */
/* -------------------------------------------------------------------------- */

function PillGroup({
  name,
  value,
  onChange,
  options,
  allLabel = "All",
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: Choice[];
  allLabel?: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{name}</p>

      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label={name}
      >
        {[{ value: "all", label: allLabel }, ...options].map(
          (option) => {
            const selected = value === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {selected && <Check className="size-3" />}
                {option.label}
              </button>
            );
          },
        )}
      </div>
    </div>
  );
}

function SelectField({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: Choice[];
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <label className="text-sm font-medium" htmlFor={id}>
        {name}
      </label>

      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        <option value="all">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading state                                                              */
/* -------------------------------------------------------------------------- */

function RevenueCollectionSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading revenue collection report"
    >
      <div className="h-36 animate-pulse rounded-xl border bg-muted/40" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border bg-muted/40"
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-80 animate-pulse rounded-xl border bg-muted/40 xl:col-span-2" />
        <div className="h-80 animate-pulse rounded-xl border bg-muted/40" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function RevenueCollectionPage() {
  const t = useTranslations("revenueCollectionReport");
  const locale = useLocale();

  /* ------------------------------------------------------------------------ */
  /* Filter state                                                             */
  /* ------------------------------------------------------------------------ */

  const [filters, setFilters] = useState<ReportFilters>(
    getDefaultFilters,
  );

  const [draftFilters, setDraftFilters] = useState<ReportFilters>(
    getDefaultFilters,
  );

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Keep the selected preset explicitly. Date ranges can overlap:
  // on the first day of a month, "Today" and "This month" are identical.
  const [selectedPreset, setSelectedPreset] =
    useState<RevenueCollectionDatePreset | null>("ytd");

  const defaults = useMemo(() => getDefaultFilters(), []);

  const setDraftFilter = <K extends keyof ReportFilters>(
    key: K,
    value: ReportFilters[K],
  ) => {
    setDraftFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const activeFilterCount = (
    Object.keys(filters) as (keyof ReportFilters)[]
  ).filter((key) => filters[key] !== defaults[key]).length;

  const draftFilterCount = (
    Object.keys(draftFilters) as (keyof ReportFilters)[]
  ).filter((key) => draftFilters[key] !== defaults[key]).length;

  const hasDraftChanges =
    JSON.stringify(filters) !== JSON.stringify(draftFilters);

  const appliedRangeInvalid = Boolean(
    filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate,
  );

  const draftRangeInvalid = Boolean(
    draftFilters.startDate &&
      draftFilters.endDate &&
      draftFilters.startDate > draftFilters.endDate,
  );

  const openFilters = () => {
    setDraftFilters({ ...filters });
    setIsFilterOpen(true);
  };

  const closeFilters = () => {
    setDraftFilters({ ...filters });
    setIsFilterOpen(false);
  };

  const applyFilters = () => {
    if (draftRangeInvalid) return;

    const dateRangeChanged =
      draftFilters.startDate !== filters.startDate ||
      draftFilters.endDate !== filters.endDate;

    setFilters({ ...draftFilters });

    if (dateRangeChanged) {
      setSelectedPreset(null);
    }

    setIsFilterOpen(false);
  };

  const resetFilters = () => {
    const next = getDefaultFilters();

    setFilters(next);
    setDraftFilters(next);
    setSelectedPreset("ytd");
    setIsFilterOpen(false);
  };

  const resetDraftFilters = () => {
    setDraftFilters(getDefaultFilters());
  };

  const removeFilter = (key: keyof ReportFilters) => {
    if (key === "startDate" || key === "endDate") {
      const next = getDefaultFilters();

      setFilters((current) => ({
        ...current,
        startDate: next.startDate,
        endDate: next.endDate,
      }));

      setDraftFilters((current) => ({
        ...current,
        startDate: next.startDate,
        endDate: next.endDate,
      }));

      setSelectedPreset("ytd");
      return;
    }

    setFilters((current) => ({
      ...current,
      [key]: "all",
    }));

    setDraftFilters((current) => ({
      ...current,
      [key]: "all",
    }));
  };

  /* ------------------------------------------------------------------------ */
  /* Date presets                                                             */
  /* ------------------------------------------------------------------------ */

  // Do not infer the active preset from dates alone. Different presets
  // can legitimately produce the same range. Preserve the user's selection.
  const activePreset = selectedPreset;

  /**
   * Presets are applied immediately.
   * Both applied and draft filters are synchronized so the
   * filter dialog does not show "Not applied yet".
   */
  const applyPreset = (key: RevenueCollectionDatePreset) => {
    const preset = PRESETS.find((item) => item.key === key);

    if (!preset) return;

    const [startDate, endDate] = preset.range();

    const nextFilters: ReportFilters = {
      ...filters,
      startDate,
      endDate,
    };

    setFilters(nextFilters);
    setDraftFilters(nextFilters);
    setSelectedPreset(key);
    setIsFilterOpen(false);
  };

  /* ------------------------------------------------------------------------ */
  /* Category and service options                                             */
  /* ------------------------------------------------------------------------ */

  const {
    data: categoryResponse,
    isPending: categoriesPending,
  } = useRevenueCategories();

  // Retained for filter-chip labels and CSV export.
  // Service selection itself is handled by RevenueServiceSelector.
  const {
    data: serviceResponse,
  } = useRevenueServices();

  const categories = useMemo<Option[]>(
    () =>
      (categoryResponse?.data ?? [])
        .map((item) => ({
          id: String(item.id),
          name: String(item.name ?? ""),
        }))
        .filter((item) => item.id && item.name)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [categoryResponse],
  );

  const services = useMemo<Option[]>(
    () =>
      (serviceResponse?.data ?? [])
        .map((item) => ({
          id: String(item.id),
          name: String(item.name ?? ""),
        }))
        .filter((item) => item.id && item.name)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [serviceResponse],
  );

  /* ------------------------------------------------------------------------ */
  /* API filters                                                              */
  /* ------------------------------------------------------------------------ */

  const apiFilters = useMemo<RevenueCollectionReportFilters>(
    () => toRevenueCollectionReportFilters(filters),
    [filters],
  );

  /* ------------------------------------------------------------------------ */
  /* Report query                                                             */
  /* ------------------------------------------------------------------------ */

  const {
    data: report,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useRevenueCollectionReport(apiFilters);

  /* ------------------------------------------------------------------------ */
  /* Report calculations                                                      */
  /* ------------------------------------------------------------------------ */

  const calculated = useMemo(
    () =>
      report
        ? calculateRevenueCollection(report, locale)
        : null,
    [report, locale],
  );

  const summary = report?.summary;

  const totalTransactions = Number(
    summary?.total_transactions ?? 0,
  );

  const pendingAmount = Number(
    summary?.pending_amount ?? 0,
  );

  const pendingCount = Number(
    summary?.pending_count ?? 0,
  );

  const nonCash = Number(
    summary?.non_cash_collected ?? 0,
  );

  const reconciledCash = Number(
    summary?.reconciled_cash ?? 0,
  );

  const unreconciledCash = Number(
    summary?.unreconciled_cash ?? 0,
  );

  const discrepancyCash = Number(
    summary?.discrepancy_cash ?? 0,
  );

  /* ------------------------------------------------------------------------ */
  /* Dashboard table data                                                     */
  /* ------------------------------------------------------------------------ */

  const paymentSources = useMemo(
    () =>
      (report?.payment_sources ?? []).map((item) => ({
        source: item.label,
        value: Number(item.completed_amount ?? 0),
        count: Number(item.completed_count ?? 0),
      })),
    [report?.payment_sources],
  );

  const paymentStatuses = useMemo(
    () => [
      {
        status: "COMPLETED",
        value: Number(summary?.total_collected ?? 0),
        count: Number(
          summary?.collected_count ??
            summary?.completed_count ??
            0,
        ),
      },
      {
        status: "PENDING",
        value: Number(summary?.pending_amount ?? 0),
        count: Number(summary?.pending_count ?? 0),
      },
      {
        status: "PROCESSING",
        value: Number(summary?.processing_amount ?? 0),
        count: Number(summary?.processing_count ?? 0),
      },
      {
        status: "REVERSED",
        value: Number(summary?.reversed_amount ?? 0),
        count: Number(summary?.reversed_count ?? 0),
      },
      {
        status: "CANCELLED",
        value: 0,
        count: Number(summary?.cancelled_count ?? 0),
      },
      {
        status: "EXPIRED",
        value: 0,
        count: Number(summary?.expired_count ?? 0),
      },
    ],
    [summary],
  );

  /* ------------------------------------------------------------------------ */
  /* Filter chips                                                             */
  /* ------------------------------------------------------------------------ */

  const filterChips = useMemo(() => {
    const getChoiceLabel = (
      options: Choice[],
      value: string,
    ) =>
      options.find((item) => item.value === value)?.label ??
      value.toLowerCase().replace(/_/g, " ");

    const getOptionName = (
      options: Option[],
      id: string,
    ) =>
      options.find((item) => item.id === id)?.name ??
      "Selected";

    const chips: {
      key: keyof ReportFilters;
      label: string;
    }[] = [];

    if (filters.domain !== "all") {
      chips.push({
        key: "domain",
        label: `Domain: ${getChoiceLabel(DOMAINS, filters.domain)}`,
      });
    }

    if (filters.revenueCategoryId !== "all") {
      chips.push({
        key: "revenueCategoryId",
        label: `Category: ${getOptionName(
          categories,
          filters.revenueCategoryId,
        )}`,
      });
    }

    if (filters.serviceId !== "all") {
      chips.push({
        key: "serviceId",
        label: `Service: ${getOptionName(
          services,
          filters.serviceId,
        )}`,
      });
    }

    if (filters.method !== "all") {
      chips.push({
        key: "method",
        label: `Method: ${getChoiceLabel(METHODS, filters.method)}`,
      });
    }

    if (filters.provider !== "all") {
      chips.push({
        key: "provider",
        label: `Provider: ${getChoiceLabel(
          PROVIDERS,
          filters.provider,
        )}`,
      });
    }

    if (filters.source !== "all") {
      chips.push({
        key: "source",
        label: `Source: ${getChoiceLabel(SOURCES, filters.source)}`,
      });
    }

    if (filters.status !== "all") {
      chips.push({
        key: "status",
        label: `Status: ${getChoiceLabel(STATUSES, filters.status)}`,
      });
    }

    if (filters.administrativeUnitId !== "all") {
      const unit = report?.administrative_units?.find(
        (item) =>
          item.administrative_unit_id ===
          filters.administrativeUnitId,
      );

      chips.push({
        key: "administrativeUnitId",
        label: `Unit: ${
          unit?.administrative_unit_name ?? "Selected"
        }`,
      });
    }

    return chips;
  }, [
    filters,
    categories,
    services,
    report?.administrative_units,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Administrative unit filter options                                       */
  /* ------------------------------------------------------------------------ */

  const administrativeUnitOptions = useMemo(() => {
    const units = report?.administrative_units ?? [];

    const options = units
      .filter(
        (
          unit,
        ): unit is typeof unit & {
          administrative_unit_id: string;
        } => Boolean(unit.administrative_unit_id),
      )
      .map((unit) => ({
        value: unit.administrative_unit_id,
        label: unit.administrative_unit_name,
      }));

    if (
      filters.administrativeUnitId !== "all" &&
      !options.some(
        (option) =>
          option.value === filters.administrativeUnitId,
      )
    ) {
      options.push({
        value: filters.administrativeUnitId,
        label: "Selected administrative unit",
      });
    }

    return options;
  }, [
    report?.administrative_units,
    filters.administrativeUnitId,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Ethiopian date picker values                                             */
  /* ------------------------------------------------------------------------ */

  const ethiopianYear = useMemo(
    () => gregorianToEth(new Date()).year,
    [],
  );

  const draftStartDate = useMemo(
    () => isoToDate(draftFilters.startDate),
    [draftFilters.startDate],
  );

  const draftEndDate = useMemo(
    () => isoToDate(draftFilters.endDate),
    [draftFilters.endDate],
  );

  const formatEthDate = (iso: string) => {
    const date = isoToDate(iso);

    return date
      ? formatEthiopianDate(date.toDateString())
      : "Any date";
  };

  /* ------------------------------------------------------------------------ */
  /* CSV export                                                               */
  /* ------------------------------------------------------------------------ */

  const exportReport = () => {
    if (!report || appliedRangeInvalid) return;

    exportRevenueCollectionReport({
      report,
      filters,
      categories,
      services,
    });
  };

  /* ------------------------------------------------------------------------ */
  /* Header                                                                   */
  /* ------------------------------------------------------------------------ */

  const header: ReactNode = (
    <RevenueCollectionHeader
      title={t("title")}
      description="Adama City Administration · Revenue Authority"
      onExport={exportReport}
      onApplyPreset={applyPreset}
      activePreset={activePreset}
      exportDisabled={!report || appliedRangeInvalid}
      rangeInvalid={appliedRangeInvalid}
    />
  );

  /* ------------------------------------------------------------------------ */
  /* Filters                                                                  */
  /* ------------------------------------------------------------------------ */

  const filterPanel: ReactNode = (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border px-2.5 py-1 text-xs font-medium">
            {draftFilterCount} selected
          </span>

          {hasDraftChanges && (
            <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
              Not applied yet
            </span>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={resetDraftFilters}
        >
          <RotateCcw className="mr-2 size-4" />
          Reset all
        </Button>
      </div>

      <div className="space-y-8">
        <section className="space-y-4">
          <h3 className="text-sm font-semibold">Period</h3>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => {
              const selected = selectedPreset === preset.key;

              return (
                <button
                  key={preset.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => applyPreset(preset.key)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium">
                {t("start_date")}
              </p>

              <EthiopianDatePicker
                value={draftStartDate}
                onChange={(date: Date) =>
                  setDraftFilter("startDate", toIso(date))
                }
                placeholder="Start date"
                minYear={ethiopianYear - 10}
                maxYear={ethiopianYear}
                error={draftRangeInvalid ? " " : undefined}
              />
            </div>

            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium">
                {t("end_date")}
              </p>

              <EthiopianDatePicker
                value={draftEndDate}
                onChange={(date: Date) =>
                  setDraftFilter("endDate", toIso(date))
                }
                placeholder="End date"
                minYear={ethiopianYear - 10}
                maxYear={ethiopianYear}
                error={draftRangeInvalid ? " " : undefined}
              />
            </div>
          </div>

          {draftRangeInvalid && (
            <p className="text-xs text-destructive" role="alert">
              The start date must be on or before the end date.
            </p>
          )}
        </section>

        <section className="space-y-4 border-t pt-6">
          <h3 className="text-sm font-semibold">Revenue</h3>

          <PillGroup
            name="Domain"
            value={draftFilters.domain}
            onChange={(value) =>
              setDraftFilter("domain", value)
            }
            options={DOMAINS}
          />

          <SelectField
            id="revenue-category"
            name="Category"
            value={draftFilters.revenueCategoryId}
            onChange={(value) =>
              setDraftFilter("revenueCategoryId", value)
            }
            placeholder={
              categoriesPending
                ? "Loading categories…"
                : "All categories"
            }
            disabled={categoriesPending}
            options={categories.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />

          <RevenueServiceSelector
            value={
              draftFilters.serviceId === "all"
                ? ""
                : draftFilters.serviceId
            }
            onChange={(value) =>
              setDraftFilter("serviceId", value || "all")
            }
            placeholder="All services"
          />
        </section>

        <section className="space-y-4 border-t pt-6">
          <h3 className="text-sm font-semibold">Payment</h3>

          <PillGroup
            name={t("payment_method")}
            value={draftFilters.method}
            onChange={(value) =>
              setDraftFilter("method", value)
            }
            options={METHODS}
            allLabel={t("all_methods")}
          />

          <PillGroup
            name="Provider"
            value={draftFilters.provider}
            onChange={(value) =>
              setDraftFilter("provider", value)
            }
            options={PROVIDERS}
          />

          <PillGroup
            name="Source"
            value={draftFilters.source}
            onChange={(value) =>
              setDraftFilter("source", value)
            }
            options={SOURCES}
          />

          <PillGroup
            name={t("status")}
            value={draftFilters.status}
            onChange={(value) =>
              setDraftFilter("status", value)
            }
            options={STATUSES}
            allLabel={t("all_statuses")}
          />
        </section>

        <section className="space-y-4 border-t pt-6">
          <h3 className="text-sm font-semibold">
            Administrative scope
          </h3>

          <SelectField
            id="administrative-unit"
            name="Administrative unit"
            value={draftFilters.administrativeUnitId}
            onChange={(value) =>
              setDraftFilter("administrativeUnitId", value)
            }
            placeholder="All administrative units"
            options={administrativeUnitOptions}
          />
        </section>
      </div>
    </>
  );

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="min-h-screen bg-muted/30 text-foreground print:bg-white">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur print:static">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          {header}

          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 text-sm font-medium tabular-nums"
                title={`${filters.startDate} – ${filters.endDate}`}
              >
                <span className="text-muted-foreground">
                  {formatEthDate(filters.startDate)} –{" "}
                  {formatEthDate(filters.endDate)}
                </span>
              </span>

              {isFetching && (
                <span
                  className="text-xs text-muted-foreground"
                  aria-live="polite"
                >
                  Updating report…
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 print:hidden">
              {activeFilterCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="text-muted-foreground"
                >
                  Reset
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openFilters}
              >
                Filters

                {activeFilterCount > 0 && (
                  <span className="ml-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                Refresh
              </Button>
            </div>
          </div>

          {filterChips.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2 pb-3"
              aria-label="Applied filters"
            >
              {filterChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1 rounded-full border bg-muted/50 py-1 pl-3 pr-1.5 text-xs font-medium"
                >
                  {chip.label}

                  <button
                    type="button"
                    aria-label={`Remove filter ${chip.label}`}
                    onClick={() => removeFilter(chip.key)}
                    className="rounded-full px-1 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:hidden"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <RevenueCollectionFilters
        open={isFilterOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            openFilters();
          } else {
            closeFilters();
          }
        }}
        onReset={resetDraftFilters}
        onApply={applyFilters}
        applyDisabled={draftRangeInvalid}
        title="Report filters"
        description="Changes made here are applied when you select Apply filters. Period presets apply immediately."
      >
        {filterPanel}
      </RevenueCollectionFilters>

      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {isError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div>
                <p className="font-semibold text-destructive">
                  The report could not be loaded
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {error instanceof Error
                    ? error.message
                    : "Check your connection and try again."}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {isPending && <RevenueCollectionSkeleton />}

        {report && calculated && (
          <>
            {totalTransactions === 0 && (
              <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
                <p className="text-sm text-muted-foreground">
                  No payments match these filters. Widen the period or reset the filters.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                >
                  Reset filters
                </Button>
              </div>
            )}

            <RevenueCollectionDashboard
              calculated={calculated}
              locale={locale}
              currency="ETB"
              totalTransactions={totalTransactions}
              pendingAmount={pendingAmount}
              pendingCount={pendingCount}
              nonCash={nonCash}
              reconciledCash={reconciledCash}
              unreconciledCash={unreconciledCash}
              discrepancyCash={discrepancyCash}
              paymentSources={paymentSources}
              paymentStatuses={paymentStatuses}
            />
          </>
        )}
      </div>
    </main>
  );
}