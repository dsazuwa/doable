export const BROWSER_TIME_ZONE_COOKIE = 'planner_browser_timezone';
export const PLANNER_LOCALE = 'en-GB';
export const WEEK_START = 1; // Monday, using JavaScript weekday numbering.
export const MIN_DATE = '0001-01-01';
export const MAX_DATE = '9999-12-31';
export const MAX_MONTH = MAX_DATE.slice(0, 7);
export const MAX_YEAR = Number(MAX_DATE.slice(0, 4));

export function isValidTimeZone(
  timeZone: string | undefined,
): timeZone is string {
  if (!timeZone) return false;

  try {
    new Intl.DateTimeFormat('en-GB', { timeZone });

    return true;
  } catch {
    return false;
  }
}

export function resolvePlannerTimezone(
  accountTimezone: string | undefined,
  browserTimezone: string | undefined,
): string {
  if (isValidTimeZone(accountTimezone)) return accountTimezone;

  return isValidTimeZone(browserTimezone) ? browserTimezone : 'UTC';
}

/** Convert an instant to a date key in the planner's timezone. */
export function getDateKey(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat(PLANNER_LOCALE, {
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  function part(type: string) {
    return parts.find((value) => value.type === type)!.value;
  }

  const year = part('year').padStart(4, '0');

  return `${year}-${part('month')}-${part('day')}`;
}

/** UTC is used only as a calendar arithmetic carrier, not a planner instant. */
export function parseDateKey(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key < MIN_DATE || key > MAX_DATE) {
    throw new RangeError(`Invalid date key: ${key}`);
  }

  const date = new Date(`${key}T00:00:00Z`);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== key) {
    throw new RangeError(`Invalid date key: ${key}`);
  }

  return date;
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  try {
    parseDateKey(value);

    return true;
  } catch {
    return false;
  }
}

export function isMonthKey(value: unknown): value is string {
  return typeof value === 'string' && isDateKey(`${value}-01`);
}

export function addDays(key: string, amount: number): string {
  const date = parseDateKey(key);
  date.setUTCDate(date.getUTCDate() + amount);

  return date.toISOString().slice(0, 10);
}

const DEFAULT_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

export function formatDate(
  key: string,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_FORMAT,
): string {
  return new Intl.DateTimeFormat(PLANNER_LOCALE, {
    ...options,
    timeZone: 'UTC',
  }).format(parseDateKey(key));
}

export function formatMonth(month: string): string {
  return formatDate(`${month}-01`, { month: 'long', year: 'numeric' });
}

type WeekDay = {
  dateKey: string;
  dayName: string;
  dayNumber: number;
  isSelected: boolean;
  isToday: boolean;
};

export function getWeekDays(selectedDate: string, today: string): WeekDay[] {
  const offset = (parseDateKey(selectedDate).getUTCDay() - WEEK_START + 7) % 7;

  return Array.from({ length: 7 }, (_, index) =>
    addDays(selectedDate, index - offset),
  )
    .filter((date) => isSupportedDateKey(date))
    .map((dateKey) => ({
      dateKey,
      dayName: formatDate(dateKey, { weekday: 'short' }),
      dayNumber: parseDateKey(dateKey).getUTCDate(),
      isSelected: dateKey === selectedDate,
      isToday: dateKey === today,
    }));
}

export function getMonthDays(month: string): string[] {
  const firstDay = `${month}-01`;
  const firstDate = parseDateKey(firstDay);
  const nextMonth = new Date(firstDate);

  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  nextMonth.setUTCDate(0);

  const offset = (firstDate.getUTCDay() - WEEK_START + 7) % 7;
  const cellCount = Math.ceil((offset + nextMonth.getUTCDate()) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) =>
    addDays(firstDay, index - offset),
  ).filter((date) => isSupportedDateKey(date));
}

function isSupportedDateKey(date: string) {
  return /^\d{4}-/.test(date) && date >= MIN_DATE && date <= MAX_DATE;
}

export const WEEKDAY_LABELS = getWeekDays('2026-11-16', '2026-11-16').map(
  (day) => day.dayName,
);
