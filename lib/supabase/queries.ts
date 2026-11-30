import type { createClient } from '@/lib/supabase/server';
import type {
  DailyPlanSnapshot,
  PlannerCategory,
  PlannerDefaults,
  PlanSummaryByMonth,
  Task,
  TaskCategory,
} from '@/lib/types';

type CalendarDaySummaryRow = {
  date: string;
  target_minutes: number;
  planned_minutes: number;
  completed_minutes: number;
};

type PlanSummaryByMonthRow = {
  days_planned: number;
  targets_met: number;
  completed_tasks: number;
  days: CalendarDaySummaryRow[];
};

type ScheduledTaskRow = {
  id: string;
  title: string;
  notes: string;
  category: Task['category'];
  start_time: string;
  end_time: string;
  start_offset_minutes: number;
  duration_minutes: number;
  status: Task['status'];
};

type DailyScheduleRow = {
  plan:
    | (Omit<DailyPlanSnapshot, 'targetMinutes'> & { target_minutes: number })
    | null;
  tasks: ScheduledTaskRow[];
};

type PlannerDefaultsRow = {
  timezone: string | null;
  target_minutes: number | null;
  categories: (TaskCategory & { archived: boolean; has_tasks: boolean })[];
};

export async function getPlannerDefaults(
  supabase: ReturnType<typeof createClient>,
) {
  const { data, error } = await supabase
    .schema('daily_focus')
    .rpc('get_planner_defaults')
    .maybeSingle<PlannerDefaultsRow>();

  if (error) return { error };

  const categories: PlannerCategory[] =
    data?.categories.map(({ has_tasks, ...category }) => ({
      ...category,
      hasTasks: has_tasks,
    })) ?? [];

  const defaults: PlannerDefaults | undefined =
    data && data.timezone !== null && data.target_minutes !== null
      ? {
          timezone: data.timezone,
          targetMinutes: data.target_minutes,
          categories: categories
            .filter((category) => !category.archived)
            .map(({ id, name, color, icon }) => ({ id, name, color, icon })),
        }
      : undefined;

  return {
    data: defaults,
    categories,
  };
}

export function changePlannerDefaults(
  supabase: ReturnType<typeof createClient>,
  defaults: PlannerDefaults,
) {
  return supabase.schema('daily_focus').rpc('change_planner_defaults', {
    p_timezone: defaults.timezone,
    p_target_minutes: defaults.targetMinutes,
    p_categories: defaults.categories,
  });
}

export async function getDailySchedule(
  supabase: ReturnType<typeof createClient>,
  date: string,
) {
  const { data, error } = await supabase
    .schema('daily_focus')
    .rpc('get_daily_schedule', { p_date: date })
    .maybeSingle<DailyScheduleRow>();

  const loadError = "Unable to load this day's schedule.";
  if (error) return { error: loadError };

  // The RPC returns zero rows when the selected day has no saved plan.
  if (!data) return { data: { plan: undefined, tasks: [] } };

  if (!data.plan || !Array.isArray(data.tasks)) return { error: loadError };

  const plan = {
    id: data.plan.id,
    date: data.plan.date,
    timezone: data.plan.timezone,
    categories: data.plan.categories,
    targetMinutes: data.plan.target_minutes,
  };

  const tasks: Task[] = data.tasks.map((row) => ({
    id: row.id,
    title: row.title,
    startTime: row.start_time,
    endTime: row.end_time,
    startOffsetMinutes: row.start_offset_minutes,
    durationMinutes: row.duration_minutes,
    status: row.status,
    category: row.category,
    notes: row.notes,
  }));

  return { data: { plan, tasks } };
}

export type DailyScheduleResult = Awaited<ReturnType<typeof getDailySchedule>>;

export async function getPlanSummaryByMonth(
  supabase: ReturnType<typeof createClient>,
  month: string,
) {
  const { data, error } = await supabase
    .schema('daily_focus')
    .rpc('get_plan_summary_by_month', { p_month: `${month}-01` })
    .single<PlanSummaryByMonthRow>();

  if (error) return { data: undefined, error };

  const summary: PlanSummaryByMonth = {
    daysPlanned: data.days_planned,
    targetsMet: data.targets_met,
    completedTasks: data.completed_tasks,
    daySummaries: data.days.map((day) => ({
      date: day.date,
      targetMinutes: day.target_minutes,
      plannedMinutes: day.planned_minutes,
      completedMinutes: day.completed_minutes,
    })),
  };

  return { data: summary, error: undefined };
}
