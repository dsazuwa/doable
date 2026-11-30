import type { CategorySummary, DailySummaryData } from '@/lib/daily-summary';
import { formatDuration } from '@/lib/time';

export default function DayStats({ summary }: { summary: DailySummaryData }) {
  const { rows, plannedMinutes, completedMinutes, targetMinutes } = summary;
  const scale = Math.max(targetMinutes ?? 0, plannedMinutes, 1);
  const legendRows = rows.filter(
    (row) => row.plannedMinutes > 0 || row.completedMinutes > 0,
  );

  return (
    <div className='py-planner space-y-3'>
      <CategoryBar
        label='Completed'
        total={completedMinutes}
        scale={scale}
        rows={rows}
        minutesKey='completedMinutes'
      />

      <CategoryBar
        label='Planned'
        total={plannedMinutes}
        scale={scale}
        rows={rows}
        minutesKey='plannedMinutes'
      />

      {legendRows.length > 0 && (
        <ul aria-label='Categories' className='flex flex-wrap gap-x-4 gap-y-2'>
          {legendRows.map(({ category, plannedMinutes, completedMinutes }) => (
            <li
              key={category.id}
              className='text-muted-foreground flex items-center gap-2 text-xs'
            >
              <span
                aria-hidden='true'
                className='size-2.5 shrink-0 rounded-full'
                style={{ backgroundColor: `var(--task-${category.color})` }}
              />
              {category.name}
              <span className='sr-only'>
                , {formatDuration(plannedMinutes)} planned,{' '}
                {formatDuration(completedMinutes)} completed
              </span>
            </li>
          ))}
        </ul>
      )}

      {targetMinutes === undefined && (
        <p className='text-muted-foreground text-xs'>No target set</p>
      )}
    </div>
  );
}

type CategoryBarProps = {
  label: string;
  total: number;
  scale: number;
  rows: CategorySummary[];
  minutesKey: 'plannedMinutes' | 'completedMinutes';
};

function CategoryBar({
  label,
  total,
  scale,
  rows,
  minutesKey,
}: CategoryBarProps) {
  return (
    <div className='grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 text-xs md:text-sm'>
      <span className='font-medium'>{label}</span>

      <div
        aria-hidden='true'
        className='bg-muted flex h-2 overflow-hidden rounded-full'
      >
        {rows.map(({ category, [minutesKey]: minutes }) => (
          <span
            key={category.id}
            className='h-full shrink-0'
            style={{
              width: `${(minutes / scale) * 100}%`,
              backgroundColor: `var(--task-${category.color})`,
            }}
          />
        ))}
      </div>

      <span className='w-16 text-right tabular-nums'>
        {formatDuration(total)}
      </span>
    </div>
  );
}
