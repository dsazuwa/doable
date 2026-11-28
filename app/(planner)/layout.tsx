import { getPlannerDefaultsAction } from '@/app/actions/planner-defaults';

import AppBar from './_components/layout/app-bar';
import Footer from './_components/layout/footer';

import { PlannerDefaultsProvider } from './_components/planner-defaults-provider';

export default async function PlannerLayout({ children }: LayoutProps<'/'>) {
  const defaultsResult = await getPlannerDefaultsAction();

  return (
    <PlannerDefaultsProvider result={defaultsResult}>
      <AppBar />

      <main className='flex flex-1 flex-col'>
        <div className='gap-planner pt-planner container mx-auto flex h-full flex-1 flex-col px-4'>
          {children}
        </div>
      </main>

      <Footer />
    </PlannerDefaultsProvider>
  );
}
