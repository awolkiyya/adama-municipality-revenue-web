
"use client";

import { useCallback } from "react";

import { revenueServiceService } from "@/services/revenue/revenueService.service";
import { RevenueService } from "@/types/revenue/revenu-service";
import { AsyncDropdown } from "./AsyncDropdown";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const PAGE_SIZE = 20;

export function RevenueServiceSelector({
  value,
  onChange,
  placeholder = "Select revenue service",
}: Props) {
  const fetchData = useCallback(
    async ({
      search,
      page,
      pageSize,
    }: {
      search: string;
      page: number;
      pageSize: number;
    }) => {
      const result = await revenueServiceService.getServices({
        search,
        page,
        per_page: pageSize,
      });

      return {
        data: result.data ?? [],
        total: result.meta?.total,
      };
    },
    [],
  );

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        Revenue Service
      </label>

      <AsyncDropdown<RevenueService, string>
        value={value || null}
        onChange={(id) => onChange(String(id))}
        fetchData={fetchData}
        valueField="id"
        displayField="name"
        placeholder={placeholder}
        pageSize={PAGE_SIZE}
        debounceTime={300}
      />
    </div>
  );
}
