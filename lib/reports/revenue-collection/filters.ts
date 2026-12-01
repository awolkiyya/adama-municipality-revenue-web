
import type {
    RevenueCollectionReportFilters,
    RevenuePaymentMethod,
    RevenuePaymentProvider,
    RevenuePaymentSource,
    RevenuePaymentStatus,
    RevenueDomain,
  } from "@/types/report/revenue-report";
  
  export type RevenueCollectionFilterValues = {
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
  
  function getOptionalFilter<T extends string>(
    value: string,
  ): T | undefined {
    return value && value !== "all"
      ? (value as T)
      : undefined;
  }
  
  /**
   * Converts the page's applied filters into the API report query.
   *
   * Date filters are always passed through.
   * Optional filters are omitted when their value is "all".
   */
  export function toRevenueCollectionReportFilters(
    filters: RevenueCollectionFilterValues,
  ): RevenueCollectionReportFilters {
    return {
      start_date: filters.startDate || undefined,
      end_date: filters.endDate || undefined,
  
      payment_method: getOptionalFilter<RevenuePaymentMethod>(
        filters.method,
      ),
  
      payment_provider: getOptionalFilter<RevenuePaymentProvider>(
        filters.provider,
      ),
  
      payment_source: getOptionalFilter<RevenuePaymentSource>(
        filters.source,
      ),
  
      status: getOptionalFilter<RevenuePaymentStatus>(
        filters.status,
      ),
  
      revenue_domain: getOptionalFilter<RevenueDomain>(
        filters.domain,
      ),
  
      revenue_category_id: getOptionalFilter(
        filters.revenueCategoryId,
      ),
  
      service_id: getOptionalFilter(filters.serviceId),
  
      administrative_unit_id: getOptionalFilter(
        filters.administrativeUnitId,
      ),
    };
  }
  