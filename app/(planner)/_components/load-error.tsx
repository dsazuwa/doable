import { Button } from '@/components/ui/button';

export default function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className='space-y-2'>
      <p role='alert' className='text-destructive text-sm'>
        {message}
      </p>

      <Button type='button' variant='outline' size='sm' onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
