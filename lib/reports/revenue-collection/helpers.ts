
export function formatCurrency(
    value: number,
    currency = "ETB",
    locale = "en-ET",
  ): string {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value || 0);
  }
  
  export function formatCompactCurrency(
    value: number,
    currency = "ETB",
    locale = "en-ET",
  ): string {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value || 0);
  }
  
  export function formatNumber(
    value: number,
    locale = "en-ET",
  ): string {
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
    }).format(value || 0);
  }
  
  export function formatPercentage(
    value: number,
    fractionDigits = 1,
    locale = "en-ET",
  ): string {
    return `${new Intl.NumberFormat(locale, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value || 0)}%`;
  }
  
  export function calculatePercentage(
    value: number,
    total: number,
  ): number {
    if (!Number.isFinite(value) || !Number.isFinite(total) || total === 0) {
      return 0;
    }
  
    return (value / total) * 100;
  }
  
  export function getPercentageChange(
    current: number,
    previous: number,
  ): number | null {
    if (previous === 0) {
      return current === 0 ? 0 : null;
    }
  
    return ((current - previous) / Math.abs(previous)) * 100;
  }
  
  export function formatDate(
    value: string | Date,
    locale = "en-ET",
  ): string {
    const date = value instanceof Date ? value : new Date(value);
  
    if (Number.isNaN(date.getTime())) {
      return "—";
    }
  
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  }
  
  export function formatDateTime(
    value: string | Date,
    locale = "en-ET",
  ): string {
    const date = value instanceof Date ? value : new Date(value);
  
    if (Number.isNaN(date.getTime())) {
      return "—";
    }
  
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  
  export function getChangeDirection(
    value: number | null | undefined,
  ): "positive" | "negative" | "neutral" {
    if (value == null || value === 0 || !Number.isFinite(value)) {
      return "neutral";
    }
  
    return value > 0 ? "positive" : "negative";
  }
  