import { ChevronDown, RotateCcw } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type { PlannerCategory } from '@/lib/types';
import { CategoryIcon } from '../category-icon';

type ArchivedCategoriesProps = {
  archivedCategories: PlannerCategory[];
  canRestore: boolean;
  onRestore: (category: PlannerCategory) => void;
};

export function ArchivedCategories({
  archivedCategories,
  canRestore,
  onRestore,
}: ArchivedCategoriesProps) {
  const count = archivedCategories.length;

  return (
    <Collapsible className='min-w-0'>
      <CollapsibleTrigger
        type='button'
        className='group/archive focus-visible:ring-ring flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm text-left text-base font-medium focus-visible:ring-2'
      >
        <span className='flex items-center gap-2'>
          Archived categories
          <Badge variant='secondary'>{count}</Badge>
        </span>

        <ChevronDown
          className='size-4 transition-transform group-data-panel-open/archive:rotate-180'
          aria-hidden='true'
        />
      </CollapsibleTrigger>

      <CollapsibleContent>
        <ul>
          {archivedCategories.map((category) => (
            <li
              key={category.id}
              className='flex items-center justify-between gap-3 py-2'
            >
              <span className='flex min-w-0 items-center gap-2 text-sm'>
                <CategoryIcon
                  name={category.icon}
                  className='size-4 shrink-0'
                  style={{ color: `var(--task-${category.color})` }}
                  aria-hidden='true'
                />
                <span className='min-w-0 wrap-break-word'>{category.name}</span>
              </span>

              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={!canRestore}
                aria-label={`Restore ${category.name}`}
                onClick={() => onRestore(category)}
              >
                <RotateCcw aria-hidden='true' />
                Restore
              </Button>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
