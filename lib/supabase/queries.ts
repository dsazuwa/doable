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

type TaskInput = {
  title: string;
  categoryId: string;
  startTime: string;
  durationMinutes: number;
  notes: string;
};

export type AddTaskInput = TaskInput & { date: string };
export type EditTaskInput = Omit<TaskInput, 'startTime'> & {
  startTime?: string;
};

export async function getPlannerDefaults(
  supabase: ReturnType<typeof createClient>,
) {
  const { data, error } = await supabase
    .schema('doable')
    .rpc('get_planner_defaults')
    .maybeSingle<SavedPlannerDefaults>();

  if (error) return { error };

  return { data: data ?? undefined, error: undefined };
}

export function changePlannerDefaults(
  supabase: ReturnType<typeof createClient>,
  defaults: PlannerDefaults,
) {
  return supabase.schema('doable').rpc('change_planner_defaults', {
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
    .schema('doable')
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
    .schema('doable')
    .rpc('get_plan_summary_by_month', { p_month: `${month}-01` })
    .single<PlanSummaryByMonth>();

  if (error) return { data: undefined, error };

  return { data, error: undefined };
}

export function addScheduledTask(
  supabase: ReturnType<typeof createClient>,
  input: AddTaskInput,
) {
  return supabase.schema('doable').rpc('add_scheduled_task', {
    p_date: input.date,
    p_category_id: input.categoryId,
    p_title: input.title,
    p_notes: input.notes,
    p_start_time: input.startTime,
    p_duration_minutes: input.durationMinutes,
  });
}

export function editScheduledTask(
  supabase: ReturnType<typeof createClient>,
  id: string,
  input: EditTaskInput,
) {
  return supabase.schema('doable').rpc('edit_scheduled_task', {
    p_id: id,
    p_category_id: input.categoryId,
    p_title: input.title,
    p_notes: input.notes,
    // SQL NULL tells the RPC to keep the saved start time.
    // eslint-disable-next-line unicorn-x/no-null
    p_start_time: input.startTime ?? null,
    p_duration_minutes: input.durationMinutes,
  });
}

export function setScheduledTaskCompleted(
  supabase: ReturnType<typeof createClient>,
  id: string,
  completed: boolean,
) {
  return supabase.schema('doable').rpc('set_scheduled_task_completed', {
    p_id: id,
    p_completed: completed,
  });
}

export function deleteScheduledTask(
  supabase: ReturnType<typeof createClient>,
  id: string,
) {
  return supabase.schema('doable').rpc('delete_scheduled_task', {
    p_id: id,
  });
}
