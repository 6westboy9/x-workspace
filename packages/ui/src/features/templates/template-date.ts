const dateOptions: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  year: "numeric",
};
const timeOptions: Intl.DateTimeFormatOptions = {
  hour: "numeric",
  minute: "2-digit",
};
// Recharts asks for the same tick formats repeatedly. Bound option cardinality independently of data.
const formatters = new Map<string, Intl.DateTimeFormat>();
function format(
  value: unknown,
  locale: string,
  options: Intl.DateTimeFormatOptions,
  dateOnly: boolean,
) {
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime()))
    return dateOnly
      ? date.toLocaleDateString(locale, options)
      : date.toLocaleTimeString(locale, options);
  const normalized =
    dateOnly &&
    options.dateStyle === undefined &&
    [options.weekday, options.year, options.month, options.day].every(
      (v) => v === undefined,
    )
      ? ({
          year: "numeric",
          month: "numeric",
          day: "numeric",
          ...options,
        } as Intl.DateTimeFormatOptions)
      : options;
  // Date#toLocaleDateString rejects timeStyle even when date fields are specified.
  if (dateOnly && options.timeStyle !== undefined)
    return date.toLocaleDateString(locale, options);
  const key = JSON.stringify([
    locale,
    Object.entries(normalized).sort(([a], [b]) => a.localeCompare(b)),
  ]);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, normalized);
    if (formatters.size >= 32)
      formatters.delete(formatters.keys().next().value!);
    formatters.set(key, formatter);
  }
  return formatter.format(date);
}
export function formatTemplateDate(
  value: unknown,
  locale: string,
  options = dateOptions,
) {
  return value ? format(value, locale, options, true) : "—";
}
export function formatTemplateTime(value: string, locale: string) {
  return format(value, locale, timeOptions, false);
}
