import { useTranslation } from 'react-i18next';
import { IoArrowBack, IoCompassOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';

export function NotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[#e6ebe9] dark:bg-[#0c111d] text-slate-800 dark:text-slate-100">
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

      <section className="relative z-10 max-w-md w-full rounded-2xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6]/95 dark:bg-[#151c2c]/95 backdrop-blur-md p-8 shadow-2xl text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-700/20">
          <IoCompassOutline className="h-6 w-6" />
        </div>

        <span className="inline-block font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-900/60">
          {t('notFound.code')}
        </span>

        <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
          {t('notFound.title')}
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('notFound.description')}
        </p>

        <div className="pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/admin/dashboard', { replace: true })}
            leftIcon={<IoArrowBack className="h-4 w-4" />}
          >
            {t('notFound.backToDashboard')}
          </Button>
        </div>
      </section>
    </main>
  );
}
