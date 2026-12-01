
export const REVENUE_COLLECTION_PERIODS = [
    "today",
    "this_week",
    "this_month",
    "this_quarter",
    "this_year",
  ] as const;
  
  export type RevenueCollectionPeriod =
    (typeof REVENUE_COLLECTION_PERIODS)[number];
  
  export const REVENUE_COLLECTION_DEFAULT_PERIOD: RevenueCollectionPeriod =
    "this_month";
  
  export const REVENUE_COLLECTION_CHART_COLORS = {
    primary: "var(--chart-1)",
    secondary: "var(--chart-2)",
    tertiary: "var(--chart-3)",
    quaternary: "var(--chart-4)",
    muted: "var(--muted-foreground)",
  } as const;
  
  export const REVENUE_COLLECTION_PAYMENT_STATUSES = [
    "COMPLETED",
    "PENDING",
    "FAILED",
    "CANCELLED",
    "REFUNDED",
  ] as const;
  
  export const REVENUE_COLLECTION_PAYMENT_METHODS = [
    "CASH",
    "BANK_TRANSFER",
    "TELEBIRR",
    "CHAPA",
  ] as const;
  
  export const REVENUE_COLLECTION_PAYMENT_SOURCES = [
    "CITIZEN",
    "AGENT",
    "DIRECT_COLLECTION",
  ] as const;
  
  export const REVENUE_COLLECTION_MAX_VISIBLE_ITEMS = 5;
  
  export const REVENUE_COLLECTION_CURRENCY = "ETB";
  