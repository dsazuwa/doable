'use client';

import { Inbox, Plus, Settings } from 'lucide-react';
import { useId, useState, type SubmitEvent } from 'react';

import { changePlannerDefaultsAction } from '@/app/actions/planner-defaults';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { Separator } from '@/components/ui/separator';
import { TooltipButton } from '@/components/ui/tooltip-button';
import { focusNextFieldOnEnter } from '@/lib/form-navigation';
import { useBrowserTimezone } from '@/hooks/use-browser-timezone';
import { usePlannerDefaultsDialog } from '../planner-defaults-provider';
import type { PlannerCategory, TaskCategory } from '@/lib/types';
import { ArchivedCategories } from './archived-categories';
import { CategoryField } from './category-field';
import {
  MAX_CATEGORIES,
  toDefaultsDraft,
  validateDefaultsDraft,
  type DefaultsDraft,
} from './defaults-draft';
import { TimezoneField } from './timezone-field';

export default function ChangeDefaultsDialog() {
  const {
    result: defaultsResult,
    dialogOpen,
    dialogOpenedAt,
    setDialogOpen,
  } = usePlannerDefaultsDialog();
  const settings = 'data' in defaultsResult ? defaultsResult : undefined;
  const defaults = settings?.data;

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => ({
    draft: toDefaultsDraft(defaults, settings?.categories),
    error: '',
    timezoneReferenceTime: dialogOpenedAt ?? new Date(),
  }));

  // Start a fresh draft for each opening, including openings from Daily View.
  if (dialogOpenedAt && dialogOpenedAt !== form.timezoneReferenceTime) {
    setForm({
      draft: toDefaultsDraft(defaults, settings?.categories),
      error: '',
      timezoneReferenceTime: dialogOpenedAt,
    });
  }

  const { draft, error, timezoneReferenceTime } = form;
  const fieldId = useId();
  const formId = `${fieldId}-form`;

  const browserTimezone = useBrowserTimezone();
  const { categories, archivedCategories, targetHours } = draft;
  const timezone = draft.timezone || browserTimezone;
  const canAddCategory = categories.length < MAX_CATEGORIES;
  function changeOpen(nextOpen: boolean) {
    if (!saving) setDialogOpen(nextOpen);
  }

  function updateDraft(changes: Partial<DefaultsDraft>) {
    setForm((current) => ({
      ...current,
      draft: { ...current.draft, ...changes },
      error: '',
    }));
  }

  function showFormError(error: string) {
    setForm((current) => ({ ...current, error }));
  }

  function updateCategory(
    id: string,
    changes: Partial<Omit<TaskCategory, 'id'>>,
  ) {
    updateDraft({
      categories: categories.map((category) =>
        category.id === id ? { ...category, ...changes } : category,
      ),
    });
  }

  function moveCategory(index: number, offset: number) {
    const reordered = [...categories];
    const destination = index + offset;
    [reordered[index], reordered[destination]] = [
      reordered[destination],
      reordered[index],
    ];
    updateDraft({ categories: reordered });
  }

  function removeCategory(category: PlannerCategory) {
    const wasArchived = settings?.categories.some(
      ({ id, archived }) => id === category.id && archived,
    );

    updateDraft({
      categories: categories.filter(({ id }) => id !== category.id),
      archivedCategories:
        category.hasTasks || wasArchived
          ? [...archivedCategories, { ...category, archived: true }]
          : archivedCategories,
    });
  }

  function restoreCategory(category: PlannerCategory) {
    updateDraft({
      categories: [...categories, { ...category, archived: false }],
      archivedCategories: archivedCategories.filter(
        ({ id }) => id !== category.id,
      ),
    });
  }

  async function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || defaultsResult.error) return;

    const validation = validateDefaultsDraft({ ...draft, timezone });
    if (!('data' in validation)) {
      showFormError(validation.error);
      return;
    }

    const nextDefaults = validation.data;
    if (
      defaults &&
      nextDefaults.timezone === defaults.timezone &&
      nextDefaults.targetMinutes === defaults.targetMinutes &&
      nextDefaults.categories.length === defaults.categories.length &&
      nextDefaults.categories.every(({ id, name, color, icon }, index) => {
        const saved = defaults.categories[index];
        return (
          id === saved.id &&
          name === saved.name &&
          color === saved.color &&
          icon === saved.icon
        );
      })
    ) {
      setDialogOpen(false);
      return;
    }

    setSaving(true);
    showFormError('');

    try {
      const result = await changePlannerDefaultsAction(nextDefaults);

      if (result.error) {
        showFormError(result.error);
        return;
      }

      setDialogOpen(false);
    } catch {
      showFormError('Unable to save planner defaults.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ResponsiveDialog
      open={dialogOpen}
      onOpenChange={changeOpen}
      title={defaults ? 'Planner settings' : 'Set up your planner'}
      description='Choose the categories and daily target for new plans. Previously saved plans keep their categories and progress.'

      trigger={
        <TooltipButton
          type='button'
          variant='ghost'
          size='icon'
          tooltip='Settings'
          aria-label='Change default settings'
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
      <form
        id={formId}
        className='grid gap-6'
        aria-busy={saving}
        inert={saving}
        onKeyDown={focusNextFieldOnEnter}
        onSubmit={submitForm}
      >
        <FieldSet className='min-w-0 gap-4'>
          <FieldLegend className='mb-0'>Defaults</FieldLegend>

          <TimezoneField
            timezone={timezone}
            browserTimezone={browserTimezone}
            referenceTime={timezoneReferenceTime}
            onChange={(value) => updateDraft({ timezone: value })}
          />

          <Field className='gap-2'>
            <FieldLabel htmlFor={`${fieldId}-target-hours`}>
              Target hours
            </FieldLabel>

            <Input
              id={`${fieldId}-target-hours`}
              name='targetHours'
              type='number'
              min={0.25}
              max={24}
              step={0.25}
              value={targetHours}
              onChange={(event) =>
                updateDraft({ targetHours: event.target.value })
              }
              required
            />
          </Field>
        </FieldSet>

        <Separator />

        <FieldSet className='min-w-0 gap-4'>
          <FieldLegend className='mb-4.25'>Categories</FieldLegend>

          {categories.length > 0 ? (
            <div className='grid gap-5'>
              {categories.map((category, index) => (
                <CategoryField
                  key={category.id}
                  category={category}
                  index={index}
                  canMoveUp={index > 0}
                  canMoveDown={index < categories.length - 1}
                  onChange={(changes) => updateCategory(category.id, changes)}
                  onMoveUp={() => moveCategory(index, -1)}
                  onMoveDown={() => moveCategory(index, 1)}
                  removal={category.hasTasks ? 'archive' : 'delete'}
                  onRemove={() => removeCategory(category)}
                />
              ))}
            </div>
          ) : (
            <div className='border-border text-muted-foreground flex flex-col items-center gap-2 border border-dashed px-4 py-6 text-sm'>
              <Inbox className='size-6' aria-hidden='true' />
              <p>No categories yet</p>
            </div>
          )}

          <Button
            type='button'
            variant='outline'
            className='justify-self-start'
            disabled={!canAddCategory}
            onClick={() =>
              updateDraft({
                categories: [
                  ...categories,
                  {
                    id: crypto.randomUUID(),
                    name: '',
                    color: 'sage',
                    icon: 'tag',
                    archived: false,
                    hasTasks: false,
                  },
                ],
              })
            }
          >
            <Plus aria-hidden='true' />
            Add category{' '}
            <span className='text-muted-foreground'>
              {categories.length}/{MAX_CATEGORIES}
            </span>
          </Button>
        </FieldSet>

        {settings && archivedCategories.length > 0 && (
          <>
            <Separator />

            <ArchivedCategories
              key={dialogOpenedAt?.getTime()}
              archivedCategories={archivedCategories}
              canRestore={canAddCategory}
              onRestore={restoreCategory}
            />
          </>
        )}

        <FieldError>{defaultsResult.error || error}</FieldError>
      </form>
    </ResponsiveDialog>
  );
}
