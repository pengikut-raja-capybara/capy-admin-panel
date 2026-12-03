import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/common/Spinner';
import { themeConfig } from '@/config/themeConfig';

export function InitialAuthPage() {
  const { t } = useTranslation();

  return (
    <main
      role="status"
      aria-live="polite"
      className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[#e6ebe9] dark:bg-[#0c111d] text-slate-800 dark:text-slate-100"
    >
      {/* Matching dot-matrix texture + soft ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(15, 118, 110, 0.22) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="pointer-events-none absolute -top-36 -left-32 h-96 w-96 rounded-full bg-teal-500/20 dark:bg-teal-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-32 h-96 w-96 rounded-full bg-sky-500/20 dark:bg-sky-500/15 blur-3xl" />

      <section className="relative z-10 max-w-sm w-full rounded-2xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6]/95 dark:bg-[#151c2c]/95 backdrop-blur-md p-8 shadow-2xl flex flex-col items-center text-center gap-5">
        <div className="relative">
          <img
            src="/favicon.svg"
            alt={themeConfig.appName}
            className="h-14 w-14 rounded-2xl shadow-lg shadow-teal-700/25"
          />
          <span className="motion-safe:animate-ping absolute -inset-1 rounded-2xl bg-teal-500/20 -z-10" />
        </div>

        <div>
          <p className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            {themeConfig.appName}
          </p>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-700 dark:text-teal-400">
            Workspace
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <Spinner size="sm" />
          <span>{t('app.initializing')}</span>
        </div>
      </section>
    </main>
  );
}
