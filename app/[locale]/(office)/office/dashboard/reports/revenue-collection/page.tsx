"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Banknote,
  Building2,
  CalendarDays,
  Check,
  ExternalLink,
  FileBarChart,
  FileSpreadsheet,
  Filter,
  Inbox,
  Landmark,
  RefreshCw,
  RotateCcw,
  Smartphone,
  X,
} from "lucide-react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EthiopianDatePicker } from "@/components/input/EthiopianDatePicker";
import { gregorianToEth } from "@/utils/ethiopianCalendar";
import { formatEthiopianDate } from "@/lib/utils";
import { useRevenueCollectionReport } from "@/hooks/report/use-revenue-collection-report";
import { useRevenueCategories } from "@/hooks/revenue/revenueCategory.hook";
import { useRevenueServices } from "@/hooks/revenue/revenueService.hook";
import type {
  RevenueCollectionReportFilters,
  RevenuePaymentMethod,
  RevenuePaymentProvider,
  RevenuePaymentSource,
  RevenuePaymentStatus,
} from "@/types/report/revenue-report";

/* -------------------------------------------------------------------------- */
/* Types and configuration                                                    */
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

type Num = number | string | null | undefined;

const C = {
  recognized: "var(--chart-2)",
  cash: "var(--chart-1)",
  held: "var(--chart-4)",
  discrepancy: "var(--destructive)",
  processing: "var(--chart-3)",
  reversed: "var(--chart-5)",
  neutral: "var(--muted-foreground)",
};

const tint = (color: string, percentage = 12) =>
  `color-mix(in oklab, ${color} ${percentage}%, transparent)`;

const AXIS = {
  fontSize: 12,
  fill: "var(--muted-foreground)",
};

const TOOLTIP = {
  borderRadius: 8,
  border: "1px solid var(--border)",
  fontSize: 12,
  background: "var(--popover, var(--background))",
  color: "var(--popover-foreground, var(--foreground))",
};

const METHODS = [
  { value: "CASH", label: "Cash", color: C.cash },
  { value: "BANK_TRANSFER", label: "Bank transfer", color: C.recognized },
  { value: "ONLINE", label: "Online", color: C.processing },
] as const;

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
  { value: "FAILED", label: "Failed" },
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

const DOMAIN_COLORS: Record<string, string> = {
  TAX: "var(--chart-2)",
  RENT: "var(--chart-1)",
  INVESTMENT: "var(--chart-5)",
  SERVICE: "var(--chart-4)",
  SALE: "var(--chart-3)",
  CAPITAL: "var(--muted-foreground)",
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const toIso = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const isoToDate = (iso: string) => {
  if (!iso) return undefined;

  const date = new Date(`${iso}T00:00:00`);

  return Number.isNaN(date.getTime()) ? undefined : date;
};

const getDefaultFilters = (): ReportFilters => ({
  startDate: `${new Date().getFullYear()}-01-01`,
  endDate: toIso(new Date()),
  method: "all",
  provider: "all",
  source: "all",
  status: "all",
  domain: "all",
  revenueCategoryId: "all",
  serviceId: "all",
  administrativeUnitId: "all",
});

const PRESETS: {
  key: string;
  label: string;
  range: () => [string, string];
}[] = [
  {
    key: "month",
    label: "This month",
    range: () => {
      const now = new Date();

      return [
        toIso(new Date(now.getFullYear(), now.getMonth(), 1)),
        toIso(now),
      ];
    },
  },
  {
    key: "30d",
    label: "30 days",
    range: () => {
      const now = new Date();
      const start = new Date(now);

      start.setDate(start.getDate() - 29);

      return [toIso(start), toIso(now)];
    },
  },
  {
    key: "quarter",
    label: "Quarter",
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

      return [toIso(new Date(now.getFullYear(), 0, 1)), toIso(now)];
    },
  },
];

const num = (value: Num) => {
  const parsed = Number(value ?? 0);

  return Number.isFinite(parsed) ? parsed : 0;
};

const money = (value: Num, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "ETB",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num(value));

const int = (value: Num, locale: string) =>
  new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(num(value));

const compact = (value: Num) => {
  const amount = num(value);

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
};

const pct = (value: number, digits = 1) =>
  Number.isFinite(value)
    ? `${value.toFixed(digits).replace(/\.0$/, "")}%`
    : "0%";

const share = (part: number, total: number) =>
  total > 0 ? (part / total) * 100 : 0;

const label = (value: string) => {
  const text = value.toLowerCase().replace(/_/g, " ");

  return text.charAt(0).toUpperCase() + text.slice(1);
};

const ethDate = (iso: string) => {
  const date = isoToDate(iso);

  return date
    ? formatEthiopianDate(date.toDateString())
    : "Any date";
};

