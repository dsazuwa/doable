import Logo from '@/components/logo';
import ChangeDefaultsDialog from '../change-defaults';
import LogoutButton from './logout-button';
import MobileMenu from './mobile-menu';
import PlannerNav from './planner-nav';
import ThemeToggle from './theme-toggle';

type AppBarProps = { currentMonth: string };

export default function AppBar({ currentMonth }: AppBarProps) {
  return (
    <header className='border-border border-b max-sm:p-3'>
      <div className='mx-auto flex w-full flex-row flex-wrap items-center sm:container sm:min-h-16 sm:gap-3 sm:px-4'>
        <div className='flex min-w-0 grow'>
          <Logo />
        </div>

        <PlannerNav currentMonth={currentMonth} />

        <div className='hidden items-center gap-1 sm:flex sm:border-l sm:pl-3'>
          <ChangeDefaultsDialog />

          <ThemeToggle />

          <LogoutButton />
        </div>

        <MobileMenu />
      </div>
    </header>
  );
}
