import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';

import { Toaster } from '@/components/ui/toast';
import { geistMono, montserrat, robotoSlab } from '@/lib/fonts';
import { cn } from '@/lib/utils';
import './globals.css';

export const metadata: Metadata = {
  title: 'Daily Focus',
  description:
    'Plan your day and track your deep work sessions. A Pomodoro planner built for the developer you are becoming.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      className={cn(
        'h-full antialiased',
        montserrat.variable,
        geistMono.variable,
        robotoSlab.variable,
      )}
      suppressHydrationWarning
    >
      <body className='flex min-h-full flex-col'>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem>
          <Toaster>{children}</Toaster>
        </ThemeProvider>
      </body>
    </html>
  );
}
