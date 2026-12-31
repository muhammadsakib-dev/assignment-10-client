const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const CHART_MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

export function formatDate(
  dateInput?: string | null,
  options: { fallback?: string; includeTime?: boolean } = {},
): string {
  const { fallback = "—", includeTime = false } = options;
  if (!dateInput) return fallback;

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return fallback;

  return includeTime
    ? DATE_TIME_FORMATTER.format(parsed)
    : SHORT_DATE_FORMATTER.format(parsed);
}

export function formatMonthYear(dateInput?: string | null): string | null {
  if (!dateInput) return null;

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;

  return MONTH_YEAR_FORMATTER.format(parsed);
}

export function formatChartMonth(rawMonth: string): string {
  const parts = rawMonth.split("-");
  if (parts.length !== 2) return rawMonth;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return rawMonth;

  return CHART_MONTH_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)));
}
