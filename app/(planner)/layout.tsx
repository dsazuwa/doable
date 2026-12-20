import { cookies } from 'next/headers';
import { Suspense, type ReactNode } from 'react';

import { getPlannerDefaultsAction } from '@/app/actions/planner-defaults';
import {
  BROWSER_TIME_ZONE_COOKIE,
  getDateKey,
  resolvePlannerTimezone,
} from '@/lib/dates';

import AppBar from './_components/layout/app-bar';
import Footer from './_components/layout/footer';

import { PlannerDefaultsProvider } from './_components/planner-defaults-provider';
import PlannerSkeleton from './_components/planner-skeleton';

export default function PlannerLayout({ children }: LayoutProps<'/'>) {
  return (
    <Suspense fallback={<PlannerLayoutSkeleton />}>
      <PlannerLayoutContent>{children}</PlannerLayoutContent>
    </Suspense>
  );
}

async function PlannerLayoutContent({ children }: { children: ReactNode }) {
  const [defaultsResult, cookieStore] = await Promise.all([
    getPlannerDefaultsAction(),
    cookies(),
  ]);

  const timezone = resolvePlannerTimezone(
    'data' in defaultsResult ? defaultsResult.data?.timezone : undefined,
    cookieStore.get(BROWSER_TIME_ZONE_COOKIE)?.value,
  );

  const currentMonth = getDateKey(new Date(), timezone).slice(0, 7);

  return (
    <PlannerDefaultsProvider result={defaultsResult}>
      <AppBar currentMonth={currentMonth} />

      <main className='flex flex-1 flex-col'>
        <div className='gap-planner pt-planner container mx-auto flex h-full flex-1 flex-col px-4'>
          {children}
        </div>
      </main>

      <Footer />
    </PlannerDefaultsProvider>
  );
}

function PlannerLayoutSkeleton() {
  return (
    <>
      <header aria-hidden='true' className='border-border border-b p-3 sm:p-4'>
        <div className='container mx-auto flex h-8 items-center justify-between gap-4'>
          <div className='bg-muted h-6 w-24 rounded motion-safe:animate-pulse' />

          <div className='bg-muted h-8 w-36 rounded motion-safe:animate-pulse' />
        </div>
      </header>

      <main className='flex flex-1 flex-col'>
        <div className='gap-planner pt-planner container mx-auto flex h-full flex-1 flex-col px-4'>
          <PlannerSkeleton />
        </div>
      </main>

      <Footer />
    </>
  );
}
