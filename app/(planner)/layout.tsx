import { cookies } from 'next/headers';

import { getPlannerDefaultsAction } from '@/app/actions/planner-defaults';
import {
  BROWSER_TIME_ZONE_COOKIE,
  getDateKey,
  resolvePlannerTimezone,
} from '@/lib/dates';

import AppBar from './_components/layout/app-bar';
import Footer from './_components/layout/footer';

import { PlannerDefaultsProvider } from './_components/planner-defaults-provider';

export default async function PlannerLayout({ children }: LayoutProps<'/'>) {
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
