import { useEffect, useRef } from 'react';

import { deleteScheduledTask } from '@/app/actions/schedule';
import { Button } from '@/components/ui/button';

type TaskDeleteConfirmationProps = {
  taskId: string;
  deleting: boolean;
  onDeletingChange: (deleting: boolean) => void;
  onError: (error: string) => void;
  onKeepTask: () => void;
  onDeleted: () => void;
};

export function TaskDeleteConfirmation({
  taskId,
  deleting,
  onDeletingChange,
  onError,
  onKeepTask,
  onDeleted,
}: TaskDeleteConfirmationProps) {
  const keepTaskButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    keepTaskButton.current?.focus();
  }, []);

  async function deleteTask() {
    if (deleting) return;

    onDeletingChange(true);
    onError('');
    try {
      const error = await deleteScheduledTask(taskId);
      if (error) {
        onError(error);

        return;
      }

      onDeleted();
    } catch {
      onError('Unable to delete this task.');
    } finally {
      onDeletingChange(false);
    }
  }

  return (
    <>
      <Button
        ref={keepTaskButton}
        type='button'
        variant='outline'
        disabled={deleting}
        onClick={onKeepTask}
      >
        Keep task
      </Button>

      <Button
        type='button'
        variant='destructive'
        disabled={deleting}
        onClick={deleteTask}
      >
        {deleting ? 'Deleting…' : 'Delete task'}
      </Button>
    </>
  );
}
