import { cache } from 'react';

import { getPlannerDefaults } from '@/lib/supabase/queries';
import { getPlannerRequestSession } from '@/lib/supabase/server';

export const readPlannerDefaults = cache(async function readPlannerDefaults() {
  const { supabase, auth } = await getPlannerRequestSession();

  if (auth.error || !auth.data.user) {
    return { error: 'Unable to verify your session.' };
  }

  const result = await getPlannerDefaults(supabase);
  if (result.error) return { error: 'Unable to load planner defaults.' };

  return result;
});
