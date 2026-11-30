import { Button } from '@/components/ui/button';

type LoadErrorProps = {
  message: string;
  onRetry: () => void;
};

export default function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div className='space-y-2'>
      <p role='alert' className='text-destructive text-sm'>
        {message}
      </p>

      <Button type='button' variant='outline' onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
