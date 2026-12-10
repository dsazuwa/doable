import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { getDemoCredentials } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';

import LoginForm from './login-form';

export default async function LoginPage() {
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/');
  }

  return (
    <LoginForm
      displayName={process.env.DOABLE_LOGIN_NAME?.trim()}
      demoAvailable={Boolean(getDemoCredentials())}
    />
  );
}
