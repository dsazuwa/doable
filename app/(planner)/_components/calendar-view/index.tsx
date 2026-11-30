import Check from 'lucide-react/icons/check';

import { MAX_MONTH, parseDateKey } from '@/lib/dates';
import type { PlanSummaryByMonth } from '@/lib/types';
import DateToolbar from '../date-navigation/date-toolbar';
import MonthPicker from '../date-navigation/month-picker';
import LoadError from '../load-error';
import CalendarPanel from './calendar-panel';

type CalendarViewProps = {
  month: string;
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
}: CalendarViewProps) {
  function changeMonth(offset: number) {
    const date = parseDateKey(`${month}-01`);
    date.setUTCMonth(date.getUTCMonth() + offset);
    onSelectMonth(date.toISOString().slice(0, 7));
  }

  return (
    <>
      <DateToolbar
        period='month'
        previousDisabled={month === minDate.slice(0, 7)}
        onPrevious={() => changeMonth(-1)}
        nextDisabled={month === MAX_MONTH}
        onNext={() => changeMonth(1)}
        onReset={() => onSelectMonth(today.slice(0, 7))}
        resetDisabled={month === today.slice(0, 7)}
      >
        <MonthPicker month={month} onSelect={onSelectMonth} minDate={minDate} />
      </DateToolbar>

      {summary ? (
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
            lastOpenedDay={lastOpenedDay}
            minDate={minDate}
            onSelectDate={onSelectDate}
          />
        </>
      ) : (
        <LoadError
          message='Unable to load the selected month.'
          onRetry={onRetry}
        />
      )}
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
