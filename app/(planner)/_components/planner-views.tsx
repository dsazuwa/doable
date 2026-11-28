'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { getDailySchedule } from '@/lib/supabase/queries';
import type { PlanSummaryByMonth } from '@/lib/types';
import CalendarView from './calendar-view';
import DailyView from './daily-view';

export default function PlannerViews({
  today,
  selectedDate,
  selectedMonth,
  calendarSummary,
  dailySchedule,
}: {
  today: string;
  selectedDate: string;
  selectedMonth: string | undefined;
  dailySchedule: Awaited<ReturnType<typeof getDailySchedule>> | undefined;
  calendarSummary: PlanSummaryByMonth | undefined;
}) {
  const router = useRouter();
  const [lastOpenedDay, setLastOpenedDay] = useState(
    selectedMonth ? undefined : selectedDate,
  );

  if (!selectedMonth && selectedDate !== lastOpenedDay)
    setLastOpenedDay(selectedDate);

  const selectDate = (date: string) =>
    router.push(date === today ? '/' : `/?date=${date}`, { scroll: false });

  const selectMonth = (month: string) =>
    router.push(`/?month=${month}`, { scroll: false });

  return (
    <div className='gap-planner flex w-full flex-1 flex-col'>
      {selectedMonth ? (
        <CalendarView
          month={selectedMonth}
          today={today}
          lastOpenedDay={lastOpenedDay}
          summary={calendarSummary}
          onSelectMonth={selectMonth}
          onSelectDate={selectDate}
          onRetry={() => router.refresh()}
        />
      ) : (
        dailySchedule && (
          <DailyView
            selectedDate={selectedDate}
            today={today}
            schedule={dailySchedule.data}
            scheduleError={dailySchedule.error}
            onSelectDate={selectDate}
            onRetry={() => router.refresh()}
          />
        )
      )}
    </div>
  );
}
