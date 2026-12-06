'use client';

import CalendarDays from 'lucide-react/icons/calendar-days';
import ListTodo from 'lucide-react/icons/list-todo';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { buttonVariants } from '@/components/ui/button';
import { isDateKey, isMonthKey } from '@/lib/dates';

type PlannerNavProps = { currentMonth: string };

export default function PlannerNav({ currentMonth }: PlannerNavProps) {
  const searchParams = useSearchParams();
  const date = searchParams.get('date');
  const month = searchParams.get('month');
  const isCalendar = !searchParams.has('date') && isMonthKey(month);
  const views = [
    {
      label: 'Daily',
      icon: ListTodo,
      active: !isCalendar,
      href: isDateKey(date) ? `/?date=${date}` : '/',
    },
    {
      label: 'Calendar',
      icon: CalendarDays,
      active: isCalendar,
      href: `/?month=${isCalendar ? month : currentMonth}`,
    },
  ];

  return (
    <nav aria-label='Planner views' className='flex flex-row gap-1'>
      {views.map(({ label, icon: Icon, active, href }) => (
        <Link
          key={label}
          href={href}
          scroll={false}
          prefetch={false}
          aria-current={active ? 'page' : undefined}
          onNavigate={(event) => {
            if (active) {
              event.preventDefault();
            }
          }}
          className={buttonVariants({
            variant: active ? 'secondary' : 'ghost',
            className:
              'text-xs sm:text-sm aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary',
          })}
        >
          <Icon aria-hidden='true' />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
