'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

import type { readPlannerDefaults } from '../_lib/read-planner-defaults';

type PlannerDefaultsResult = Awaited<ReturnType<typeof readPlannerDefaults>>;

type PlannerDefaultsDialogContextValue = {
  dialogOpen: boolean;
  dialogOpenedAt: Date | undefined;
  setDialogOpen: (open: boolean) => void;
};

type PlannerDefaultsDialogState = {
  open: boolean;
  openedAt?: Date;
};

const PlannerDefaultsContext = createContext<
  PlannerDefaultsResult | undefined
>(undefined);

const PlannerDefaultsDialogContext = createContext<
  PlannerDefaultsDialogContextValue | undefined
>(undefined);

type PlannerDefaultsProviderProps = {
  result: PlannerDefaultsResult;
  children: ReactNode;
};

export function PlannerDefaultsProvider({
  result,
  children,
}: PlannerDefaultsProviderProps) {
  return (
    <PlannerDefaultsContext.Provider value={result}>
      <PlannerDefaultsDialogProvider>{children}</PlannerDefaultsDialogProvider>
    </PlannerDefaultsContext.Provider>
  );
}

function PlannerDefaultsDialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<PlannerDefaultsDialogState>({
    open: false,
  });

  function setDialogOpen(open: boolean) {
    const openedAt = open ? new Date() : undefined;
    setDialog((current) => (open ? { open, openedAt } : { ...current, open }));
  }

  return (
    <PlannerDefaultsDialogContext.Provider
      value={{
        dialogOpen: dialog.open,
        dialogOpenedAt: dialog.openedAt,
        setDialogOpen,
      }}
    >
      {children}
    </PlannerDefaultsDialogContext.Provider>
  );
}

export function usePlannerDefaults() {
  const result = useContext(PlannerDefaultsContext);

  if (result === undefined) {
    throw new Error('Planner defaults require a PlannerDefaultsProvider.');
  }

  return result;
}

export function usePlannerDefaultsDialog() {
  const dialog = useContext(PlannerDefaultsDialogContext);

  if (dialog === undefined) {
    throw new Error('Planner defaults dialog requires a PlannerDefaultsProvider.');
  }

  return dialog;
}
