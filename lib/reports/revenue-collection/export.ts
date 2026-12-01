
/* -------------------------------------------------------------------------- */
/* Revenue collection CSV export                                              */
/* -------------------------------------------------------------------------- */

export type RevenueCollectionExportFilters = {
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
  
  export type RevenueCollectionExportOption = {
    id: string;
    name: string;
  };
  
  type ExportNumber = number | string | null | undefined;
  
  type ExportSummary = {
    total_collected?: ExportNumber;
    collected_count?: ExportNumber;
    total_transactions?: ExportNumber;
    completed_count?: ExportNumber;
    average_payment?: ExportNumber;
    non_cash_collected?: ExportNumber;
    reconciled_cash?: ExportNumber;
    unreconciled_cash?: ExportNumber;
    unreconciled_cash_count?: ExportNumber;
    discrepancy_cash?: ExportNumber;
    discrepancy_cash_count?: ExportNumber;
    pending_amount?: ExportNumber;
    pending_count?: ExportNumber;
    processing_amount?: ExportNumber;
    processing_count?: ExportNumber;
    reversed_amount?: ExportNumber;
    reversed_count?: ExportNumber;
    cancelled_count?: ExportNumber;
    expired_count?: ExportNumber;
  };
  
  type ExportDailyCollection = {
    period?: string | null;
    completed_amount?: ExportNumber;
    completed_count?: ExportNumber;
  };
  
  type ExportPaymentMethod = {
    label?: string | null;
    completed_amount?: ExportNumber;
    completed_count?: ExportNumber;
  };
  
  type ExportPaymentSource = {
    label?: string | null;
    completed_amount?: ExportNumber;
    completed_count?: ExportNumber;
  };
  
  type ExportRevenueDomain = {
    revenue_domain?: string | null;
    completed_amount?: ExportNumber;
    completed_count?: ExportNumber;
  };
  
  /**
   * The API returns administrative_unit_id as string | null.
   * Keep null in this type so RevenueCollectionReport can be passed
   * directly to the export function without a type incompatibility.
   */
  type ExportAdministrativeUnit = {
    administrative_unit_id?: string | null;
    administrative_unit_name?: string | null;
    completed_amount?: ExportNumber;
    completed_count?: ExportNumber;
  };
  
  export type RevenueCollectionExportData = {
    summary?: ExportSummary | null;
    daily_collections?: readonly ExportDailyCollection[] | null;
    payment_methods?: readonly ExportPaymentMethod[] | null;
    payment_sources?: readonly ExportPaymentSource[] | null;
    revenue_domains?: readonly ExportRevenueDomain[] | null;
    administrative_units?: readonly ExportAdministrativeUnit[] | null;
  };
  
  type CsvValue = string | number | null | undefined;
  type CsvRows = CsvValue[][];
  
  /* -------------------------------------------------------------------------- */
  /* CSV utilities                                                              */
  /* -------------------------------------------------------------------------- */
  
  function csvCell(value: CsvValue): string {
    let normalized = String(value ?? "");
  
    // Prevent spreadsheet formula execution for untrusted text values.
    if (
      typeof value === "string" &&
      /^[\s]*[=+\-@]/.test(normalized)
    ) {
      normalized = `'${normalized}`;
    }
  
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  
  function downloadCsv(name: string, rows: CsvRows): void {
    const content = [
      "\uFEFF",
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
    ].join("");
  
    const blob = new Blob([content], {
      type: "text/csv;charset=utf-8;",
    });
  
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
  
    anchor.href = url;
    anchor.download = name;
  
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  
  function getSelectedName(
    options: readonly RevenueCollectionExportOption[],
    id: string,
  ): string {
    return options.find((item) => item.id === id)?.name ?? "All";
  }
  
  function getFilterLabel(value: string): string {
    return value === "all" ? "All" : value;
  }
  
  function createSection(
    title: string,
    headers: string[],
    data: CsvRows,
  ): CsvRows {
    return [[], [title], headers, ...data];
  }
  
  /* -------------------------------------------------------------------------- */
  /* Main export                                                                */
  /* -------------------------------------------------------------------------- */
  
  export function exportRevenueCollectionReport({
    report,
    filters,
    categories,
    services,
  }: {
    report: RevenueCollectionExportData | null | undefined;
    filters: RevenueCollectionExportFilters;
    categories: readonly RevenueCollectionExportOption[];
    services: readonly RevenueCollectionExportOption[];
  }): void {
    if (!report) return;
  
    const summary = report.summary;
  
    const daily = report.daily_collections ?? [];
    const methods = report.payment_methods ?? [];
    const sources = report.payment_sources ?? [];
    const domains = report.revenue_domains ?? [];
    const units = report.administrative_units ?? [];
  
    const selectedUnit =
      units.find(
        (unit) =>
          unit.administrative_unit_id ===
          filters.administrativeUnitId,
      )?.administrative_unit_name ?? "All";
  
    const rows: CsvRows = [
      ["Adama City Revenue Collection Report"],
      ["Generated at", new Date().toISOString()],
      ["Start date", filters.startDate || "All"],
      ["End date", filters.endDate || "All"],
      ["Administrative unit", selectedUnit],
      ["Revenue domain", getFilterLabel(filters.domain)],
      [
        "Revenue category",
        getSelectedName(categories, filters.revenueCategoryId),
      ],
      ["Service", getSelectedName(services, filters.serviceId)],
      ["Payment method", getFilterLabel(filters.method)],
      ["Payment provider", getFilterLabel(filters.provider)],
      ["Payment source", getFilterLabel(filters.source)],
      ["Payment status", getFilterLabel(filters.status)],
  
      ...createSection("Summary", ["Metric", "Value"], [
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
        ["Reversed (ETB)", summary?.reversed_amount ?? 0],
        ["Reversed count", summary?.reversed_count ?? 0],
        ["Cancelled count", summary?.cancelled_count ?? 0],
        ["Expired count", summary?.expired_count ?? 0],
      ]),
  
      ...createSection(
        "Collection Trend",
        ["Period", "Amount (ETB)", "Count"],
        daily.map((item) => [
          item.period,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
  
      ...createSection(
        "By Payment Method",
        ["Method", "Amount (ETB)", "Count"],
        methods.map((item) => [
          item.label,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
  
      ...createSection(
        "By Payment Source",
        ["Source", "Amount (ETB)", "Count"],
        sources.map((item) => [
          item.label,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
  
      ...createSection(
        "By Revenue Domain",
        ["Domain", "Amount (ETB)", "Count"],
        domains.map((item) => [
          item.revenue_domain,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
  
      ...createSection(
        "By Administrative Unit",
        ["Unit", "Amount (ETB)", "Count"],
        units.map((item) => [
          item.administrative_unit_name,
          item.completed_amount,
          item.completed_count,
        ]),
      ),
    ];
  
    const fileName =
      `revenue-collection-report-${filters.startDate || "all"}-to-` +
      `${filters.endDate || "all"}.csv`;
  
    downloadCsv(fileName, rows);
  }
  