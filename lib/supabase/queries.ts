import type { createClient } from '@/lib/supabase/server';
import type {
  DailyPlanSnapshot,
  PlannerDefaults,
  PlanSummaryByMonth,
  SavedPlannerDefaults,
  Task,
} from '@/lib/types';

type DailyScheduleRow = {
  plan: DailyPlanSnapshot;
  tasks: Task[];
};

export async function getPlannerDefaults(
  supabase: ReturnType<typeof createClient>,
) {
  const { data, error } = await supabase
    .schema('daily_focus')
    .rpc('get_planner_defaults')
    .maybeSingle<SavedPlannerDefaults>();

  if (error) return { error };

  return { data: data ?? undefined, error: undefined };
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
  if (error) return { data: undefined, error: loadError };

  // The RPC returns zero rows when the selected day has no saved plan.
  if (!data) return { data: { plan: undefined, tasks: [] }, error: undefined };

  if (!data.plan || !Array.isArray(data.tasks)) {
    return { data: undefined, error: loadError };
  }

  return { data, error: undefined };
}

export type DailyScheduleResult = Awaited<ReturnType<typeof getDailySchedule>>;

export async function getPlanSummaryByMonth(
  supabase: ReturnType<typeof createClient>,
  month: string,
) {
  const { data, error } = await supabase
    .schema('daily_focus')
    .rpc('get_plan_summary_by_month', { p_month: `${month}-01` })
    .single<PlanSummaryByMonth>();

  if (error) return { data: undefined, error };

  return { data, error: undefined };
}
