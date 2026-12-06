import ChevronLeft from 'lucide-react/icons/chevron-left';
import ChevronRight from 'lucide-react/icons/chevron-right';

import { getWeekDays } from '@/lib/dates';
import { Button } from '@/components/ui/button';
import { TooltipButton } from '@/components/ui/tooltip-button';
import { cn } from '@/lib/utils';

type WeekBarProps = {
  today: string;
  minDate: string;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  previousDisabled: boolean;
  onPrevious: () => void;
  nextDisabled: boolean;
  onNext: () => void;
};

export default function WeekBar({
  today,
  minDate,
  selectedDate,
  onSelectDate,
  previousDisabled,
  onPrevious,
  nextDisabled,
  onNext,
}: WeekBarProps) {
  const days = getWeekDays(selectedDate, today);

  return (
    <nav
      aria-label='Days this week'
      className='grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 sm:gap-2 md:col-span-7'
    >
      <TooltipButton
        type='button'
        variant='ghost'
        size='icon'
        aria-label='Previous day'
        tooltip='Previous day'
        disabled={previousDisabled}
        onClick={onPrevious}
      >
        <ChevronLeft aria-hidden='true' />
      </TooltipButton>

      <div className='grid grid-cols-7 gap-1 sm:gap-2'>
        {days.map(({ dayName, dayNumber, dateKey, isSelected, isToday }) => (
          <Button
            key={dateKey}
            type='button'
            onClick={() => onSelectDate(dateKey)}
            disabled={dateKey < minDate}
            variant={isSelected ? 'default' : 'outline'}
            aria-current={isSelected ? 'date' : undefined}
            className={cn(
              'relative min-h-12 min-w-0 flex-col gap-0.5 px-0 tabular-nums sm:min-h-14 md:min-h-16',
              !isSelected && 'text-muted-foreground hover:text-foreground',
            )}
          >
            <span className='text-xxs font-medium'>{dayName}</span>

            <strong className='text-xs leading-none font-bold md:text-sm'>
              {dayNumber}
            </strong>

            {isToday && (
              <span
                aria-hidden='true'
                className={cn(
                  'absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full md:bottom-1.25',
                  isSelected ? 'bg-primary-foreground' : 'bg-primary',
                )}
              />
            )}
          </Button>
        ))}
      </div>

      <TooltipButton
        type='button'
        variant='ghost'
        size='icon'
        aria-label='Next day'
        tooltip='Next day'
        disabled={nextDisabled}
        onClick={onNext}
      >
        <ChevronRight aria-hidden='true' />
      </TooltipButton>
    </nav>
  );
}
