import { Sun } from 'lucide-react';

import { cn } from '@/lib/utils';

type LogoProps = { stacked?: boolean };

export default function Logo({ stacked = false }: LogoProps) {
  return (
    <span
      className={cn(
        'text-foreground inline-flex items-center font-bold tracking-tight',
        stacked ? 'flex-col gap-6 text-4xl' : 'gap-2 text-2xl',
      )}
    >
      <Sun
        className={cn('text-primary', stacked ? 'size-8' : 'size-9')}
        aria-hidden='true'
      />

      <span>
        daily<span className='font-normal'>focus</span>.
      </span>
    </span>
  );
}
