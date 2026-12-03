import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { LanguageCode } from '@/config/themeConfig';
import { setLanguage } from '@/features/ui/uiSlice';

export function LanguageSwitch() {
  const dispatch = useAppDispatch();
  const language = useAppSelector((s) => s.ui.language);

  const options: LanguageCode[] = ['id', 'en'];

  const handleToggle = () => {
    const next: LanguageCode = language === 'id' ? 'en' : 'id';
    dispatch(setLanguage(next));
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={language === 'en'}
      aria-label="Language switch"
      onClick={handleToggle}
      className="h-8 inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 transition-colors"
    >
      {options.map((lang) => {
        const active = language === lang;
        return (
          <span
            key={lang}
            className={`h-full px-2.5 text-xs font-bold uppercase rounded-md inline-flex items-center justify-center transition-all ${
              active
                ? 'bg-teal-700 dark:bg-teal-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {lang}
          </span>
        );
      })}
    </button>
  );
}
