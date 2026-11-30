'use server';

import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import { cache } from 'react';

import {
  changePlannerDefaults,
  getPlannerDefaults,
} from '@/lib/supabase/queries';
import { createClient } from '@/lib/supabase/server';
import type { PlannerDefaults } from '@/lib/types';

const readPlannerDefaults = cache(async () => {
  const supabase = createClient(await cookies());
  const { data: auth, error: authError } = await supabase.auth.getUser();

  if (authError || !auth.user) {
    return { error: 'Unable to verify your session.' };
  }

  const result = await getPlannerDefaults(supabase);
  if (result.error) return { error: 'Unable to load planner defaults.' };

  return result;
});

export async function getPlannerDefaultsAction() {
  return readPlannerDefaults();
}

type SavePlannerDefaultsResult = { error?: string };

export async function changePlannerDefaultsAction(
  defaults: PlannerDefaults,
): Promise<SavePlannerDefaultsResult> {
  const supabase = createClient(await cookies());
  const { data: auth, error: authError } = await supabase.auth.getUser();

  if (authError || !auth.user) {
    return { error: 'Unable to verify your session.' };
  }

  const { error } = await changePlannerDefaults(supabase, defaults);

  if (error) return { error: 'Unable to save planner defaults.' };

  refresh();

  return {};
}
