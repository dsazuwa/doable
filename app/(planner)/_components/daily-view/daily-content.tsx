import CalendarDays from 'lucide-react/icons/calendar-days';
import Coffee from 'lucide-react/icons/coffee';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { formatDuration } from '@/lib/time';
import type { DailyPlan, TaskCategory } from '@/lib/types';
import TaskCard from './task-card';
import { TaskDialog } from './task-dialog';

type DailyContentProps = {
  plan: DailyPlan;
  categories: TaskCategory[];
  timezone: string;
};

export default function DailyContent({
  plan,
  categories,
  timezone,
}: DailyContentProps) {
  let scheduledUntil: number | undefined;
  const taskRows: ReactNode[] = [];

  for (const task of plan.tasks) {
    const startMinutes = task.startOffsetMinutes;

    const gapMinutes =
      scheduledUntil === undefined ? 0 : startMinutes - scheduledUntil;

    const endMinutes = startMinutes + task.durationMinutes;
    scheduledUntil = Math.max(scheduledUntil ?? endMinutes, endMinutes);

    taskRows.push(
      <div key={task.id} className='space-y-3'>
        {gapMinutes > 0 && <BreakRow durationMinutes={gapMinutes} />}

        <TaskCard
          task={task}
          categories={categories}
          timezone={timezone}
          date={plan.date}
        />
      </div>,
    );
  }

  const isEmpty = taskRows.length === 0;

  return (
    <div className='space-y-3'>
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <div className='space-y-1'>
          <div className='flex items-start gap-2'>
            <h2 className='text-section-title'>Your tasks</h2>

            <Badge
              variant='secondary'
              className='bg-muted min-w-5 px-1.5 py-0.5 tabular-nums'
              aria-label={`${plan.tasks.length} scheduled tasks`}
            >
              {plan.tasks.length}
            </Badge>
          </div>
        </div>

        {!isEmpty && categories.length > 0 && (
          <TaskDialog
            key={plan.date}
            categories={categories}
            timezone={timezone}
            date={plan.date}
          />
        )}
      </div>

      {isEmpty ? (
        <EmptySchedule
          date={plan.date}
          categories={categories}
          timezone={timezone}
        />
      ) : (
        taskRows
      )}
    </div>
  );
}

type EmptyScheduleProps = {
  date: string;
  categories: TaskCategory[];
  timezone: string;
};

function EmptySchedule({ date, categories, timezone }: EmptyScheduleProps) {
  const canAddTask = categories.length > 0;

  return (
    <div className='flex flex-col items-center gap-3 px-4 py-6 text-center text-sm'>
      <CalendarDays
        className='text-muted-foreground size-6'
        aria-hidden='true'
      />

      <div className='space-y-1'>
        <h3 className='text-lg font-medium sm:text-xl'>
          No tasks scheduled for this day
        </h3>

        <p className='text-muted-foreground text-sm'>
          {canAddTask
            ? 'Plan a task or enjoy the free time.'
            : 'Add a category in Planner settings to start scheduling.'}
        </p>
      </div>

      {canAddTask && (
        <TaskDialog
          key={date}
          categories={categories}
          timezone={timezone}
          date={date}
          addButtonVariant='default'
        />
      )}
    </div>
  );
}

function BreakRow({ durationMinutes }: { durationMinutes: number }) {
  return (
    <div className='text-muted-foreground flex items-center gap-2 py-1 text-xs'>
      <span className='bg-border h-px flex-1' aria-hidden='true' />

      <Coffee className='size-3 shrink-0' aria-hidden='true' />

      <span className='shrink-0'>
        {formatDuration(durationMinutes, { hoursAndMinutes: true })} break
      </span>

      <span className='bg-border h-px flex-1' aria-hidden='true' />
    </div>
  );
}
