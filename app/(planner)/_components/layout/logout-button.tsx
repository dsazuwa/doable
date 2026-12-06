'use client';

import LoaderCircle from 'lucide-react/icons/loader-circle';
import LogOut from 'lucide-react/icons/log-out';
import { useActionState } from 'react';

import { logout } from '@/app/actions/logout';
import { TooltipButton } from '@/components/ui/tooltip-button';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';

export default function LogoutButton({
  showLabel = false,
}: {
  showLabel?: boolean;
}) {
  const [, action, pending] = useActionState(
    async () => {
      const result = await logout();

      if (result.error) {
        toast.add({
          type: 'error',
          title: 'Unable to log out',
          description: result.error,
        });
      }

      return result;
    },
    { error: undefined },
  );

  const icon = pending ? (
    <LoaderCircle
      className='animate-spin motion-reduce:animate-none'
      aria-hidden='true'
    />
  ) : (
    <LogOut aria-hidden='true' />
  );

  if (showLabel) {
    return (
      <form action={action}>
        <Button
          type='submit'
          variant='ghost'
          className='w-full justify-start'
          disabled={pending}
          aria-busy={pending}
        >
          {icon}
          {pending ? 'Logging out…' : 'Log out'}
        </Button>
      </form>
    );
  }

  return (
    <form action={action}>
      <TooltipButton
        type='submit'
        variant='ghost'
        size='icon'
        disabled={pending}
        aria-label={pending ? 'Logging out…' : 'Log out'}
        aria-busy={pending}
        tooltip='Log out'
      >
        {icon}
      </TooltipButton>
    </form>
  );
}
