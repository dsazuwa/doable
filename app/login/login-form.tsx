'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useActionState, useState } from 'react';

import { loginAsDemo, loginWithPassword } from '@/app/actions/login';
import Logo from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

type LoginFormProps = { displayName?: string; demoAvailable: boolean };

export default function LoginForm({
  displayName,
  demoAvailable,
}: LoginFormProps) {
  const [state, login, pending] = useActionState(loginWithPassword, {
    error: undefined,
  });
  const [demoState, demoLogin, demoPending] = useActionState(loginAsDemo, {
    error: undefined,
  });
  const [showPassword, setShowPassword] = useState(false);
  const signingIn = pending || demoPending;

  return (
    <main className='bg-muted/50 flex flex-1 items-center justify-center px-4 py-10 sm:px-6'>
      <div className='bg-card text-card-foreground w-full max-w-md rounded-2xl border p-5 shadow-xs sm:p-8'>
        <Logo />

        <div className='mt-7 space-y-2'>
          <h1 className='font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-3xl'>
            {displayName ? `Welcome back, ${displayName}.` : 'Welcome back.'}
          </h1>

          <p className='text-muted-foreground text-sm leading-relaxed'>
            Enter your password to open your planner.
          </p>
        </div>

        <form action={login} className='mt-6 space-y-4' aria-label='Log in'>
          <Field>
            <FieldLabel htmlFor='password'>Password</FieldLabel>

            <div className='relative'>
              <Input
                id='password'
                name='password'
                type={showPassword ? 'text' : 'password'}
                autoComplete='current-password'
                autoFocus
                required
                disabled={signingIn}
                className='focus-visible:outline-ring h-12 pr-14 focus-visible:outline-2 focus-visible:outline-offset-2'
              />

              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='text-muted-foreground absolute inset-y-0 right-0 size-12'
                aria-controls='password'
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={signingIn}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? (
                  <EyeOff aria-hidden='true' />
                ) : (
                  <Eye aria-hidden='true' />
                )}
              </Button>
            </div>
          </Field>

          {state.error && (
            <p role='alert' className='text-destructive text-sm'>
              {state.error}
            </p>
          )}

          <Button type='submit' disabled={signingIn} className='h-12 w-full'>
            {pending ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        {demoAvailable && (
          <form
            action={demoLogin}
            className='mt-4 space-y-4'
            aria-label='Try the demo'
          >
            <div className='text-muted-foreground before:bg-border after:bg-border flex items-center gap-3 text-sm before:h-px before:flex-1 after:h-px after:flex-1'>
              or
            </div>

            <p id='demo-description' className='text-muted-foreground text-sm'>
              Explore a sample planner. No password needed.
            </p>

            <Button
              type='submit'
              variant='outline'
              disabled={signingIn}
              aria-describedby='demo-description'
              className='border-primary text-primary dark:border-primary dark:text-foreground h-12 w-full'
            >
              {demoPending ? 'Opening demo…' : 'Try the demo'}
            </Button>

            {demoState.error && (
              <p role='alert' className='text-destructive text-sm'>
                {demoState.error}
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
