'use client';

import { Pencil, Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { TooltipButton } from '@/components/ui/tooltip-button';
import type { Task, TaskCategory } from '@/lib/types';
import { TaskDeleteConfirmation } from './task-delete-confirmation';
import { TaskEditorForm } from './task-editor-form';

type TaskDialogProps = {
  categories: readonly TaskCategory[];
  timezone: string;
  date: string;
  task?: Task;
};

export function TaskDialog({
  categories,
  timezone,
  date,
  task,
}: TaskDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  const dialogTitle = task ? 'Edit task' : 'Add task';
  const submitLabel = task ? 'Save changes' : 'Add task';
  const formId = useId();

  const deleteTaskButton = useRef<HTMLButtonElement>(null);

  function keepTask() {
    setError('');
    setConfirmDelete(false);
    requestAnimationFrame(() => {
      deleteTaskButton.current?.focus();
    });
  }

  function changeOpen(nextOpen: boolean) {
    if (saving) return;

    if (nextOpen) {
      setError('');
      setConfirmDelete(false);
      setFormVersion((version) => version + 1);
    }
    setOpen(nextOpen);
  }

  function closeDialog() {
    setOpen(false);
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={changeOpen}
      title={confirmDelete ? 'Delete task?' : dialogTitle}
      description={
        confirmDelete
          ? `“${task?.title}” will be removed from your schedule.`
          : 'Choose a start time and duration. The task must end by midnight.'
      }

      trigger={
        task ? (
          <TooltipButton
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label={`Edit ${task.title}`}
            tooltip='Edit task'
            className='text-muted-foreground hover:text-foreground shrink-0'
          >
            <Pencil className='size-3.5 md:size-4.5' aria-hidden='true' />
          </TooltipButton>
        ) : (
          <Button type='button' variant='outline'>
            <Plus aria-hidden='true' />
            Add task
          </Button>
        )
      }

      footer={
        confirmDelete && task ? (
          <TaskDeleteConfirmation
            taskId={task.id}
            deleting={saving}
            onDeletingChange={setSaving}
            onError={setError}
            onKeepTask={keepTask}
            onDeleted={closeDialog}
          />
        ) : (
          <>
            {task && (
              <Button
                type='button'
                variant='destructive'
                disabled={saving}
                ref={deleteTaskButton}
                onClick={() => {
                  setError('');
                  setConfirmDelete(true);
                }}
              >
                Delete task
              </Button>
            )}

            <Button
              type='button'
              variant='outline'
              disabled={saving}
              onClick={() => changeOpen(false)}
            >
              Cancel
            </Button>

            <Button type='submit' form={formId} disabled={saving}>
              {saving ? 'Saving…' : submitLabel}
            </Button>
          </>
        )
      }
    >
      <div hidden={confirmDelete}>
        <TaskEditorForm
          key={formVersion}
          formId={formId}
          categories={categories}
          timezone={timezone}
          date={date}
          task={task}
          saving={saving}
          error={error}
          onSavingChange={setSaving}
          onError={setError}
          onSaved={closeDialog}
        />
      </div>

      {confirmDelete && <FieldError>{error}</FieldError>}
    </ResponsiveDialog>
  );
}
