/** Display helpers. All rendering of instants happens in the observing location's zone. */

export interface ZonedDateTimeParts {
  date: string;
  time: string;
  weekday: string;
  timeZoneLabel: string;
}

const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${timeZone}:${JSON.stringify(options)}`;
  const cached = dateFormatterCache.get(key);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat('en-GB', { ...options, timeZone });
  dateFormatterCache.set(key, formatter);
  return formatter;
}

/**
 * Formats an instant in the observing location's time zone. This is deliberately
 * not the browser's zone: a manually chosen location must report its own local
 * time even when the visitor is elsewhere.
 */
export function formatZonedDateTime(date: Date, timeZone: string): ZonedDateTimeParts {
  return {
    date: formatterFor(timeZone, { day: 'numeric', month: 'short', year: 'numeric' }).format(date),
    time: formatterFor(timeZone, { hour: '2-digit', minute: '2-digit', hour12: false }).format(
      date,
    ),
    weekday: formatterFor(timeZone, { weekday: 'long' }).format(date),
    timeZoneLabel: timeZone.replace(/_/g, ' '),
  };
}

/** UTC clock used next to the local time so the astronomical input is visible. */
export function formatUtcTime(date: Date): string {
  return `${date.toISOString().slice(11, 16)} UTC`;
}
