'use client';

import Menu from 'lucide-react/icons/menu';
import Settings from 'lucide-react/icons/settings';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { usePlannerDefaultsDialog } from '../planner-defaults-provider';
import LogoutButton from './logout-button';
import ThemeToggle from './theme-toggle';

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { setDialogOpen } = usePlannerDefaultsDialog();

  function openSettings() {
    setOpen(false);
    setDialogOpen(true);
  }

  return (
    <div className='sm:hidden'>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant='ghost' size='icon' aria-label='Open app menu' />
          }
        >
          <Menu aria-hidden='true' />
        </PopoverTrigger>

        <PopoverContent align='end' className='w-48 gap-1 p-1'>
          <Button
            variant='ghost'
            className='w-full justify-start'
            onClick={openSettings}
          >
            <Settings aria-hidden='true' />
            Planner settings
          </Button>

          <ThemeToggle showLabel />

          <LogoutButton showLabel />
        </PopoverContent>
      </Popover>
    </div>
  );
}
