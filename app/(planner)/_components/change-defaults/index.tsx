'use client';

import { Settings } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { TooltipButton } from '@/components/ui/tooltip-button';
import {
  usePlannerDefaults,
  usePlannerDefaultsDialog,
} from '../planner-defaults-provider';

const DefaultsForm = dynamic(() => import('./defaults-form'), {
  loading: DefaultsFormLoading,
});

function DefaultsFormLoading() {
  return <p role='status'>Loading settings…</p>;
}

function preloadDefaultsForm() {
  void import('./defaults-form');
}

export default function ChangeDefaultsDialog() {
  const defaultsResult = usePlannerDefaults();
  const { dialogOpen, dialogOpenedAt, setDialogOpen } =
    usePlannerDefaultsDialog();
  const [saving, setSaving] = useState(false);
  const fieldId = useId();
  const formId = `${fieldId}-form`;
  const defaults = 'data' in defaultsResult ? defaultsResult.data : undefined;

  function changeOpen(nextOpen: boolean) {
    if (!saving) {
      setDialogOpen(nextOpen);
    }
  }

  return (
    <ResponsiveDialog
      open={dialogOpen}
      onOpenChange={changeOpen}
      title={defaults ? 'Planner settings' : 'Set up your planner'}
      description='Manage your categories and set a daily target for new plans.'

      trigger={
        <TooltipButton
          type='button'
          variant='ghost'
          size='icon'
          tooltip='Settings'
          aria-label='Change default settings'
          onPointerEnter={preloadDefaultsForm}
          onFocus={preloadDefaultsForm}
        >
          <Settings aria-hidden='true' />
        </TooltipButton>
      }

      footer={
        <>
          <Button
            type='button'
            variant='outline'
            disabled={saving}
            onClick={() => changeOpen(false)}
          >
            Cancel
          </Button>

          <Button
            type='submit'
            form={formId}
            disabled={saving || Boolean(defaultsResult.error)}
          >
            {saving ? 'Saving…' : 'Save defaults'}
          </Button>
        </>
      }
    >
      {dialogOpenedAt && (
        <DefaultsForm formId={formId} saving={saving} setSaving={setSaving} />
      )}
    </ResponsiveDialog>
  );
}
