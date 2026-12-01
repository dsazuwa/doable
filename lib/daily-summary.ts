import type { DailyPlan, TaskCategory } from './types';

export type CategorySummary = {
  category: TaskCategory;
  plannedMinutes: number;
  completedMinutes: number;
};

export type DailySummaryData = {
  rows: CategorySummary[];
  plannedMinutes: number;
  completedMinutes: number;
  targetMinutes: number | undefined;
};

export function getDailySummary(
  plan: DailyPlan,
  categories: TaskCategory[],
): DailySummaryData {
  const rows: CategorySummary[] = categories.map((category) => ({
    category,
    plannedMinutes: 0,
    completedMinutes: 0,
  }));
  const rowsById = new Map(rows.map((row) => [row.category.id, row]));
  let plannedMinutes = 0;
  let completedMinutes = 0;

  for (const task of plan.tasks) {
    const planned = task.status === 'skipped' ? 0 : task.durationMinutes;
    const completed = task.status === 'completed' ? task.durationMinutes : 0;
    plannedMinutes += planned;
    completedMinutes += completed;

    const row = rowsById.get(task.category.id);
    rowsById.set(task.category.id, {
      category: task.category,
      plannedMinutes: (row?.plannedMinutes ?? 0) + planned,
      completedMinutes: (row?.completedMinutes ?? 0) + completed,
    });
  }

  return {
    rows: [...rowsById.values()],
    plannedMinutes,
    completedMinutes,
    targetMinutes: plan.targetMinutes,
  };
}
