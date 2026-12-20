import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { cache } from 'react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function createClient(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },

      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet)
            cookieStore.set(name, value, options);
        } catch {
          // Server Components cannot write cookies. Proxy handles refreshes.
        }
      },
    },
  });
}

type PlannerRequestSession = {
  cookieStore: Awaited<ReturnType<typeof cookies>>;
  supabase: ReturnType<typeof createClient>;
  auth: Awaited<ReturnType<ReturnType<typeof createClient>['auth']['getUser']>>;
};

// Share the verified session only within a Server Component render request.
export const getPlannerRequestSession = cache(
  async function getPlannerRequestSession(): Promise<PlannerRequestSession> {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const auth = await supabase.auth.getUser();

    return { cookieStore, supabase, auth };
  },
);
