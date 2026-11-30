'use client';

import { Tooltip } from '@base-ui/react/tooltip';
import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';

type TooltipButtonProps = ComponentProps<typeof Button> & { tooltip: string };

export function TooltipButton({ tooltip, ...buttonProps }: TooltipButtonProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger delay={350} render={<Button {...buttonProps} />} />

      <Tooltip.Portal>
        <Tooltip.Positioner side='bottom' sideOffset={6} className='z-50'>
          <Tooltip.Popup className='bg-popover text-popover-foreground rounded-md border px-2.5 py-1.5 text-xs font-medium shadow-sm'>
            {tooltip}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
