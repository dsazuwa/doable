'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useOptimistic, useState, useTransition } from 'react';

import type { DailyScheduleResult } from '@/lib/supabase/queries';
import type { PlanSummaryByMonth } from '@/lib/types';
import { DayContentSkeleton, MonthContentSkeleton } from './planner-skeleton';

const CalendarView = dynamic(() => import('./calendar-view'), {
  loading: MonthContentSkeleton,
});
const DailyView = dynamic(() => import('./daily-view'), {
  loading: DayContentSkeleton,
});

type PlannerDestination = {
  date: string;
  month: string | undefined;
};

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
  const [isPending, startTransition] = useTransition();
  const [destination, setDestination] = useOptimistic<PlannerDestination>({
    date: selectedDate,
    month: selectedMonth,
  });
  const [lastOpenedDay, setLastOpenedDay] = useState(
    selectedMonth ? undefined : selectedDate,
  );

  if (!selectedMonth && selectedDate !== lastOpenedDay) {
    setLastOpenedDay(selectedDate);
  }

  function selectDate(date: string) {
    if (!destination.month && date === destination.date) return;

    startTransition(() => {
      setDestination({ date, month: undefined });
      router.push(date === today ? '/' : `/?date=${date}`, {
        scroll: false,
      });
    });
  }

  function selectMonth(month: string) {
    if (month === destination.month) return;

    startTransition(() => {
      setDestination({ date: destination.date, month });
      router.push(`/?month=${month}`, { scroll: false });
    });
  }

  return (
    <div className='gap-planner pb-planner flex w-full flex-1 flex-col'>
      {destination.month ? (
        <CalendarView
          month={destination.month}
          today={today}
          minDate={minDate}
          lastOpenedDay={lastOpenedDay}
          summary={calendarSummary}
          isLoading={isPending}
          onSelectMonth={selectMonth}
          onSelectDate={selectDate}
          onRetry={() => router.refresh()}
        />
      ) : (
        (dailySchedule || isPending) && (
          <DailyView
            selectedDate={destination.date}
            today={today}
            minDate={minDate}
            scheduleResult={dailySchedule}
            isLoading={isPending}
            onSelectDate={selectDate}
            onRetry={() => router.refresh()}
          />
        )
      )}
    </div>
  );
}
