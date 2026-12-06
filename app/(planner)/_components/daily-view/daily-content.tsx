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

  return (
    <div className='space-y-3'>
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <div className='space-y-1'>
          <div className='flex items-start gap-2'>
            <h2 className='font-heading max-sm:text-sm'>Your tasks</h2>

            <Badge
              variant='secondary'
              className='bg-muted min-w-5 px-1.5 py-0.5 tabular-nums max-sm:-mt-0.5'
              aria-label={`${plan.tasks.length} scheduled tasks`}
            >
              {plan.tasks.length}
            </Badge>
          </div>
        </div>

        {categories.length > 0 && (
          <TaskDialog
            key={plan.date}
            categories={categories}
            timezone={timezone}
            date={plan.date}
          />
        )}
      </div>

      {taskRows.length > 0 ? (
        taskRows
      ) : (
        <div className='text-muted-foreground space-y-1 py-4 text-center text-sm'>
          <p>No tasks scheduled for this day.</p>

          {categories.length === 0 && (
            <p>Add a category in Planner settings to start scheduling.</p>
          )}
        </div>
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
