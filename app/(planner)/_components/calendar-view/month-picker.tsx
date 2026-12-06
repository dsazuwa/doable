import ChevronLeft from 'lucide-react/icons/chevron-left';
import ChevronRight from 'lucide-react/icons/chevron-right';

import { Button } from '@/components/ui/button';
import { TooltipButton } from '@/components/ui/tooltip-button';
import { formatMonth, MAX_MONTH, parseDateKey } from '@/lib/dates';

const arrowClassName =
  'disabled:border-border disabled:bg-muted disabled:text-muted-foreground/30 disabled:opacity-100';

type MonthPickerProps = {
  month: string;
  today: string;
  onSelect: (month: string) => void;
  minDate: string;
};

export default function MonthPicker({
  month,
  today,
  onSelect,
  minDate,
}: MonthPickerProps) {
  const minMonth = minDate.slice(0, 7);
  const currentMonth = today.slice(0, 7);

  function changeMonth(offset: number) {
    const date = parseDateKey(`${month}-01`);
    date.setUTCMonth(date.getUTCMonth() + offset);
    onSelect(date.toISOString().slice(0, 7));
  }

  return (
    <div className='flex w-full flex-wrap items-center gap-4 sm:w-auto'>
      <h1 className='font-heading text-base font-medium tabular-nums max-sm:flex-1 sm:text-xl'>
        <time dateTime={month} aria-live='polite'>
          {formatMonth(month)}
        </time>
      </h1>

      <Button
        type='button'
        variant='outline'
        className='text-xs sm:text-sm'
        disabled={month === currentMonth}
        onClick={() => onSelect(currentMonth)}
      >
        This month
      </Button>

      <div className='inline-flex gap-2 sm:ml-auto'>
        <TooltipButton
          type='button'
          variant='outline'
          size='icon'
          className={arrowClassName}
          aria-label='Previous month'
          tooltip='Previous month'
          disabled={month <= minMonth}
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft aria-hidden='true' />
        </TooltipButton>

        <TooltipButton
          type='button'
          variant='outline'
          size='icon'
          className={arrowClassName}
          aria-label='Next month'
          tooltip='Next month'
          disabled={month >= MAX_MONTH}
          onClick={() => changeMonth(1)}
        >
          <ChevronRight aria-hidden='true' />
        </TooltipButton>
      </div>
    </div>
  );
}
