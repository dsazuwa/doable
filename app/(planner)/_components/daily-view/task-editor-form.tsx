import type { SubmitEvent } from 'react';

import { addScheduledTask, editScheduledTask } from '@/app/actions/schedule';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import TimeInput from '@/components/ui/time-input';
import { focusNextFieldOnEnter } from '@/lib/form-navigation';
import { formatDuration } from '@/lib/time';
import type { Task, TaskCategory } from '@/lib/types';

const durations = Array.from({ length: (4 * 60) / 15 }, (_, index) => {
  const minutes = (index + 1) * 15;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return {
    value: String(minutes),
    label: [hours && `${hours}h`, remainder && `${remainder}m`]
      .filter(Boolean)
      .join(' '),
  };
});

type TaskEditorFormProps = {
  formId: string;
  categories: readonly TaskCategory[];
  timezone: string;
  date: string;
  task?: Task;
  saving: boolean;
  error: string;
  onSavingChange: (saving: boolean) => void;
  onError: (error: string) => void;
  onSaved: () => void;
};

export function TaskEditorForm({
  formId,
  categories,
  timezone,
  date,
  task,
  saving,
  error,
  onSavingChange,
  onError,
  onSaved,
}: TaskEditorFormProps) {
  const categoryOptions = categories.map(({ id, name }) => ({
    value: id,
    label: name,
  }));

  if (
    task &&
    !categoryOptions.some(({ value }) => value === task.category.id)
  ) {
    categoryOptions.push({
      value: task.category.id,
      label: task.category.name,
    });
  }

  const initialDuration = String(task?.durationMinutes ?? 60);
  const durationOptions =
    task && !durations.some(({ value }) => value === initialDuration)
      ? [
          ...durations,
          {
            value: initialDuration,
            label: formatDuration(task.durationMinutes),
          },
        ]
      : durations;

  async function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') ?? '').trim();
    const categoryId = String(data.get('category') ?? '');
    const startTime = String(data.get('start') ?? '');
    const duration = String(data.get('duration') ?? '');
    const notes = String(data.get('notes') ?? '').trim();

    if (!title) {
      onError('Enter what you want to focus on.');

      return;
    }

    if (
      !categoryOptions.some(({ value }) => value === categoryId) ||
      !startTime ||
      !durationOptions.some(({ value }) => value === duration)
    ) {
      onError('Choose a focus area, start time, and duration.');

      return;
    }

    onSavingChange(true);
    onError('');

    try {
      const input = {
        title,
        categoryId,
        startTime,
        durationMinutes: Number(duration),
        notes,
      };
      const error = task
        ? await editScheduledTask(task.id, {
            ...input,
            startTime: startTime === task.startTime ? undefined : startTime,
          })
        : await addScheduledTask({ ...input, date });

      if (error) {
        onError(error);

        return;
      }

      onSaved();
    } catch {
      onError(task ? 'Unable to save this task.' : 'Unable to add this task.');
    } finally {
      onSavingChange(false);
    }
  }

  return (
    <form
      id={formId}
      className='grid gap-5'
      inert={saving}
      aria-busy={saving}
      onKeyDown={focusNextFieldOnEnter}
      onSubmit={submitForm}
    >
      <Field className='gap-2'>
        <FieldLabel htmlFor={`${formId}-title`}>
          What will you focus on?
        </FieldLabel>

        <Input
          id={`${formId}-title`}
          name='title'
          placeholder='e.g. Practice arrays and hash maps'
          defaultValue={task?.title}
          maxLength={task ? 200 : 120}
          required
        />
      </Field>

      <Field className='gap-2'>
        <FieldLabel htmlFor={`${formId}-category`}>Category</FieldLabel>

        <Select
          name='category'
          items={categoryOptions}
          defaultValue={task?.category.id ?? categoryOptions[0]?.value}
          required
        >
          <SelectTrigger
            id={`${formId}-category`}
            size='sm'
            className='border-input dark:bg-input/30 w-full min-w-0 px-3'
          >
            <SelectValue placeholder='Choose a focus area' />
          </SelectTrigger>

          <SelectContent align='start' alignItemWithTrigger={false}>
            {categoryOptions.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className='grid gap-5 sm:grid-cols-2'>
        <Field className='min-w-0 gap-2'>
          <div className='flex flex-wrap items-center justify-between gap-1'>
            <FieldLabel htmlFor={`${formId}-start`}>Start time</FieldLabel>
            <span className='text-muted-foreground text-xs'>{timezone}</span>
          </div>

          <TimeInput
            id={`${formId}-start`}
            name='start'
            defaultValue={task?.startTime}
            required
          />
        </Field>

        <Field className='min-w-0 gap-2'>
          <FieldLabel htmlFor={`${formId}-duration`}>Duration</FieldLabel>

          <Select
            name='duration'
            items={durationOptions}
            defaultValue={initialDuration}
            required
          >
            <SelectTrigger
              id={`${formId}-duration`}
              size='sm'
              className='border-input dark:bg-input/30 w-full min-w-0 px-3'
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent align='start' alignItemWithTrigger={false}>
              {durationOptions.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field className='gap-2'>
        <div className='flex items-center gap-2'>
          <FieldLabel htmlFor={`${formId}-notes`}>
            A note for yourself
          </FieldLabel>

          <span className='text-muted-foreground text-xs'>optional</span>
        </div>

        <Textarea
          id={`${formId}-notes`}
          name='notes'
          defaultValue={task?.notes}
          maxLength={1000}
          placeholder='A chapter to read, a problem to solve, or one small thing to build…'
          rows={2}
        />
      </Field>

      <FieldError>{error}</FieldError>
    </form>
  );
}
