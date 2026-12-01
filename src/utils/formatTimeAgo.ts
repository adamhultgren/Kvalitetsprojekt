const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

const MONTHS = [
  'jan.',
  'feb.',
  'mars',
  'apr.',
  'maj',
  'juni',
  'juli',
  'aug.',
  'sep.',
  'okt.',
  'nov.',
  'dec.',
];

/**
 * Formats a timestamp for display on a post:
 * minutes ("5 min"), then hours ("3 tim"), then days ("5 d"), then weeks ("2 v"),
 * then a date ("3 nov." or "3 nov. 2025").
 *
 * @param publishedAt ISO 8601 timestamp, e.g. "2026-11-03T12:00:00.000Z"
 * @param now injectable for predictable output; defaults to the current time
 */
export function formatTimeAgo(publishedAt: string, now: Date = new Date()): string {
  const published = new Date(publishedAt);
  const diff = now.getTime() - published.getTime();

  if (Number.isNaN(diff)) return '';
  if (diff < MINUTE) return 'Nu';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} tim`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)} d`;
  if (diff < 5 * WEEK) return `${Math.floor(diff / WEEK)} v`;

  const date = `${published.getDate()} ${MONTHS[published.getMonth()]}`;
  return published.getFullYear() === now.getFullYear()
    ? date
    : `${date} ${published.getFullYear()}`;
}
