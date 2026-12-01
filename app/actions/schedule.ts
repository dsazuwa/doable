'use server';

import { refresh } from 'next/cache';
import { cookies } from 'next/headers';

import { isDateKey } from '@/lib/dates';
import {
  addScheduledTask as addScheduledTaskQuery,
  deleteScheduledTask as deleteScheduledTaskQuery,
  editScheduledTask as editScheduledTaskQuery,
  setScheduledTaskCompleted as setScheduledTaskCompletedQuery,
  type AddTaskInput,
  type EditTaskInput,
} from '@/lib/supabase/queries';
import { createClient } from '@/lib/supabase/server';

function isStartTime(value: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

async function getScheduleSession() {
  const supabase = createClient(await cookies());
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return;

  return supabase;
}

function getScheduleError(code: string, fallback: string) {
  if (code === '23P01') return 'That time overlaps another scheduled task.';

  if (code === 'P2201') {
    return 'This task ends after midnight. Choose an earlier start or a shorter duration.';
  }

  if (code === 'P2202') return 'Choose a day on or after you joined.';

  if (code === 'P2203') return 'Choose an active category.';

  if (code === '22007') {
    return 'That start time does not exist on this day. Choose a different time.';
  }

  return fallback;
}

export async function addScheduledTask(input: AddTaskInput) {
  if (!isDateKey(input.date) || !isStartTime(input.startTime)) {
    return 'Choose a valid date and start time.';
  }

  const supabase = await getScheduleSession();
  if (!supabase) return 'Unable to verify your session.';

  const { error } = await addScheduledTaskQuery(supabase, input);

  if (error?.code === 'P0002') {
    return 'Set up your planner before adding tasks.';
  }

  if (error) return getScheduleError(error.code, 'Unable to add this task.');

  refresh();
}

export async function editScheduledTask(id: string, input: EditTaskInput) {
  if (input.startTime !== undefined && !isStartTime(input.startTime)) {
    return 'Choose a valid start time.';
  }

  const supabase = await getScheduleSession();
  if (!supabase) return 'Unable to verify your session.';

  const { data, error } = await editScheduledTaskQuery(supabase, id, input);

  if (error) return getScheduleError(error.code, 'Unable to save this task.');

  if (!data) return 'This task is no longer available.';

  refresh();
}

export async function setScheduledTaskCompleted(
  id: string,
  completed: boolean,
) {
  const supabase = await getScheduleSession();
  if (!supabase) return 'Unable to verify your session.';

  const { data, error } = await setScheduledTaskCompletedQuery(
    supabase,
    id,
    completed,
  );

  if (error) return 'Unable to update task completion.';

  if (!data) return 'This task is no longer available.';

  refresh();
}

export async function deleteScheduledTask(id: string) {
  const supabase = await getScheduleSession();
  if (!supabase) return 'Unable to verify your session.';

  const { error } = await deleteScheduledTaskQuery(supabase, id);

  if (error) return 'Unable to delete this task.';

  refresh();
}
