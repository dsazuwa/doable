import type {
  PlannerCategory,
  PlannerDefaults,
  SavedPlannerDefaults,
} from '@/lib/types';

export const MAX_CATEGORIES = 8;

export type DefaultsDraft = {
  categories: PlannerCategory[];
  archivedCategories: PlannerCategory[];
  timezone: string;
  targetHours: string;
};

export function toDefaultsDraft(defaults?: SavedPlannerDefaults): DefaultsDraft {
  const categories = defaults?.categories ?? [];

  return {
    categories: categories.filter((category) => !category.archived),
    archivedCategories: categories.filter((category) => category.archived),
    timezone: defaults?.timezone ?? '',
    targetHours: defaults ? String(defaults.targetMinutes / 60) : '8',
  };
}

type DefaultsDraftValidation =
  { data: PlannerDefaults; error?: never } | { error: string };

export function validateDefaultsDraft(
  draft: DefaultsDraft,
): DefaultsDraftValidation {
  if (draft.categories.length === 0) {
    return { error: 'Add at least one category.' };
  }

  const targetMinutes = Number(draft.targetHours) * 60;
  if (targetMinutes < 15 || targetMinutes > 1440 || targetMinutes % 15 !== 0) {
    return {
      error:
        'Choose a daily target from 15 minutes to 24 hours in 15-minute increments.',
    };
  }

  if (draft.categories.length > MAX_CATEGORIES) {
    return { error: `Choose up to ${MAX_CATEGORIES} categories.` };
  }

  const categories = draft.categories.map(({ id, name, color, icon }) => ({
    id,
    name: name.trim(),
    color,
    icon,
  }));

  if (categories.some(({ name }) => !name)) {
    return { error: 'Enter a name for every category.' };
  }

  return {
    data: {
      timezone: draft.timezone,
      targetMinutes,
      categories,
    },
  };
}

export function arePlannerDefaultsEqual(
  next: PlannerDefaults,
  saved: PlannerDefaults,
): boolean {
  return (
    next.timezone === saved.timezone &&
    next.targetMinutes === saved.targetMinutes &&
    next.categories.length === saved.categories.length &&
    next.categories.every(({ id, name, color, icon }, index) => {
      const category = saved.categories[index];

      return (
        id === category.id &&
        name === category.name &&
        color === category.color &&
        icon === category.icon
      );
    })
  );
}
