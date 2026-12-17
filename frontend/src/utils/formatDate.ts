const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

type DateInput = string | number | Date | null | undefined;

/** "3 hours ago", "yesterday", "just now". Returns '' for a missing or broken date. */
export const formatRelativeTime = (value: DateInput, now = Date.now()): string => {
  const time = new Date(value ?? Number.NaN).getTime();
  if (Number.isNaN(time)) return '';

  const seconds = Math.round((time - now) / 1000);
  const match = UNITS.find(([, size]) => Math.abs(seconds) >= size);
  if (!match) return 'just now';
  const [unit, size] = match;
  return relative.format(Math.trunc(seconds / size), unit);
};

/** "12 December 2026". Returns '' for a missing or broken date. */
export const formatDate = (value: DateInput): string => {
  const date = new Date(value ?? Number.NaN);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};
