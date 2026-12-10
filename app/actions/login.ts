'use server';

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

import { getDemoCredentials, isDemoUser } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';

type LoginResult = { error?: string };

export async function loginWithPassword(
  _previousState: LoginResult,
  formData: FormData,
): Promise<LoginResult> {
  const password = formData.get('password');
  const email = process.env.DOABLE_LOGIN_EMAIL;

  if (!email) return { error: 'Login is not configured yet.' };

  if (typeof password !== 'string' || !password) {
    return { error: 'Enter your password.' };
  }

  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: 'Unable to log in. Check your password and try again.' };
    }
  } catch (error) {
    console.error('Unexpected login error:', error);

    return { error: 'Unable to connect. Please try again shortly.' };
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function loginAsDemo(): Promise<LoginResult> {
  const credentials = getDemoCredentials();
  if (!credentials) return { error: 'The demo is unavailable.' };

  try {
    const supabase = createClient(await cookies());
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) return { error: 'Log out before starting the demo.' };

    const demoClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } =
      await demoClient.auth.signInWithPassword(credentials);
    if (error || !data.session) {
      return { error: 'Unable to open the demo. Try again shortly.' };
    }

    if (!isDemoUser(data.session.user))
      return { error: 'The demo is unavailable.' };

    const { error: sessionError } = await supabase.auth.setSession(
      data.session,
    );
    if (sessionError)
      return { error: 'Unable to open the demo. Try again shortly.' };
  } catch {
    return { error: 'Unable to open the demo. Try again shortly.' };
  }

  revalidatePath('/', 'layout');
  redirect('/');
}
