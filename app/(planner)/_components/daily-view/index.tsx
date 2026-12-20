import { Button } from '@/components/ui/button';
import { getDailySummary } from '@/lib/daily-summary';
import type { DailyScheduleResult } from '@/lib/supabase/queries';
import LoadError from '../load-error';
import { DayContentSkeleton } from '../planner-skeleton';
import {
  usePlannerDefaults,
  usePlannerDefaultsDialog,
} from '../planner-defaults-provider';

import DailyContent from './daily-content';
import DayPicker from './day-picker';
import DayStats from './day-stats';

type DailyViewProps = {
  selectedDate: string;
  today: string;
  minDate: string;
  scheduleResult: DailyScheduleResult | undefined;
  isLoading?: boolean;
  onRetry: () => void;
  onSelectDate: (date: string) => void;
};

export default function DailyView({
  selectedDate,
  today,
  minDate,
  onSelectDate,
  onRetry,
  scheduleResult,
  isLoading = false,
}: DailyViewProps) {
  const { data: schedule, error: scheduleError } = scheduleResult ?? {};
  const defaultsResult = usePlannerDefaults();
  const defaults = 'data' in defaultsResult ? defaultsResult.data : undefined;
  const savedPlan = schedule?.plan;
  const settings = savedPlan ?? defaults;
  const categories =
    defaults?.categories.filter(({ archived }) => !archived) ?? [];
  const loadError =
    scheduleError ?? (savedPlan ? undefined : defaultsResult.error);

  if (!isLoading && !loadError && !settings) return <PlannerSetup />;

  let content;
  if (isLoading) {
    content = <DayContentSkeleton />;
  } else if (loadError) {
    content = <LoadError message={loadError} onRetry={onRetry} />;
  } else if (settings) {
    const plan = {
      date: selectedDate,
      targetMinutes: settings.targetMinutes,
      tasks: schedule?.tasks ?? [],
    };

    content = (
      <>
        <DayStats summary={getDailySummary(plan, categories)} />

        <DailyContent
          plan={plan}
          categories={categories}
          timezone={settings.timezone}
        />
      </>
    );
  }

  return (
    <>
      <DayPicker
        selectedDate={selectedDate}
        today={today}
        onSelect={onSelectDate}
        minDate={minDate}
      />

      {content}
    </>
  );
}

function PlannerSetup() {
  const { setDialogOpen } = usePlannerDefaultsDialog();

  return (
    <section className='space-y-3 lg:space-y-2'>
      <h1 className='font-heading text-base font-medium sm:text-xl'>
        Set up your planner
      </h1>

      <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
        <p className='text-muted-foreground text-sm leading-relaxed'>
          Choose your categories and how much time you want to plan each day.
        </p>

        <Button
          type='button'
          className='h-11 w-full lg:w-auto lg:px-10'
          onClick={() => setDialogOpen(true)}
        >
          Choose defaults
        </Button>
      </div>
    </section>
  );
}
