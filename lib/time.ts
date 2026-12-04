const QUARTER_FRACTIONS: Record<number, string> = {
  15: '¼',
  30: '½',
  45: '¾',
};

type DurationFormatOptions = {
  hoursAndMinutes?: boolean;
  includeUnit?: boolean;
};

export function formatDuration(
  minutes: number,
  options: boolean | DurationFormatOptions = true,
): string {
  const { hoursAndMinutes = false, includeUnit = true } =
    typeof options === 'boolean' ? { includeUnit: options } : options;
  const totalMinutes = Math.round(minutes);
  const suffix = includeUnit ? 'h' : '';
  if (totalMinutes <= 0) {
    return hoursAndMinutes && includeUnit ? '0m' : `0${suffix}`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const remainder = totalMinutes % 60;

  if (hoursAndMinutes) {
    const minuteUnit = includeUnit ? 'm' : '';

    if (hours === 0) return `${remainder}${minuteUnit}`;
    if (remainder === 0) return `${hours}${suffix}`;

    return `${hours}${suffix} ${remainder}${minuteUnit}`;
  }

  const fraction = QUARTER_FRACTIONS[remainder] ?? '';

  if (hours === 0 && fraction) return `${fraction}${suffix}`;

  if (hours > 0 && (fraction || remainder === 0)) {
    return `${hours}${fraction}${suffix}`;
  }

  if (hours > 0) return `${hours}h ${remainder}m`;

  return `${remainder}m`; // Fallback only if non-15m data ever enters the database
}
