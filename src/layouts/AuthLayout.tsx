import { IoMoonOutline, IoSunnyOutline } from 'react-icons/io5';
import { Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { themeConfig } from '@/config/themeConfig';
import { toggleThemeMode } from '@/features/ui/uiSlice';

export function AuthLayout() {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((s) => s.ui.themeMode);

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#e6ebe9] dark:bg-[#0c111d] text-slate-800 dark:text-slate-100 transition-colors">
      {/* Subtle architectural grid + soft ambient orbs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(15, 118, 110, 0.22) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="pointer-events-none absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-teal-500/20 dark:bg-teal-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[420px] w-[420px] rounded-full bg-sky-500/20 dark:bg-sky-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[520px] w-[520px] rounded-full bg-emerald-400/10 dark:bg-teal-400/5 blur-3xl" />

      <header className="absolute inset-x-0 top-0 z-20 h-14 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/favicon.svg"
            alt={themeConfig.appName}
            className="h-8 w-8 rounded-lg shadow-sm"
          />
          <span className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">
            {themeConfig.appName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(toggleThemeMode())}
            aria-label="Toggle theme"
            className="h-8 w-8 p-0!"
          >
            {themeMode === 'dark' ? (
              <IoSunnyOutline className="h-4 w-4 text-amber-400" />
            ) : (
              <IoMoonOutline className="h-4 w-4 text-teal-700" />
            )}
          </Button>
        </div>
      </header>

      <main className="relative z-10 min-h-screen flex items-center justify-center px-4 py-16 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
