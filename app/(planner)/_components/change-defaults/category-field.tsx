import { Archive, ArrowDown, ArrowUp, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { TaskCategory, TaskColor } from '@/lib/types';

import { IconPicker } from './icon-picker';

const colors: Record<TaskColor, string> = {
  sage: 'Sage',
  sky: 'Blue',
  sand: 'Sand',
  lavender: 'Lavender',
  rose: 'Rose',
  teal: 'Teal',
  peach: 'Peach',
  indigo: 'Indigo',
  amber: 'Amber',
  slate: 'Slate',
};

const categoryRemoval = {
  archive: { label: 'Archive', Icon: Archive },
  delete: { label: 'Delete', Icon: Trash2 },
};

type CategoryFieldProps = {
  category: TaskCategory;
  index: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChange: (changes: Partial<Omit<TaskCategory, 'id'>>) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  removal: keyof typeof categoryRemoval;
  onRemove: () => void;
};

export function CategoryField({
  category,
  index,
  canMoveUp,
  canMoveDown,
  onChange,
  onMoveUp,
  onMoveDown,
  removal,
  onRemove,
}: CategoryFieldProps) {
  const categoryLabel = category.name.trim() || `Category ${index + 1}`;

  const { label, Icon } = categoryRemoval[removal];

  return (
    <div className='grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto]'>
      <div className='col-span-2 flex min-w-0 items-center gap-2 sm:col-span-1'>
        <IconPicker
          label={`Choose icon for ${categoryLabel}`}
          color={category.color}
          icon={category.icon}
          onChange={(icon) => onChange({ icon })}
        />

        <Input
          className='text-sm'
          aria-label={`Category ${index + 1} name`}
          placeholder='Category name'
          value={category.name}
          onChange={(event) =>
            onChange({
              name: event.target.value,
            })
          }
          maxLength={40}
          required
        />
      </div>

      <Select
        items={colors}
        value={category.color}
        onValueChange={(color) => {
          if (color !== null) {
            onChange({ color });
          }
        }}
      >
        <SelectTrigger
          aria-label={`Category ${index + 1} colour`}
          className='border-input dark:bg-input/30 w-full min-w-0 px-2 sm:px-3'
        >
          <SelectValue className='min-w-0'>
            <ColorSwatch color={category.color} />
            <span className='truncate'>{colors[category.color]}</span>
          </SelectValue>
        </SelectTrigger>

        <SelectContent align='start' alignItemWithTrigger={false}>
          {Object.entries(colors).map(([color, label]) => (
            <SelectItem key={color} value={color}>
              <ColorSwatch color={color} />
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className='flex items-center'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label={`Move ${categoryLabel} up`}
          disabled={!canMoveUp}
          onClick={onMoveUp}
        >
          <ArrowUp aria-hidden='true' />
        </Button>

        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label={`Move ${categoryLabel} down`}
          disabled={!canMoveDown}
          onClick={onMoveDown}
        >
          <ArrowDown aria-hidden='true' />
        </Button>

        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label={`${label} ${categoryLabel}`}
          title={`${label} ${categoryLabel}`}
          onClick={onRemove}
          className={cn(removal === 'delete' && 'text-destructive')}
        >
          <Icon aria-hidden='true' />
        </Button>
      </div>
    </div>
  );
}

function ColorSwatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden='true'
      className='size-3 shrink-0 self-center'
      style={{ backgroundColor: `var(--task-${color})` }}
    />
  );
}
