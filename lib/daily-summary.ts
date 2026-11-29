import type { DailyPlan, PlannerDefaults, TaskCategory } from './types';

export type CategorySummary = {
  category: TaskCategory;
  allocatedMinutes: number;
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
  categories: PlannerDefaults['categories'],
): DailySummaryData {
  const rows: CategorySummary[] = categories.map((category) => ({
    category,
    allocatedMinutes: category.minutes,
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
    if (row) {
      row.plannedMinutes += planned;
      row.completedMinutes += completed;
    }
  }

  return {
    rows,
    plannedMinutes,
    completedMinutes,
    targetMinutes: plan.targetMinutes,
  };
}