function formatPeriod(period: string, locale: string) {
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

const csvCell = (value: string | number | null | undefined) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

function downloadCsv(
  name: string,
  rows: (string | number | null | undefined)[][],
) {
  const blob = new Blob(
    [
      "\uFEFF",
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8;" },
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = name;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* -------------------------------------------------------------------------- */
/* Reusable UI components                                                     */
/* -------------------------------------------------------------------------- */

function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-xl border bg-card print:break-inside-avoid ${className}`}
    >
      <header className="flex items-start justify-between gap-4 px-5 pt-5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="shrink-0 print:hidden">{action}</div>
        )}
      </header>

      <div className="p-5">{children}</div>
    </section>
  );
}

function Empty({
  message,
  height = 220,
}: {
  message: string;
  height?: number;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-center text-sm text-muted-foreground"
      style={{ height }}
    >
      <Inbox className="size-5 opacity-60" />
      {message}
    </div>
  );
}

function Segmented({
  options,
  value,
  onChange,
  name,
}: {
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  name: string;
}) {
  return (
    <div
      role="group"
      aria-label={name}
      className="inline-flex rounded-lg border bg-muted/40 p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            value === option.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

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
        {[{ value: "all", label: allLabel }, ...options].map((option) => {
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
        })}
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

function MetricCard({
  label: metricLabel,
  value,
  description,
  icon,
  accent,
}: {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
  accent: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{metricLabel}</p>

          <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-lg"
          style={{
            background: tint(accent, 13),
            color: accent,
          }}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function StackedBar({
  segments,
  total,
  loc,
  name,
}: {
  segments: {
    key: string;
    label: string;
    amount: number;
    count?: number;
    color: string;
    hint?: string;
  }[];
  total: number;
  loc: string;
  name: string;
}) {
  return (
    <div>
      <div
        className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={`${name}: ${segments
          .map(
            (segment) =>
              `${segment.label} ${pct(share(segment.amount, total))}`,
          )
          .join(", ")}`}
      >
        {segments.map((segment) => {
          const width = share(segment.amount, total);

          return width > 0 ? (
            <div
              key={segment.key}
              title={`${segment.label}: ${money(segment.amount, loc)}`}
              style={{
                width: `${width}%`,
                background: segment.color,
              }}
            />
          ) : null;
        })}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {segments.map((segment) => (
          <div key={segment.key} className="min-w-0">
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{ background: segment.color }}
              />
              <span className="truncate">{segment.label}</span>
            </dt>

            <dd className="mt-1 truncate text-sm font-semibold tabular-nums">
              {compact(segment.amount)} ETB
            </dd>

            <dd className="text-xs text-muted-foreground tabular-nums">
              {segment.count !== undefined
                ? `${int(segment.count, loc)} payments`
                : segment.hint}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DataTable({
  head,
  rows,
}: {
  head: {
    text: string;
    right?: boolean;
    w?: string;
  }[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-sm">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            {head.map((item) => (
              <th
                key={item.text}
                scope="col"
                className={`pb-3 font-medium ${
                  item.right ? "text-right" : "text-left"
                } ${item.w ?? ""}`}
              >
                {item.text}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b last:border-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={`py-3 tabular-nums ${
                    head[cellIndex]?.right ? "text-right" : ""
                  } ${
                    cellIndex === row.length - 1 ||
                    !head[cellIndex]?.right
                      ? ""
                      : "text-muted-foreground"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dot({
  color,
  text,
}: {
  color: string;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 font-medium">
      <span
        className="size-2.5 shrink-0 rounded-sm"
        style={{ background: color }}
      />
      {text}
    </span>
  );
}

function Skeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading report"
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
  const loc = useLocale();

  const [filters, setFilters] = useState<ReportFilters>(getDefaultFilters);
  const [draft, setDraft] = useState<ReportFilters>(getDefaultFilters);
  const [open, setOpen] = useState(false);
  const [trendView, setTrendView] = useState<"daily" | "cumulative">("daily");
  const [showAllUnits, setShowAllUnits] = useState(false);

  const defaults = useMemo(() => getDefaultFilters(), []);

  const { data: catRes, isPending: catPending } = useRevenueCategories();
  const { data: svcRes, isPending: svcPending } = useRevenueServices();

  const toOptions = (
    items?: { id: unknown; name?: unknown }[] | null,
  ): Option[] =>
    (items ?? [])
      .map((item) => ({
        id: String(item.id),
        name: String(item.name ?? ""),
      }))
      .filter((item) => item.id && item.name)
      .sort((a, b) => a.name.localeCompare(b.name));

  const categories = useMemo(
    () => toOptions(catRes?.data),
    [catRes],
  );

  const services = useMemo(
    () => toOptions(svcRes?.data),
    [svcRes],
  );

  /* ------------------------------ API filters ----------------------------- */

  const apiFilters = useMemo<RevenueCollectionReportFilters>(() => {
    const params: RevenueCollectionReportFilters = {};

    if (filters.startDate) {
      params.start_date = filters.startDate;
    }

    if (filters.endDate) {
      params.end_date = filters.endDate;
    }

    if (filters.method !== "all") {
      params.payment_method =
        filters.method as RevenuePaymentMethod;
    }

    if (filters.provider !== "all") {
      params.payment_provider =
        filters.provider as RevenuePaymentProvider;
    }

    if (filters.source !== "all") {
      params.payment_source =
        filters.source as RevenuePaymentSource;
    }

    if (filters.status !== "all") {
      params.status = filters.status as RevenuePaymentStatus;
    }

    if (filters.domain !== "all") {
      params.revenue_domain =
        filters.domain as RevenueCollectionReportFilters["revenue_domain"];
    }

    if (filters.revenueCategoryId !== "all") {
      params.revenue_category_id = filters.revenueCategoryId;
    }

    if (filters.serviceId !== "all") {
      params.service_id = filters.serviceId;
    }

    if (filters.administrativeUnitId !== "all") {
      params.administrative_unit_id =
        filters.administrativeUnitId;
    }

    return params;
  }, [filters]);

  const {
    data: report,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useRevenueCollectionReport(apiFilters);

  const summary = report?.summary;

  const daily = useMemo(
    () => report?.daily_collections ?? [],
    [report?.daily_collections],
  );

  const methods = useMemo(
    () => report?.payment_methods ?? [],
    [report?.payment_methods],
  );

  const sources = useMemo(
    () => report?.payment_sources ?? [],
    [report?.payment_sources],
  );

  const domains = useMemo(
    () => report?.revenue_domains ?? [],
    [report?.revenue_domains],
  );

  const units = useMemo(
    () => report?.administrative_units ?? [],
    [report?.administrative_units],
  );

  /* ------------------------------- Filter state --------------------------- */

  const countActive = (value: ReportFilters) =>
    (Object.keys(value) as (keyof ReportFilters)[]).filter(
      (key) => value[key] !== defaults[key],
    ).length;

  const activeCount = countActive(filters);
  const draftCount = countActive(draft);

  const dirty = JSON.stringify(filters) !== JSON.stringify(draft);

  const rangeInvalid = Boolean(
    draft.startDate &&
      draft.endDate &&
      draft.startDate > draft.endDate,
  );

  const unitOptions = useMemo(() => {
    const options = [...units];

    if (
      filters.administrativeUnitId !== "all" &&
      !options.some(
        (unit) =>
          unit.administrative_unit_id ===
          filters.administrativeUnitId,
      )
    ) {
      options.push({
        administrative_unit_id: filters.administrativeUnitId,
        administrative_unit_name: "Selected administrative unit",
        completed_amount: 0,
        completed_count: 0,
      });
    }

    return options;
  }, [units, filters.administrativeUnitId]);

  const activePreset = PRESETS.find((preset) => {
    const [start, end] = preset.range();

    return (
      start === filters.startDate &&
      end === filters.endDate
    );
  });

  const chips = useMemo(() => {
    const pick = (list: Choice[], value: string) =>
      list.find((item) => item.value === value)?.label ??
      label(value);

    const byId = (list: Option[], id: string) =>
      list.find((item) => item.id === id)?.name ?? "Selected";

    const result: {
      key: keyof ReportFilters;
      text: string;
    }[] = [];

    if (filters.domain !== "all") {
      result.push({
        key: "domain",
        text: `Domain: ${pick(DOMAINS, filters.domain)}`,
      });
    }

    if (filters.revenueCategoryId !== "all") {
      result.push({
        key: "revenueCategoryId",
        text: `Category: ${byId(categories, filters.revenueCategoryId)}`,
      });
    }

    if (filters.serviceId !== "all") {
      result.push({
        key: "serviceId",
        text: `Service: ${byId(services, filters.serviceId)}`,
      });
    }

    if (filters.method !== "all") {
      result.push({
        key: "method",
        text: `Method: ${pick(
          METHODS as unknown as Choice[],
          filters.method,
        )}`,
      });
    }

    if (filters.provider !== "all") {
      result.push({
        key: "provider",
        text: `Provider: ${pick(PROVIDERS, filters.provider)}`,
      });
    }

    if (filters.source !== "all") {
      result.push({
        key: "source",
        text: `Source: ${pick(SOURCES, filters.source)}`,
      });
    }

    if (filters.status !== "all") {
      result.push({
        key: "status",
        text: `Status: ${pick(STATUSES, filters.status)}`,
      });
    }

    if (filters.administrativeUnitId !== "all") {
      const unit = unitOptions.find(
        (item) =>
          item.administrative_unit_id ===
          filters.administrativeUnitId,
      );

      result.push({
        key: "administrativeUnitId",
        text: `Unit: ${
          unit?.administrative_unit_name ?? "Selected"
        }`,
      });
    }

    return result;
  }, [filters, categories, services, unitOptions]);

  const setDraftValue = <K extends keyof ReportFilters>(
    key: K,
    value: ReportFilters[K],
  ) => {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const ethYear = useMemo(
    () => gregorianToEth(new Date()).year,
    [],
  );

  const startValue = useMemo(
    () => isoToDate(draft.startDate),
    [draft.startDate],
  );

  const endValue = useMemo(
    () => isoToDate(draft.endDate),
    [draft.endDate],
  );

  const apply = () => {
    if (!rangeInvalid) {
      setFilters({ ...draft });
      setOpen(false);
    }
  };

  const resetApplied = () => {
    const next = getDefaultFilters();

    setFilters(next);
    setDraft(next);
    setOpen(false);
  };

  /* ------------------------------ Report values --------------------------- */

  const recognized = num(summary?.total_collected);

  const recognizedCount = num(
    summary?.collected_count ?? summary?.completed_count,
  );

  const nonCash = num(summary?.non_cash_collected);
  const reconciledCash = num(summary?.reconciled_cash);
  const unreconciledCash = num(summary?.unreconciled_cash);
  const discrepancyCash = num(summary?.discrepancy_cash);

  const completedValue =
    nonCash +
    reconciledCash +
    unreconciledCash +
    discrepancyCash;

  const heldValue = unreconciledCash + discrepancyCash;

  const totalTransactions = num(summary?.total_transactions);

  const pipeline = [
    {
      key: "pending",
      label: "Pending",
      amount: num(summary?.pending_amount),
      count: num(summary?.pending_count),
      color: C.held,
    },
    {
      key: "processing",
      label: "Processing",
      amount: num(summary?.processing_amount),
      count: num(summary?.processing_count),
      color: C.processing,
    },
    {
      key: "failed",
      label: "Failed",
      amount: num(summary?.failed_amount),
      count: num(summary?.failed_count),
      color: C.discrepancy,
    },
    {
      key: "reversed",
      label: "Reversed",
      amount: num(summary?.reversed_amount),
      count: num(summary?.reversed_count),
      color: C.reversed,
    },
  ];

  /* --------------------------------- Trend -------------------------------- */

  const trend = useMemo(
    () =>
      daily.reduce<
        {
          period: string;
          label: string;
          collected: number;
          cumulative: number;
          count: number;
        }[]
      >((result, item) => {
        const collected = num(item.completed_amount);

        result.push({
          period: item.period,
          label: formatPeriod(item.period, loc),
          collected,
          cumulative:
            (result.at(-1)?.cumulative ?? 0) + collected,
          count: num(item.completed_count),
        });

        return result;
      }, []),
    [daily, loc],
  );

  /* ----------------------------- Payment methods -------------------------- */

  const methodData = useMemo(
    () =>
      methods
        .map((item) => {
          const method = METHODS.find(
            (option) => option.value === item.label,
          );

          return {
            name: method?.label ?? label(item.label),
            value: num(item.completed_amount),
            count: num(item.completed_count),
            color: method?.color ?? C.neutral,
          };
        })
        .filter((item) => item.value > 0),
    [methods],
  );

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

  const digitalShare = share(onlineAmount, methodTotal);

  /* ----------------------------- Revenue domains -------------------------- */

  const domainData = useMemo(
    () =>
      domains
        .map((item) => ({
          domain: item.revenue_domain,
          name: label(item.revenue_domain),
          value: num(item.completed_amount),
          count: num(item.completed_count),
          color:
            DOMAIN_COLORS[item.revenue_domain] ?? C.neutral,
        }))
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value),
    [domains],
  );

  /* ------------------------- Administrative units ------------------------ */

  const rankedUnits = useMemo(
    () =>
      units
        .slice()
        .sort(
          (a, b) =>
            num(b.completed_amount) - num(a.completed_amount),
        ),
    [units],
  );

  const unitsTotal = rankedUnits.reduce(
    (total, item) => total + num(item.completed_amount),
    0,
  );

  const maxUnit = Math.max(
    1,
    ...rankedUnits.map((item) => num(item.completed_amount)),
  );

  const visibleUnits = showAllUnits
    ? rankedUnits
    : rankedUnits.slice(0, 8);

  /* ------------------------------ Follow-up queue ------------------------- */

  const followUpAmount =
    num(summary?.pending_amount) +
    num(summary?.failed_amount);

  const followUpCount =
    num(summary?.pending_count) +
    num(summary?.failed_count);

  const attention = [
    {
      key: "unreconciled",
      title: "Cash awaiting reconciliation",
      amount: unreconciledCash,
      count: num(summary?.unreconciled_cash_count),
      color: C.held,
      status: "COMPLETED",
      method: "CASH",
    },
    {
      key: "discrepancy",
      title: "Cash with discrepancies",
      amount: discrepancyCash,
      count: num(summary?.discrepancy_cash_count),
      color: C.discrepancy,
      status: "COMPLETED",
      method: "CASH",
    },
    {
      key: "pending",
      title: "Pending payments",
      amount: num(summary?.pending_amount),
      count: num(summary?.pending_count),
      color: C.held,
      status: "PENDING",
    },
    {
      key: "failed",
      title: "Failed payments",
      amount: num(summary?.failed_amount),
      count: num(summary?.failed_count),
      color: C.discrepancy,
      status: "FAILED",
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
      `${topDomain.name} leads with ${pct(
        share(
          topDomain.value,
          domainData.reduce((total, item) => total + item.value, 0),
        ),
      )} of domain collections.`,

    topMethod &&
      `${topMethod.name} is the leading payment method at ${pct(
        share(topMethod.value, methodTotal),
      )} of completed payment value.`,

    topUnit &&
      num(topUnit.completed_amount) > 0 &&
      `${topUnit.administrative_unit_name} is the leading administrative unit with ${pct(
        share(num(topUnit.completed_amount), unitsTotal),
      )} of unit collections.`,

    peak &&
      peak.collected > 0 &&
      `The strongest collection period was ${peak.label}, with ${compact(
        peak.collected,
      )} ETB.`,
  ].filter(Boolean) as string[];

  /* -------------------------------- Actions ------------------------------- */

  const reportHref = (overrides: Record<string, string> = {}) => {
    const params = new URLSearchParams();

    const map: [string, string][] = [
      ["start_date", filters.startDate],
      ["end_date", filters.endDate],
      ["payment_method", filters.method],
      ["payment_provider", filters.provider],
      ["payment_source", filters.source],
      ["status", filters.status],
      ["revenue_domain", filters.domain],
      ["revenue_category_id", filters.revenueCategoryId],
      ["service_id", filters.serviceId],
      ["administrative_unit_id", filters.administrativeUnitId],
    ];

    map.forEach(([key, value]) => {
      if (value && value !== "all") {
        params.set(key, value);
      }
    });

    Object.entries(overrides).forEach(([key, value]) => {
      params.set(key, value);
    });

    const query = params.toString();

    return `/${loc}/office/dashboard/payment-reports${
      query ? `?${query}` : ""
    }`;
  };

  const exportReport = () => {
    if (!report) return;

    const selectedName = (list: Option[], id: string) =>
      list.find((item) => item.id === id)?.name ?? "All";

    const all = (value: string) =>
      value === "all" ? "All" : value;

    const block = (
      title: string,
      head: string[],
      rows: (string | number | null | undefined)[][],
    ) => [[], [title], head, ...rows];

    const rows: (
      | string
      | number
      | null
      | undefined
    )[][] = [
      ["Adama City Revenue Collection Report"],
      ["Generated at", new Date().toISOString()],
      ["Start date", filters.startDate || "All"],
      ["End date", filters.endDate || "All"],
      [
        "Administrative unit",
        units.find(
          (unit) =>
            unit.administrative_unit_id ===
            filters.administrativeUnitId,
        )?.administrative_unit_name ?? "All",
      ],
      ["Revenue domain", all(filters.domain)],
      [
        "Revenue category",
        selectedName(categories, filters.revenueCategoryId),
      ],
      ["Service", selectedName(services, filters.serviceId)],
      ["Payment method", all(filters.method)],
      ["Payment provider", all(filters.provider)],
      ["Payment source", all(filters.source)],
      ["Payment status", all(filters.status)],

      ...block("Summary", ["Metric", "Value"], [
        ["Recognized collections (ETB)", summary?.total_collected ?? 0],
        ["Recognized payments", summary?.collected_count ?? 0],
        ["Total transactions", summary?.total_transactions ?? 0],
        ["Completed payments", summary?.completed_count ?? 0],
        ["Average payment (ETB)", summary?.average_payment ?? 0],
        ["Non-cash collected (ETB)", summary?.non_cash_collected ?? 0],
        ["Reconciled cash (ETB)", summary?.reconciled_cash ?? 0],
        ["Unreconciled cash (ETB)", summary?.unreconciled_cash ?? 0],
        ["Unreconciled cash count", summary?.unreconciled_cash_count ?? 0],
        ["Discrepancy cash (ETB)", summary?.discrepancy_cash ?? 0],
        ["Discrepancy cash count", summary?.discrepancy_cash_count ?? 0],
        ["Pending (ETB)", summary?.pending_amount ?? 0],
        ["Pending count", summary?.pending_count ?? 0],
        ["Processing (ETB)", summary?.processing_amount ?? 0],
        ["Processing count", summary?.processing_count ?? 0],
        ["Failed (ETB)", summary?.failed_amount ?? 0],
        ["Failed count", summary?.failed_count ?? 0],
        ["Reversed (ETB)", summary?.reversed_amount ?? 0],
        ["Reversed count", summary?.reversed_count ?? 0],
        ["Cancelled count", summary?.cancelled_count ?? 0],
        ["Expired count", summary?.expired_count ?? 0],
      ]),

      ...block(
        "Collection Trend",
        ["Period", "Amount (ETB)", "Count"],
        daily.map((item) => [
          item.period,
          item.completed_amount,
          item.completed_count,
        ]),
      ),

      ...block(
        "By Payment Method",
        ["Method", "Amount (ETB)", "Count"],
        methods.map((item) => [
          item.label,
          item.completed_amount,
          item.completed_count,
        ]),
      ),

      ...block(
        "By Payment Source",
        ["Source", "Amount (ETB)", "Count"],
        sources.map((item) => [
          item.label,
          item.completed_amount,
          item.completed_count,
        ]),
      ),

      ...block(
        "By Revenue Domain",
        ["Domain", "Amount (ETB)", "Count"],
        domains.map((item) => [
          item.revenue_domain,
          item.completed_amount,
          item.completed_count,
        ]),
      ),

      ...block(
        "By Administrative Unit",
        ["Unit", "Amount (ETB)", "Count"],
        units.map((item) => [
          item.administrative_unit_name,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
    ];

    downloadCsv(
      `revenue-collection-report-${filters.startDate || "all"}-to-${
        filters.endDate || "all"
      }.csv`,
      rows,
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="min-h-screen bg-muted/30 text-foreground print:bg-white">
      {/* Report header and actions */}
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur print:static">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground print:hidden">
                <FileBarChart className="size-5" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-muted-foreground">
                  Adama City Administration · Revenue Authority
                </p>

                <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">
                  {t("title")}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                aria-label="Refresh report"
              >
                <RefreshCw
                  className={`size-4 sm:mr-2 ${
                    isFetching ? "animate-spin" : ""
                  }`}
                />

                <span className="hidden sm:inline">Refresh</span>
              </Button>

              <Button
                size="sm"
                onClick={exportReport}
                disabled={!report}
              >
                <FileSpreadsheet className="mr-2 size-4" />
                {t("export_csv")}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 text-sm font-medium tabular-nums"
                title={`${filters.startDate || "Any"} – ${
                  filters.endDate || "Any"
                }`}
              >
                <CalendarDays className="size-4 text-muted-foreground" />

                {ethDate(filters.startDate)} – {ethDate(filters.endDate)}
              </span>

              <div className="print:hidden">
                <Segmented
                  name="Reporting period"
                  value={activePreset?.key ?? ""}
                  onChange={(key) => {
                    const preset = PRESETS.find(
                      (item) => item.key === key,
                    );

                    if (preset) {
                      const [startDate, endDate] = preset.range();

                      setFilters((current) => ({
                        ...current,
                        startDate,
                        endDate,
                      }));
                    }
                  }}
                  options={PRESETS.map((preset) => ({
                    value: preset.key,
                    label: preset.label,
                  }))}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              {activeCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetApplied}
                  className="text-muted-foreground"
                >
                  <X className="mr-1.5 size-4" />
                  Reset
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDraft({ ...filters });
                  setOpen(true);
                }}
              >
                <Filter className="mr-2 size-4" />
                Filters

                {activeCount > 0 && (
                  <span className="ml-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {activeCount}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {chips.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2 pb-3"
              aria-label="Applied filters"
            >
              {chips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1 rounded-full border bg-muted/50 py-1 pl-3 pr-1.5 text-xs font-medium"
                >
                  {chip.text}

                  <button
                    type="button"
                    aria-label={`Remove filter ${chip.text}`}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        [chip.key]: "all",
                      }))
                    }
                    className="rounded-full p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:hidden"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Filter sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-xl"
        >
          <SheetHeader className="border-b px-5 py-5 text-left sm:px-6">
            <SheetTitle className="pr-8 text-lg">
              Report filters
            </SheetTitle>

            <SheetDescription>
              Nothing changes until you apply.
            </SheetDescription>

            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded-full border px-2.5 py-1 text-xs font-medium">
                {draftCount} selected
              </span>

              {dirty && (
                <span
                  className="rounded-full px-2.5 py-1 text-xs font-medium"
                  style={{
                    background: tint(C.held, 15),
                    color: C.held,
                  }}
                >
                  Not applied yet
                </span>
              )}
            </div>
          </SheetHeader>

          <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-6">
            <section className="space-y-4">
              <h3 className="text-sm font-semibold">Period</h3>

              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => {
                  const [start, end] = preset.range();

                  const selected =
                    draft.startDate === start &&
                    draft.endDate === end;

                  return (
                    <button
                      key={preset.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          startDate: start,
                          endDate: end,
                        }))
                      }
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
                {(
                  [
                    [
                      "startDate",
                      t("start_date"),
                      startValue,
                      "Start date",
                    ],
                    [
                      "endDate",
                      t("end_date"),
                      endValue,
                      "End date",
                    ],
                  ] as const
                ).map(([key, title, value, placeholder]) => (
                  <div
                    key={key}
                    className="min-w-0 space-y-2"
                  >
                    <p className="text-sm font-medium">{title}</p>

                    <EthiopianDatePicker
                      value={value}
                      onChange={(date: Date) =>
                        setDraftValue(key, toIso(date))
                      }
                      placeholder={placeholder}
                      minYear={ethYear - 10}
                      maxYear={ethYear}
                      error={rangeInvalid ? " " : undefined}
                    />
                  </div>
                ))}
              </div>

              {rangeInvalid && (
                <p className="text-xs text-destructive" role="alert">
                  The start date must be on or before the end date.
                </p>
              )}
            </section>

            <section className="space-y-4 border-t pt-6">
              <h3 className="text-sm font-semibold">Revenue</h3>

              <PillGroup
                name="Domain"
                value={draft.domain}
                onChange={(value) =>
                  setDraftValue("domain", value)
                }
                options={DOMAINS}
              />

              <SelectField
                id="cat"
                name="Category"
                value={draft.revenueCategoryId}
                onChange={(value) =>
                  setDraftValue("revenueCategoryId", value)
                }
                placeholder={
                  catPending
                    ? "Loading categories…"
                    : "All categories"
                }
                disabled={catPending}
                options={categories.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
              />

              <SelectField
                id="svc"
                name="Service"
                value={draft.serviceId}
                onChange={(value) =>
                  setDraftValue("serviceId", value)
                }
                placeholder={
                  svcPending
                    ? "Loading services…"
                    : "All services"
                }
                disabled={svcPending}
                options={services.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
              />
            </section>

            <section className="space-y-4 border-t pt-6">
              <h3 className="text-sm font-semibold">Payment</h3>

              <PillGroup
                name={t("payment_method")}
                value={draft.method}
                onChange={(value) =>
                  setDraftValue("method", value)
                }
                options={METHODS.map((method) => ({
                  value: method.value,
                  label: method.label,
                }))}
                allLabel={t("all_methods")}
              />

              <PillGroup
                name="Provider"
                value={draft.provider}
                onChange={(value) =>
                  setDraftValue("provider", value)
                }
                options={PROVIDERS}
              />

              <PillGroup
                name="Source"
                value={draft.source}
                onChange={(value) =>
                  setDraftValue("source", value)
                }
                options={SOURCES}
              />

              <PillGroup
                name={t("status")}
                value={draft.status}
                onChange={(value) =>
                  setDraftValue("status", value)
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
                id="unit"
                name="Administrative unit"
                value={draft.administrativeUnitId}
                onChange={(value) =>
                  setDraftValue("administrativeUnitId", value)
                }
                placeholder="All administrative units"
                options={unitOptions
                  .filter((unit) => unit.administrative_unit_id)
                  .map((unit) => ({
                    value: unit.administrative_unit_id!,
                    label: unit.administrative_unit_name,
                  }))}
              />
            </section>
          </div>

          <SheetFooter className="border-t bg-background px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="sm:mr-auto"
              onClick={() => setDraft(getDefaultFilters())}
            >
              <RotateCcw className="mr-2 size-4" />
              Reset all
            </Button>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={apply}
                disabled={rangeInvalid}
              >
                <Check className="mr-2 size-4" />
                Apply filters
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Report content */}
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
              variant="outline"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {isPending && <Skeleton />}

        {report && (
          <>
            {isFetching && (
              <p
                className="text-xs text-muted-foreground"
                aria-live="polite"
              >
                Updating report…
              </p>
            )}

            {totalTransactions === 0 && (
              <div
                className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between print:hidden"
                style={{
                  borderColor: tint(C.held, 45),
                  background: tint(C.held, 8),
                }}
              >
                <p className="text-sm">
                  No payments match these filters. Widen the period or reset the filters.
                </p>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetApplied}
                >
                  Reset filters
                </Button>
              </div>
            )}

            {/* Executive summary */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Financial overview
                  </p>

                  <h2 className="mt-1 text-lg font-semibold tracking-tight">
                    Collection performance
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Recognized revenue and collection activity for the selected period.
                  </p>
                </div>

                <p className="text-xs text-muted-foreground">
                  Reporting period: {ethDate(filters.startDate)} –{" "}
                  {ethDate(filters.endDate)}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Recognized revenue"
                  value={money(recognized, loc)}
                  description={`${int(
                    recognizedCount,
                    loc,
                  )} payments counted as revenue`}
                  icon={<Banknote className="size-5" />}
                  accent={C.recognized}
                />

                <MetricCard
                  label="Total transactions"
                  value={int(totalTransactions, loc)}
                  description={`${int(
                    summary?.completed_count,
                    loc,
                  )} completed transactions`}
                  icon={<FileBarChart className="size-5" />}
                  accent={C.processing}
                />

                <MetricCard
                  label="Average payment"
                  value={money(summary?.average_payment, loc)}
                  description="Average payment amount reported by the system"
                  icon={<Landmark className="size-5" />}
                  accent={C.cash}
                />

                <MetricCard
                  label="Unreconciled cash"
                  value={money(heldValue, loc)}
                  description={`${int(
                    num(summary?.unreconciled_cash_count) +
                      num(summary?.discrepancy_cash_count),
                    loc,
                  )} cash payments requiring reconciliation`}
                  icon={<AlertTriangle className="size-5" />}
                  accent={C.discrepancy}
                />
              </div>
            </section>

            {/* Revenue recognition and reconciliation */}
            <section className="grid overflow-hidden rounded-xl border bg-card xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)] print:break-inside-avoid">
              <div className="space-y-8 p-5 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Revenue recognition
                      </p>

                      <h2 className="mt-1 text-sm font-semibold">
                        Completed payments: recognized vs held
                      </h2>
                    </div>

                    <span className="rounded-full border px-3 py-1 text-xs font-semibold tabular-nums">
                      {pct(share(recognized, completedValue))} recognized
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Recognized revenue includes completed non-cash payments and reconciled cash payments.
                  </p>
                </div>

                <div>
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <h3 className="text-sm font-semibold">
                      Completed payment breakdown
                    </h3>

                    <p className="text-xs text-muted-foreground tabular-nums">
                      {money(completedValue, loc)} total
                    </p>
                  </div>

                  <StackedBar
                    loc={loc}
                    name="Completed payments by reconciliation status"
                    total={completedValue}
                    segments={[
                      {
                        key: "non-cash",
                        label: "Non-cash",
                        amount: nonCash,
                        count: num(summary?.non_cash_collected_count),
                        color: C.recognized,
                      },
                      {
                        key: "reconciled-cash",
                        label: "Reconciled cash",
                        amount: reconciledCash,
                        count: num(summary?.reconciled_cash_count),
                        color: C.cash,
                      },
                      {
                        key: "unreconciled-cash",
                        label: "Awaiting reconciliation",
                        amount: unreconciledCash,
                        count: num(summary?.unreconciled_cash_count),
                        color: C.held,
                      },
                      {
                        key: "discrepancy-cash",
                        label: "Discrepancy",
                        amount: discrepancyCash,
                        count: num(summary?.discrepancy_cash_count),
                        color: C.discrepancy,
                      },
                    ]}
                  />

                  {heldValue > 0 && (
                    <div className="mt-5 flex items-start gap-2 rounded-lg border p-3 text-sm">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />

                      <p className="text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {money(heldValue, loc)}
                        </span>{" "}
                        of completed cash payments is not yet counted as recognized revenue.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t pt-6">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-sm font-semibold">
                      Payments not completed
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      Separate from recognized revenue
                    </p>
                  </div>

                  <StackedBar
                    loc={loc}
                    name="Payments not completed"
                    total={pipeline.reduce(
                      (total, item) => total + item.amount,
                      0,
                    )}
                    segments={pipeline}
                  />
                </div>
              </div>

              {/* Finance attention panel */}
              <aside className="border-t bg-muted/20 xl:border-l xl:border-t-0">
                <div className="grid grid-cols-3 divide-x border-b">
                  {[
                    {
                      label: "Transactions",
                      value: int(totalTransactions, loc),
                      note: "All statuses",
                    },
                    {
                      label: "Digital share",
                      value: pct(digitalShare, 0),
                      note: "By method value",
                    },
                    {
                      label: "Recognized",
                      value: pct(
                        share(recognized, completedValue),
                        0,
                      ),
                      note: "Of completed value",
                    },
                  ].map((item) => (
                    <div key={item.label} className="min-w-0 px-3 py-4">
                      <p className="truncate text-xs text-muted-foreground">
                        {item.label}
                      </p>

                      <p className="mt-1 text-lg font-semibold tabular-nums">
                        {item.value}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">
                      Needs attention
                    </h3>

                    {attention.length > 0 && (
                      <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">
                        {attention.length}
                      </span>
                    )}
                  </div>

                  {attention.length === 0 ? (
                    <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <Check
                        className="size-4"
                        style={{ color: C.recognized }}
                      />
                      No outstanding items in this report.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y">
                      {attention.map((item) => (
                        <li key={item.key}>
                          <a
                            href={reportHref({
                              status: item.status,
                              ...(item.method
                                ? {
                                    payment_method: item.method,
                                  }
                                : {}),
                            })}
                            className="group flex items-center justify-between gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span
                                className="h-8 w-1 shrink-0 rounded-full"
                                style={{
                                  background: item.color,
                                }}
                              />

                              <span className="min-w-0">
                                <span className="block truncate text-sm font-medium group-hover:underline">
                                  {item.title}
                                </span>

                                <span className="text-xs text-muted-foreground tabular-nums">
                                  {int(item.count, loc)} payments
                                </span>
                              </span>
                            </span>

                            <span className="shrink-0 text-sm font-semibold tabular-nums">
                              {compact(item.amount)} ETB
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            </section>

            {/* Collection channels */}
            <section className="space-y-3">
              <div>
                <h2 className="text-sm font-semibold">
                  Collection channels
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Completed collections grouped by payment method.
                </p>
              </div>

              <div className="grid overflow-hidden rounded-xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Cash",
                    amount: cashAmount,
                    color: C.cash,
                    icon: <Banknote className="size-5" />,
                    note:
                      heldValue > 0
                        ? `${compact(heldValue)} ETB cash awaiting reconciliation or resolution`
                        : "No outstanding cash reconciliation in this report",
                  },
                  {
                    label: "Bank transfer",
                    amount: bankAmount,
                    color: C.recognized,
                    icon: <Landmark className="size-5" />,
                    note: "Completed bank-transfer value",
                  },
                  {
                    label: "Online",
                    amount: onlineAmount,
                    color: C.processing,
                    icon: <Smartphone className="size-5" />,
                    note: "Completed online payment value",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-4 border-b p-5 last:border-b-0 sm:border-r sm:last:border-r-0 lg:border-b-0"
                  >
                    <div
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: tint(item.color, 14),
                        color: item.color,
                      }}
                    >
                      {item.icon}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm text-muted-foreground">
                        {item.label}
                      </p>

                      <p className="mt-1 break-words text-lg font-semibold tabular-nums">
                        {money(item.amount, loc)}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {pct(share(item.amount, methodTotal))} of completed value
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {item.note}
                      </p>
                    </div>
                  </div>
                ))}

                <div className="flex items-start gap-4 p-5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                    <AlertTriangle className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">
                      Pending and failed
                    </p>

                    <p className="mt-1 break-words text-lg font-semibold tabular-nums">
                      {money(followUpAmount, loc)}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {int(followUpCount, loc)} payments requiring follow-up
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Automatically derived findings */}
            {insights.length > 0 && (
              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-semibold">
                    Key findings
                  </h2>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Observations calculated from the currently filtered report.
                  </p>
                </div>

                <ul
                  className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                  aria-label="Key findings"
                >
                  {insights.map((insight) => (
                    <li
                      key={insight}
                      className="rounded-xl border bg-card p-4 text-sm leading-relaxed"
                    >
                      {insight}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Collection trend and payment method */}
            <section className="grid gap-6 xl:grid-cols-3">
              <Panel
                className="xl:col-span-2"
                title={t("collection_trend")}
                description="Completed collections across the selected reporting period."
                action={
                  <Segmented
                    name="Trend view"
                    value={trendView}
                    onChange={(value) =>
                      setTrendView(value as "daily" | "cumulative")
                    }
                    options={[
                      {
                        value: "daily",
                        label: "Per period",
                      },
                      {
                        value: "cumulative",
                        label: "Running total",
                      },
                    ]}
                  />
                }
              >
                {trend.length === 0 ? (
                  <Empty
                    message={t("no_chart_data")}
                    height={300}
                  />
                ) : (
                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={trend}
                        margin={{
                          top: 10,
                          right: 8,
                          left: 8,
                          bottom: 0,
                        }}
                      >
                        <defs>
                          <linearGradient
                            id="revenueRunningTotal"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              style={{
                                stopColor: C.recognized,
                                stopOpacity: 0.28,
                              }}
                            />

                            <stop
                              offset="100%"
                              style={{
                                stopColor: C.recognized,
                                stopOpacity: 0.02,
                              }}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          className="stroke-border"
                        />

                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          tick={AXIS}
                          minTickGap={24}
                        />

                        <YAxis
                          tickFormatter={compact}
                          tickLine={false}
                          axisLine={false}
                          width={55}
                          tick={AXIS}
                        />

                        <Tooltip
                          formatter={(value) =>
                            money(Number(value ?? 0), loc)
                          }
                          labelFormatter={(_, payload) =>
                            payload?.[0]?.payload?.period ?? ""
                          }
                          contentStyle={TOOLTIP}
                        />

                        {trendView === "daily" ? (
                          <Bar
                            dataKey="collected"
                            name="Collected"
                            fill={C.recognized}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                          />
                        ) : (
                          <Area
                            type="monotone"
                            dataKey="cumulative"
                            name="Running total"
                            stroke={C.recognized}
                            strokeWidth={2}
                            fill="url(#revenueRunningTotal)"
                          />
                        )}
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Panel>

              <Panel
                title={t("collection_by_method")}
                description="Completed collection value by payment method."
              >
                {methodData.length === 0 ? (
                  <Empty
                    message={t("no_chart_data")}
                    height={300}
                  />
                ) : (
                  <>
                    <div className="relative h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={methodData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={88}
                            paddingAngle={2}
                            stroke="none"
                          >
                            {methodData.map((item) => (
                              <Cell
                                key={item.name}
                                fill={item.color}
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            formatter={(value) =>
                              money(Number(value ?? 0), loc)
                            }
                            contentStyle={TOOLTIP}
                          />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xs text-muted-foreground">
                          Completed
                        </span>

                        <span className="text-xl font-bold tabular-nums">
                          {compact(methodTotal)}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          ETB
                        </span>
                      </div>
                    </div>

                    <ul className="mt-4 divide-y">
                      {methodData.map((item) => (
                        <li
                          key={item.name}
                          className="flex items-center justify-between gap-3 py-3 text-sm"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="size-2.5 shrink-0 rounded-sm"
                              style={{
                                background: item.color,
                              }}
                            />

                            <span className="truncate">
                              {item.name}
                            </span>

                            <span className="text-xs text-muted-foreground tabular-nums">
                              {pct(share(item.value, methodTotal))}
                            </span>
                          </span>

                          <span className="text-right">
                            <span className="block font-semibold tabular-nums">
                              {money(item.value, loc)}
                            </span>

                            <span className="text-xs text-muted-foreground tabular-nums">
                              {int(item.count, loc)} payments
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Panel>
            </section>

            {/* Revenue domains and administrative units */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel
                title="Collection by revenue domain"
                description="Completed collections grouped by revenue domain."
              >
                {domainData.length === 0 ? (
                  <Empty
                    message={t("no_chart_data")}
                    height={260}
                  />
                ) : (
                  <div
                    style={{
                      height: Math.max(220, domainData.length * 48),
                    }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={domainData}
                        layout="vertical"
                        margin={{
                          top: 4,
                          right: 16,
                          left: 8,
                          bottom: 4,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                          className="stroke-border"
                        />

                        <XAxis
                          type="number"
                          tickFormatter={compact}
                          tickLine={false}
                          axisLine={false}
                          tick={AXIS}
                        />

                        <YAxis
                          type="category"
                          dataKey="name"
                          tickLine={false}
                          axisLine={false}
                          width={90}
                          tick={AXIS}
                        />

                        <Tooltip
                          formatter={(value) =>
                            money(Number(value ?? 0), loc)
                          }
                          contentStyle={TOOLTIP}
                        />

                        <Bar
                          dataKey="value"
                          name="Collected"
                          radius={[0, 4, 4, 0]}
                          maxBarSize={28}
                        >
                          {domainData.map((item) => (
                            <Cell
                              key={item.domain}
                              fill={item.color}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Domain figures reflect the revenue-domain breakdown returned by the report API.
                </p>
              </Panel>

              <Panel
                title="Administrative unit collections"
                description="Actual completed collections ranked by administrative unit. No targets or estimates."
                action={
                  rankedUnits.length > 8 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setShowAllUnits((current) => !current)
                      }
                    >
                      {showAllUnits
                        ? "Show top 8"
                        : `Show all ${rankedUnits.length}`}
                    </Button>
                  ) : undefined
                }
              >
                {rankedUnits.length === 0 ? (
                  <Empty
                    message="No administrative-unit data for these filters."
                    height={260}
                  />
                ) : (
                  <DataTable
                    head={[
                      { text: "#", w: "w-8" },
                      { text: "Administrative unit" },
                      { text: "Payments", right: true },
                      { text: "Collected", right: true },
                      { text: "Share", right: true, w: "w-16" },
                    ]}
                    rows={visibleUnits.map((unit, index) => {
                      const amount = num(unit.completed_amount);

                      return [
                        <span
                          key="index"
                          className="text-xs text-muted-foreground"
                        >
                          {index + 1}
                        </span>,

                        <div key="unit" className="pr-4">
                          <p className="truncate font-medium">
                            {unit.administrative_unit_name}
                          </p>

                          <div
                            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-label={`${unit.administrative_unit_name} relative to top unit`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(
                              (amount / maxUnit) * 100,
                            )}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    (amount / maxUnit) * 100,
                                  ),
                                )}%`,
                                background: C.recognized,
                              }}
                            />
                          </div>
                        </div>,

                        int(unit.completed_count, loc),

                        <span
                          key="amount"
                          className="font-semibold text-foreground"
                        >
                          {money(amount, loc)}
                        </span>,

                        pct(share(amount, unitsTotal)),
                      ];
                    })}
                  />
                )}
              </Panel>
            </section>

            {/* Sources and payment status */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel
                title="Collection by payment source"
                description="How completed payments entered the revenue system."
              >
                {sources.length === 0 ? (
                  <Empty
                    message="No payment-source data for these filters."
                    height={220}
                  />
                ) : (
                  <DataTable
                    head={[
                      { text: "Source" },
                      { text: "Payments", right: true },
                      { text: "Collected", right: true },
                      { text: "Share", right: true, w: "w-16" },
                    ]}
                    rows={sources.map((item) => [
                      <span
                        key="source"
                        className="font-medium"
                      >
                        {label(item.label)}
                      </span>,

                      int(item.completed_count, loc),

                      <span
                        key="amount"
                        className="font-semibold text-foreground"
                      >
                        {money(item.completed_amount, loc)}
                      </span>,

                      pct(
                        share(
                          num(item.completed_amount),
                          completedValue,
                        ),
                      ),
                    ])}
                  />
                )}
              </Panel>

              <Panel
                title="Payment status reconciliation"
                description="Payment amounts kept separate according to their financial status."
              >
                <DataTable
                  head={[
                    { text: "Status" },
                    { text: "Payments", right: true },
                    { text: "Amount", right: true },
                  ]}
                  rows={[
                    [
                      <Dot
                        key="recognized"
                        color={C.recognized}
                        text="Counted as revenue"
                      />,
                      int(recognizedCount, loc),
                      <b key="amount">{money(recognized, loc)}</b>,
                    ],

                    [
                      <Dot
                        key="unreconciled"
                        color={C.held}
                        text="Cash awaiting reconciliation"
                      />,
                      int(summary?.unreconciled_cash_count, loc),
                      <b key="amount">
                        {money(unreconciledCash, loc)}
                      </b>,
                    ],

                    [
                      <Dot
                        key="discrepancy"
                        color={C.discrepancy}
                        text="Cash with discrepancy"
                      />,
                      int(summary?.discrepancy_cash_count, loc),
                      <b key="amount">
                        {money(discrepancyCash, loc)}
                      </b>,
                    ],

                    ...pipeline.map((item) => [
                      <Dot
                        key={item.key}
                        color={item.color}
                        text={item.label}
                      />,
                      int(item.count, loc),
                      <b key="amount">
                        {money(item.amount, loc)}
                      </b>,
                    ]),

                    [
                      <span
                        key="cancelled"
                        className="text-muted-foreground"
                      >
                        Cancelled
                      </span>,
                      int(summary?.cancelled_count, loc),
                      "—",
                    ],

                    [
                      <span
                        key="expired"
                        className="text-muted-foreground"
                      >
                        Expired
                      </span>,
                      int(summary?.expired_count, loc),
                      "—",
                    ],
                  ]}
                />
              </Panel>
            </section>

            {/* Report footer */}
            <footer className="flex flex-col gap-3 border-t pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl leading-relaxed">
                Summary figures are generated from the Adama City Revenue System. Individual transactions are not listed in this report. Generated{" "}
                {new Intl.DateTimeFormat(loc, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date())}.
              </p>

              <a
                href={reportHref()}
                className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline print:hidden"
              >
                Open payment report
                <ExternalLink className="size-3.5" />
              </a>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}