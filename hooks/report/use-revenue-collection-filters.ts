
"use client";

import { useCallback, useMemo, useState } from "react";

export type RevenueCollectionFilters = {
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

export type RevenueCollectionFilterKey =
  keyof RevenueCollectionFilters;

export type RevenueCollectionFilterOption = {
  id: string;
  name: string;
};

export type RevenueCollectionFilterChip = {
  key: RevenueCollectionFilterKey;
  label: string;
  value: string;
};

export type RevenueCollectionDatePreset =
  | "today"
  | "7d"
  | "month"
  | "30d"
  | "quarter"
  | "ytd";

type UseRevenueCollectionFiltersOptions = {
  categories?: readonly RevenueCollectionFilterOption[];
  services?: readonly RevenueCollectionFilterOption[];
  administrativeUnits?: readonly {
    administrative_unit_id: string;
    administrative_unit_name: string;
  }[];
};

function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfQuarter(date: Date): Date {
  const quarterStartMonth = Math.floor(date.getMonth() / 3) * 3;

  return new Date(date.getFullYear(), quarterStartMonth, 1);
}

function subtractDays(date: Date, days: number): Date {
  const result = startOfDay(date);
  result.setDate(result.getDate() - days);

  return result;
}

function createInitialFilters(now = new Date()): RevenueCollectionFilters {
  return {
    startDate: toDateString(
      new Date(now.getFullYear(), 0, 1),
    ),
    endDate: toDateString(now),
    method: "all",
    provider: "all",
    source: "all",
    status: "all",
    domain: "all",
    revenueCategoryId: "all",
    serviceId: "all",
    administrativeUnitId: "all",
  };
}

function getPresetRange(
  preset: RevenueCollectionDatePreset,
  now = new Date(),
): Pick<RevenueCollectionFilters, "startDate" | "endDate"> {
  const today = startOfDay(now);
  const endDate = toDateString(today);

  switch (preset) {
    case "today":
      return {
        startDate: endDate,
        endDate,
      };

    case "7d":
      return {
        startDate: toDateString(subtractDays(today, 6)),
        endDate,
      };

    case "month":
      return {
        startDate: toDateString(startOfMonth(today)),
        endDate,
      };

    case "30d":
      return {
        startDate: toDateString(subtractDays(today, 29)),
        endDate,
      };

    case "quarter":
      return {
        startDate: toDateString(startOfQuarter(today)),
        endDate,
      };

    case "ytd":
    default:
      return {
        startDate: toDateString(
          new Date(today.getFullYear(), 0, 1),
        ),
        endDate,
      };
  }
}

function getOptionName(
  options: readonly RevenueCollectionFilterOption[] | undefined,
  id: string,
): string {
  return options?.find((option) => option.id === id)?.name ?? id;
}

function isRangeInvalid(
  filters: Pick<RevenueCollectionFilters, "startDate" | "endDate">,
): boolean {
  return Boolean(
    filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate,
  );
}

export function useRevenueCollectionFilters(
  options: UseRevenueCollectionFiltersOptions = {},
) {
  const [filters, setFilters] =
    useState<RevenueCollectionFilters>(() => createInitialFilters());

  const [draftFilters, setDraftFilters] =
    useState<RevenueCollectionFilters>(() => createInitialFilters());

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const setDraftFilter = useCallback(
    <K extends RevenueCollectionFilterKey>(
      key: K,
      value: RevenueCollectionFilters[K],
    ) => {
      setDraftFilters((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const openFilters = useCallback(() => {
    setDraftFilters(filters);
    setIsFilterOpen(true);
  }, [filters]);

  const closeFilters = useCallback(() => {
    setDraftFilters(filters);
    setIsFilterOpen(false);
  }, [filters]);

  const applyFilters = useCallback(() => {
    if (isRangeInvalid(draftFilters)) {
      return;
    }

    setFilters(draftFilters);
    setIsFilterOpen(false);
  }, [draftFilters]);

  const resetFilters = useCallback(() => {
    const reset = createInitialFilters();

    setFilters(reset);
    setDraftFilters(reset);
    setIsFilterOpen(false);
  }, []);

  const updateAppliedFilter = useCallback(
    <K extends RevenueCollectionFilterKey>(
      key: K,
      value: RevenueCollectionFilters[K],
    ) => {
      setFilters((current) => ({
        ...current,
        [key]: value,
      }));

      setDraftFilters((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const removeFilter = useCallback(
    (key: RevenueCollectionFilterKey) => {
      if (key === "startDate" || key === "endDate") {
        const reset = createInitialFilters();

        setFilters((current) => ({
          ...current,
          startDate: reset.startDate,
          endDate: reset.endDate,
        }));

        setDraftFilters((current) => ({
          ...current,
          startDate: reset.startDate,
          endDate: reset.endDate,
        }));

        return;
      }

      updateAppliedFilter(key, "all");
    },
    [updateAppliedFilter],
  );

  const applyPreset = useCallback(
    (preset: RevenueCollectionDatePreset) => {
      const range = getPresetRange(preset);

      setFilters((current) => ({
        ...current,
        ...range,
      }));

      setDraftFilters((current) => ({
        ...current,
        ...range,
      }));

      setIsFilterOpen(false);
    },
    [],
  );

  const rangeInvalid = useMemo(
    () => isRangeInvalid(filters),
    [filters],
  );

  const draftRangeInvalid = useMemo(
    () => isRangeInvalid(draftFilters),
    [draftFilters],
  );

  const filterChips = useMemo<RevenueCollectionFilterChip[]>(() => {
    const chips: RevenueCollectionFilterChip[] = [];

    const addChip = (
      key: RevenueCollectionFilterKey,
      label: string,
      value: string,
    ) => {
      if (value && value !== "all") {
        chips.push({ key, label, value });
      }
    };

    addChip("method", "Method", filters.method);
    addChip("provider", "Provider", filters.provider);
    addChip("source", "Source", filters.source);
    addChip("status", "Status", filters.status);
    addChip("domain", "Domain", filters.domain);

    if (filters.revenueCategoryId !== "all") {
      addChip(
        "revenueCategoryId",
        "Category",
        getOptionName(
          options.categories,
          filters.revenueCategoryId,
        ),
      );
    }

    if (filters.serviceId !== "all") {
      addChip(
        "serviceId",
        "Service",
        getOptionName(
          options.services,
          filters.serviceId,
        ),
      );
    }

    if (filters.administrativeUnitId !== "all") {
      const unit = options.administrativeUnits?.find(
        (item) =>
          item.administrative_unit_id ===
          filters.administrativeUnitId,
      );

      addChip(
        "administrativeUnitId",
        "Administrative unit",
        unit?.administrative_unit_name ??
          filters.administrativeUnitId,
      );
    }

    return chips;
  }, [
    filters,
    options.categories,
    options.services,
    options.administrativeUnits,
  ]);

  const activeFilterCount = filterChips.length;

  const hasActiveFilters = activeFilterCount > 0;

  const activePreset = useMemo<
    RevenueCollectionDatePreset | null
  >(() => {
    const presets: RevenueCollectionDatePreset[] = [
      "today",
      "7d",
      "month",
      "30d",
      "quarter",
      "ytd",
    ];

    return (
      presets.find((preset) => {
        const range = getPresetRange(preset);

        return (
          filters.startDate === range.startDate &&
          filters.endDate === range.endDate
        );
      }) ?? null
    );
  }, [filters.startDate, filters.endDate]);

  return {
    filters,
    draftFilters,
    isFilterOpen,

    setDraftFilter,
    setDraftFilters,

    openFilters,
    closeFilters,
    applyFilters,
    resetFilters,
    updateAppliedFilter,
    removeFilter,
    applyPreset,
    setIsFilterOpen,

    filterChips,
    activeFilterCount,
    hasActiveFilters,
    activePreset,

    rangeInvalid,
    draftRangeInvalid,
  };
}
