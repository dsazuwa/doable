import Logo from '@/components/logo';
import ChangeDefaultsDialog from '../change-defaults';
import LogoutButton from './logout-button';
import PlannerNav from './planner-nav';
import ThemeToggle from './theme-toggle';

type AppBarProps = { currentMonth: string };

export default function AppBar({ currentMonth }: AppBarProps) {
  return (
    <header className='border-border border-b'>
      <div className='mx-auto grid w-full grid-cols-[1fr_auto] items-center sm:container sm:min-h-16 sm:grid-cols-[1fr_auto_auto] sm:gap-3 sm:px-4'>
        <div className='flex min-w-0 max-sm:p-3'>
          <Logo />
        </div>

        <PlannerNav currentMonth={currentMonth} />

        <div className='flex items-center gap-1 max-sm:pr-3 sm:border-l sm:pl-3'>
          <ChangeDefaultsDialog />

          <ThemeToggle />

          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
