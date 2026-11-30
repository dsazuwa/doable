import { useId, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const timeZoneNames = [
  'Etc/UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Mexico_City',
  'America/Bogota',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Istanbul',
  'Africa/Lagos',
  'Africa/Cairo',
  'Africa/Nairobi',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Karachi',
  'Asia/Kolkata',
  'Asia/Dhaka',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Perth',
  'Australia/Sydney',
  'Pacific/Auckland',
];

function formatTimeZone(value: string, referenceTime: Date) {
  try {
    const offset = new Intl.DateTimeFormat('en-US', {
      timeZone: value,
      timeZoneName: 'shortOffset',
    })
      .formatToParts(referenceTime)
      .find((part) => part.type === 'timeZoneName')
      ?.value.replace('-', '−');
    const city = value.slice(value.lastIndexOf('/') + 1).replaceAll('_', ' ');

    return {
      value,
      label: offset ? `(${offset}) ${city}` : city,
    };
  } catch (error) {
    if (error instanceof RangeError) return;

    throw error;
  }
}

type TimezoneFieldProps = {
  timezone: string;
  browserTimezone: string;
  referenceTime: Date;
  onChange: (timezone: string) => void;
};

export function TimezoneField({
  timezone,
  browserTimezone,
  referenceTime,
  onChange,
}: TimezoneFieldProps) {
  const id = useId();

  const timeZones = useMemo(
    () =>
      timeZoneNames
        .map((name) => formatTimeZone(name, referenceTime))
        .filter((option) => option !== undefined),
    [referenceTime],
  );

  const timezoneOptions =
    !timezone || timeZones.some(({ value }) => value === timezone)
      ? timeZones
      : [...timeZones, formatTimeZone(timezone, referenceTime)].filter(
          (option) => option !== undefined,
        );

  return (
    <Field className='gap-2'>
      <div className='flex flex-wrap items-end justify-between gap-2'>
        <FieldLabel htmlFor={id}>Timezone</FieldLabel>

        <Button
          type='button'
          variant='outline'
          className='max-sm:min-h-10'
          disabled={!browserTimezone || timezone === browserTimezone}
          onClick={() => onChange(browserTimezone)}
        >
          Use current timezone
        </Button>
      </div>

      <Select
        name='timezone'
        required
        items={timezoneOptions}
        value={timezone || undefined}
        onValueChange={(value) => {
          if (value !== null) {
            onChange(value);
          }
        }}
      >
        <SelectTrigger
          id={id}
          className='border-input dark:bg-input/30 w-full min-w-0 px-3'
        >
          <SelectValue placeholder='Select a timezone' />
        </SelectTrigger>

        <SelectContent align='start' alignItemWithTrigger={false}>
          {timezoneOptions.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
