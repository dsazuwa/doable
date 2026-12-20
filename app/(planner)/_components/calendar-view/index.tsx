import Check from 'lucide-react/icons/check';

import type { PlanSummaryByMonth } from '@/lib/types';
import LoadError from '../load-error';
import { MonthContentSkeleton } from '../planner-skeleton';
import CalendarPanel from './calendar-panel';
import MonthPicker from './month-picker';

type CalendarViewProps = {
  month: string;
  isLoading?: boolean;
  today: string;
  minDate: string;
  lastOpenedDay: string | undefined;
  summary: PlanSummaryByMonth | undefined;
  onSelectMonth: (month: string) => void;
  onSelectDate: (date: string) => void;
  onRetry: () => void;
};

export default function CalendarView({
  month,
  today,
  minDate,
  lastOpenedDay,
  summary,
  onSelectMonth,
  onSelectDate,
  onRetry,
  isLoading = false,
}: CalendarViewProps) {
  let content;
  if (isLoading) {
    content = <MonthContentSkeleton />;
  } else if (summary) {
    content = (
      <>
        <MonthStats
          daysPlanned={summary.daysPlanned}
          targetsMet={summary.targetsMet}
          completedTasks={summary.completedTasks}
        />

        <CalendarLegend />

        <CalendarPanel
          month={month}
          daySummaries={summary.daySummaries}
          today={today}
          selectedDate={lastOpenedDay}
          minDate={minDate}
          onSelectDate={onSelectDate}
        />
      </>
    );
  } else {
    content = (
      <LoadError
        message='Unable to load the selected month.'
        onRetry={onRetry}
      />
    );
  }

  return (
    <>
      <MonthPicker
        month={month}
        today={today}
        onSelect={onSelectMonth}
        minDate={minDate}
      />

      {content}
    </>
  );
}

function MonthStats({
  daysPlanned,
  targetsMet,
  completedTasks,
}: Omit<PlanSummaryByMonth, 'daySummaries'>) {
  const stats = [
    {
      count: daysPlanned,
      label: daysPlanned === 1 ? 'day planned' : 'days planned',
    },
    { count: targetsMet, label: targetsMet === 1 ? 'goal met' : 'goals met' },
    {
      count: completedTasks,
      label: completedTasks === 1 ? 'task completed' : 'tasks completed',
    },
  ];

  return (
    <div className='w-full overflow-hidden'>
      <ul
        aria-label='Month stats'
        className='text-muted-foreground -ml-3.25 flex flex-wrap items-center gap-y-2 text-sm'
      >
        {stats.map(({ count, label }) => (
          <li key={label} className='border-l px-3'>
            <strong className='text-foreground font-semibold tabular-nums'>
              {count}
            </strong>{' '}
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CalendarLegend() {
  return (
    <div className='text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 text-xs'>
      <span className='inline-flex items-center gap-2'>
        <span
          className='bg-primary size-1.5 shrink-0 rounded-full'
          aria-hidden='true'
        />
        Planned day
      </span>

      <span className='inline-flex items-center gap-2'>
        <Check className='text-primary size-3 shrink-0' aria-hidden='true' />
        Daily target met
      </span>

      <span className='w-full sm:ml-auto sm:w-auto' role='status'>
        Select a date to open its plan.
      </span>
    </div>
  );
}
