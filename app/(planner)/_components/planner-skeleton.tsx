export default function PlannerSkeleton() {
  return (
    <div
      role='status'
      className='gap-planner pb-planner flex w-full flex-1 flex-col'
    >
      <span className='sr-only'>Loading planner…</span>

      <div
        aria-hidden='true'
        className='gap-planner flex flex-col motion-safe:animate-pulse'
      >
        <div className='flex items-center justify-between gap-4'>
          <div className='bg-muted h-9 w-44 rounded-lg' />

          <div className='bg-muted h-9 w-24 rounded-lg' />
        </div>
        <DailyPlaceholders />
      </div>
    </div>
  );
}

function DailyPlaceholders() {
  return (
    <>
      <div className='space-y-5'>
        <div className='bg-muted h-4 w-3/4 rounded' />

        <div className='bg-muted h-4 w-full rounded' />

        <div className='bg-muted h-4 w-1/2 rounded' />
      </div>

      <div className='flex items-center justify-between gap-4'>
        <div className='bg-muted h-8 w-28 rounded-lg' />

        <div className='bg-muted h-8 w-27 rounded-lg' />
      </div>

      <div className='space-y-4'>
        {['first', 'second', 'third'].map((row) => (
          <div
            key={row}
            className='border-border space-y-3 rounded-xl border p-5'
          >
            <div className='bg-muted h-3 w-20 rounded' />

            <div className='bg-muted h-5 w-2/3 rounded' />

            <div className='bg-muted h-3 w-28 rounded' />
          </div>
        ))}
      </div>
    </>
  );
}

export function DayContentSkeleton() {
  return (
    <div role='status' className='gap-planner flex flex-col'>
      <span className='sr-only'>Loading day…</span>

      <div
        aria-hidden='true'
        className='gap-planner flex flex-col motion-safe:animate-pulse'
      >
        <DailyPlaceholders />
      </div>
    </div>
  );
}

export function MonthContentSkeleton() {
  return (
    <div role='status' className='gap-planner flex flex-col'>
      <span className='sr-only'>Loading month…</span>

      <div
        aria-hidden='true'
        className='gap-planner flex flex-col motion-safe:animate-pulse'
      >
        <div className='bg-muted h-5 w-2/3 rounded' />

        <div className='bg-muted h-4 w-1/2 rounded' />

        <div className='border-border divide-border divide-y rounded-lg border'>
          {['first', 'second', 'third', 'fourth', 'fifth'].map((week) => (
            <div key={week} className='divide-border grid grid-cols-7 divide-x'>
              {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                <div key={day} className='min-h-24 p-2 sm:min-h-36 sm:p-4'>
                  <div className='bg-muted size-5 rounded' />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
