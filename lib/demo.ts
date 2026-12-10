import type { User } from '@supabase/supabase-js';

export function isDemoUser(user: User) {
  return user.app_metadata.doable_demo === true;
}

export function getDemoCredentials() {
  const email = process.env.DOABLE_DEMO_EMAIL?.trim();
  const password = process.env.DOABLE_DEMO_PASSWORD;
  const personalEmail = process.env.DOABLE_LOGIN_EMAIL?.trim().toLowerCase();

  if (!email || !password || email.toLowerCase() === personalEmail) return;

  return { email, password };
}
