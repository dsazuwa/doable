'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { DailyScheduleResult } from '@/lib/supabase/queries';
import type { PlanSummaryByMonth } from '@/lib/types';
import CalendarView from './calendar-view';
import DailyView from './daily-view';

type PlannerViewsProps = {
  today: string;
  minDate: string;
  selectedDate: string;
  selectedMonth: string | undefined;
  dailySchedule: DailyScheduleResult | undefined;
  calendarSummary: PlanSummaryByMonth | undefined;
};

export default function PlannerViews({
  today,
  minDate,
  selectedDate,
  selectedMonth,
  calendarSummary,
  dailySchedule,
}: PlannerViewsProps) {
  const router = useRouter();
  const [lastOpenedDay, setLastOpenedDay] = useState(
    selectedMonth ? undefined : selectedDate,
  );

  if (!selectedMonth && selectedDate !== lastOpenedDay) {
    setLastOpenedDay(selectedDate);
  }

  function selectDate(date: string) {
    return router.push(date === today ? '/' : `/?date=${date}`, {
      scroll: false,
    });
  }

  function selectMonth(month: string) {
    return router.push(`/?month=${month}`, { scroll: false });
  }

  return (
    <div className='gap-planner flex w-full flex-1 flex-col pb-planner'>
      {selectedMonth ? (
        <CalendarView
          month={selectedMonth}
          today={today}
          minDate={minDate}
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
            minDate={minDate}
            scheduleResult={dailySchedule}
            onSelectDate={selectDate}
            onRetry={() => router.refresh()}
          />
        )
      )}
    </div>
  );
}
