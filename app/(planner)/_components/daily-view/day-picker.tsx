import { enGB } from 'date-fns/locale/en-GB';
import CalendarDays from 'lucide-react/icons/calendar-days';
import { useState } from 'react';
import { TZDate } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { TooltipButton } from '@/components/ui/tooltip-button';
import { addDays, formatDate, MAX_DATE, parseDateKey } from '@/lib/dates';
import WeekBar from './week-bar';

// Date keys already represent planner days. UTC preserves their calendar dates
// when the picker renders them and converts selections back to date keys.
function calendarDate(date: string) {
  return new TZDate(parseDateKey(date).getTime(), 'UTC');
}

type DayPickerProps = {
  today: string;
  minDate: string;
  selectedDate: string;
  onSelect: (date: string) => void;
};

export default function DayPicker({
  today,
  minDate,
  selectedDate,
  onSelect,
}: DayPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className='gap-2 grid w-full md:grid-cols-12 md:gap-2'>
      <div className='flex w-full flex-wrap items-center gap-2 md:col-span-5'>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <TooltipButton
                variant='ghost'
                size='icon'
                tooltip='Choose date'
                aria-label={`Choose date, ${formatDate(selectedDate)}`}
              >
                <CalendarDays className='size-4.5' aria-hidden='true' />
              </TooltipButton>
            }
          />

          <PopoverContent
            sideOffset={8}
            className='max-w-[calc(100vw-2rem)] gap-0'
          >
            <Calendar
              mode='single'
              autoFocus
              captionLayout='label'
              locale={enGB}
              timeZone='UTC'
              defaultMonth={calendarDate(selectedDate)}
              startMonth={calendarDate(minDate)}
              endMonth={calendarDate(MAX_DATE)}
              today={calendarDate(today)}
              selected={calendarDate(selectedDate)}
              disabled={{
                before: calendarDate(minDate),
                after: calendarDate(MAX_DATE),
              }}
              onSelect={(day) => {
                if (!day) return;

                onSelect(day.toISOString().slice(0, 10));
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>

        <h1 className='font-heading text-base font-medium tabular-nums max-md:flex-1 sm:text-xl md:mr-2'>
          <time dateTime={selectedDate} aria-live='polite'>
            {formatDate(selectedDate, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }).replace(',', '')}
          </time>
        </h1>

        <Button
          type='button'
          variant='outline'
          className='text-xs sm:text-sm'
          onClick={() => onSelect(today)}
          disabled={selectedDate === today}
        >
          Today
        </Button>
      </div>

      <WeekBar
        today={today}
        minDate={minDate}
        selectedDate={selectedDate}
        onSelectDate={onSelect}
        previousDisabled={selectedDate <= minDate}
        onPrevious={() => onSelect(addDays(selectedDate, -1))}
        nextDisabled={selectedDate === MAX_DATE}
        onNext={() => onSelect(addDays(selectedDate, 1))}
      />
    </div>
  );
}
