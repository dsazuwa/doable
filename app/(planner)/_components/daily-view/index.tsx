import { getDailySummary } from '@/lib/daily-summary';
import { addDays, MIN_DATE } from '@/lib/dates';
import type { DailyPlanSnapshot, Task } from '@/lib/types';
import DateToolbar from '../date-navigation/date-toolbar';
import DayPicker from '../date-navigation/day-picker';
import LoadError from '../load-error';
import { usePlannerDefaults } from '../planner-defaults-provider';

import DailyContent from './daily-content';
import DayStats from './day-stats';
import WeekBar from './week-bar';

export default function DailyView({
  selectedDate,
  today,
  onSelectDate,
  onRetry,
  schedule,
  scheduleError,
}: {
  selectedDate: string;
  today: string;
  schedule: { plan: DailyPlanSnapshot | undefined; tasks: Task[] } | undefined;
  scheduleError: string | undefined;
  onRetry: () => void;
  onSelectDate: (date: string) => void;
}) {
  const { error: defaultsError, ...result } = usePlannerDefaults();
  const defaults = 'data' in result ? result.data : undefined;
  const savedPlan = schedule?.plan;
  const loadError = scheduleError ?? (savedPlan ? undefined : defaultsError);
  const needsSetup = !loadError && !savedPlan && !defaults;
  const categories = savedPlan?.categories ?? defaults?.categories ?? [];
  const plan = {
    date: selectedDate,
    targetMinutes: savedPlan?.targetMinutes ?? defaults?.targetMinutes,
    tasks: schedule?.tasks ?? [],
  };
  const summary = getDailySummary(plan, categories);

  return (
    <>
      <DateToolbar
        period='day'
        previousDisabled={selectedDate <= MIN_DATE}
        onPrevious={() => onSelectDate(addDays(selectedDate, -1))}
        nextDisabled={selectedDate === '9999-12-31'}
        onNext={() => onSelectDate(addDays(selectedDate, 1))}
        onReset={() => onSelectDate(today)}
        resetDisabled={selectedDate === today}
      >
        <DayPicker
          selectedDate={selectedDate}
          today={today}
          onSelect={onSelectDate}
          minDate={MIN_DATE}
        />
      </DateToolbar>

      <WeekBar
        selectedDate={selectedDate}
        today={today}
        onSelectDate={onSelectDate}
        minDate={MIN_DATE}
      />

      {loadError ? (
        <LoadError message={loadError} onRetry={onRetry} />
      ) : (
        <>
          <DayStats summary={summary} />

          <DailyContent
            plan={plan}
            categories={categories}
            summary={summary}
            needsSetup={needsSetup}
            timezone={savedPlan?.timezone ?? defaults?.timezone}
          />
        </>
      )}
    </>
  );
}
