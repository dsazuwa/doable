'use client';

import { ArrowRight, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { useId, useState, type SubmitEvent } from 'react';

import { adjustDailySplit } from '@/app/actions/schedule';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { Separator } from '@/components/ui/separator';
import { focusNextFieldOnEnter } from '@/lib/form-navigation';
import type { DailySummaryData } from '@/lib/daily-summary';
import { CategoryIcon } from '../category-icon';
import { usePlannerDefaults } from '../planner-defaults-provider';
import { TotalAllocation } from './total-allocation';

export default function AdjustSplitDialog({
  date,
  summary,
}: {
  date: string;
  summary: DailySummaryData;
}) {
  const result = usePlannerDefaults();
  const defaults = 'data' in result ? result.data : undefined;
  const defaultSplit = defaults
    ? defaults.categories.map(({ minutes, ...category }) => ({
        ...category,
        hours: String(minutes / 60),
      }))
    : [];

  const [open, setOpen] = useState(false);
  const [split, setSplit] = useState(defaultSplit);
  const initialTargetHours =
    summary.targetMinutes === undefined
      ? ''
      : String(summary.targetMinutes / 60);
  const [targetHours, setTargetHours] = useState(initialTargetHours);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const formId = useId();
  const allocatedHours = split.reduce(
    (total, category) => total + Number(category.hours),
    0,
  );
  const balanced =
    split.length > 0 &&
    targetHours !== '' &&
    allocatedHours === Number(targetHours);

  function changeOpen(nextOpen: boolean) {
    if (saving) return;

    if (nextOpen) {
      setSplit(
        summary.rows.map(({ category, allocatedMinutes }) => ({
          ...category,
          hours: String(allocatedMinutes / 60),
        })),
      );
      setTargetHours(initialTargetHours);
      setError('');
    }

    setOpen(nextOpen);
  }

  async function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (!balanced) {
      setError('Allocate the full daily target across the categories.');
      return;
    }

    const targetMinutes = Number(targetHours) * 60;
    const categories = split.map(({ hours, ...category }) => ({
      ...category,
      minutes: Number(hours) * 60,
    }));

    const unchanged =
      targetMinutes === summary.targetMinutes &&
      categories.length === summary.rows.length &&
      categories.every((category, index) => {
        const row = summary.rows[index];
        return (
          category.id === row.category.id &&
          category.name === row.category.name &&
          category.color === row.category.color &&
          category.icon === row.category.icon &&
          category.minutes === row.allocatedMinutes
        );
      });

    if (unchanged) {
      setOpen(false);
      return;
    }

    setSaving(true);
    setError('');

    try {
      const error = await adjustDailySplit(date, targetMinutes, categories);
      if (error) {
        setError(error);
        return;
      }
      setOpen(false);
    } catch {
      setError('Unable to save this day’s split.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={changeOpen}
      title='Adjust day plan'
      description='Set a target for this day and divide it among your categories. Your scheduled tasks stay in place.'
      trigger={
        <Button
          type='button'
          variant='outline'
          className='w-full flex-wrap gap-2 text-xs'
        >
          <SlidersHorizontal className='size-3.5' aria-hidden='true' />
          Adjust day plan
          <ArrowUpRight className='size-3.5' aria-hidden='true' />
        </Button>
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

          <Button type='submit' form={formId} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
            <ArrowRight aria-hidden='true' />
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className='grid gap-6'
        inert={saving}
        aria-busy={saving}
        onKeyDown={focusNextFieldOnEnter}
        onSubmit={submitForm}
      >
        <Field className='gap-2'>
          <FieldLabel htmlFor={`${formId}-target-hours`}>
            Target hours
          </FieldLabel>

          <Input
            id={`${formId}-target-hours`}
            name='targetHours'
            type='number'
            inputMode='decimal'
            min={0.25}
            max={24}
            step={0.25}
            value={targetHours}
            onChange={(event) => {
              setTargetHours(event.target.value);
              setError('');
            }}
            required
          />
        </Field>

        <Separator />

        <FieldSet className='min-w-0 gap-4'>
          <FieldLegend className='mb-1'>Categories &amp; hours</FieldLegend>

          <p className='text-muted-foreground text-sm'>
            Choose how much time to spend on each category.
          </p>

          <Button
            type='button'
            variant='outline'
            className='text-xxs w-full self-start'
            disabled={!defaults}
            onClick={() => {
              setSplit(defaultSplit);
              if (defaults) setTargetHours(String(defaults.targetMinutes / 60));
              setError('');
            }}
          >
            Use my default categories &amp; split
          </Button>

          <div className='grid gap-3'>
            {split.map((category) => {
              const inputId = `${formId}-${category.id}`;

              return (
                <Field
                  key={category.id}
                  orientation='horizontal'
                  className='justify-between'
                >
                  <FieldLabel
                    htmlFor={inputId}
                    className='tracking-normal normal-case'
                  >
                    <CategoryIcon
                      name={category.icon}
                      className='size-4 shrink-0'
                      style={{ color: `var(--task-${category.color})` }}
                      aria-hidden='true'
                    />
                    {category.name}
                  </FieldLabel>

                  <InputGroup className='w-24 shrink-0'>
                    <InputGroupInput
                      id={inputId}
                      type='number'
                      inputMode='decimal'
                      min={0}
                      max={targetHours || undefined}
                      step={0.25}
                      value={category.hours}
                      onChange={(event) => {
                        const hours = event.target.value;
                        setSplit((current) =>
                          current.map((item) =>
                            item.id === category.id ? { ...item, hours } : item,
                          ),
                        );
                        setError('');
                      }}
                      required
                    />

                    <InputGroupAddon align='inline-end' className='py-0 pr-2'>
                      <InputGroupText>hrs</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              );
            })}
          </div>

          <TotalAllocation
            allocatedHours={allocatedHours}
            targetHours={targetHours}
            balanced={balanced}
          />
        </FieldSet>

        <FieldError>{error}</FieldError>
      </form>
    </ResponsiveDialog>
  );
}
