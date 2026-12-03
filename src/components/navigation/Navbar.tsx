import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoKeyOutline,
  IoLogOutOutline,
  IoMenu,
  IoMoonOutline,
  IoSunnyOutline,
  IoTimeOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { Tooltip } from '@/components/common/Tooltip';
import { ChangePasswordModal } from '@/features/auth/ChangePasswordModal';
import { logoutUser } from '@/features/auth/authSlice';
import {
  setMobileSidebarOpen,
  toggleSidebar,
  toggleThemeMode,
} from '@/features/ui/uiSlice';
import { confirmAction, toastSuccess } from '@/utils/alert';
import { formatDate } from '@/utils/date';

export function Navbar() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const themeMode = useAppSelector((s) => s.ui.themeMode);
  const [now, setNow] = useState(() => new Date());
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const initials = (user?.name ?? 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    const confirmed = await confirmAction({
      title: t('auth.logoutConfirmTitle'),
      text: t('auth.logoutConfirmText'),
      confirmText: t('nav.logout'),
      isDanger: true,
    });
    if (!confirmed) return;
    await dispatch(logoutUser());
    void toastSuccess(t('auth.logoutSuccess'));
    navigate('/auth/login', { replace: true });
  };

  const themeLabel = themeMode === 'dark' ? t('app.lightMode') : t('app.darkMode');

  return (
    <header className="relative z-20 h-14 sticky top-0 px-4 sm:px-5 flex items-center justify-between border-b border-[#d2dbd8] dark:border-slate-800 bg-[#f5f7f6]/95 dark:bg-[#151c2c]/90 backdrop-blur-md">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-teal-600 via-emerald-500 to-sky-500" />

      {/* Left: Sidebar Toggle & Live Clock */}
      <div className="flex items-center gap-2.5">
        <Tooltip content={t('nav.toggleSidebar')} align="left">
          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
            aria-label={t('nav.toggleSidebar')}
          >
            <IoMenu className="h-5 w-5" />
          </button>
        </Tooltip>

        <button
          type="button"
          onClick={() => dispatch(setMobileSidebarOpen(true))}
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Open menu"
        >
          <IoMenu className="h-5 w-5" />
        </button>

        <Tooltip content={t('nav.currentTime')}>
          <span className="hidden sm:inline-flex h-8 items-center gap-1.5 px-3 rounded-lg text-xs font-medium tabular-nums bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200/70 dark:border-teal-900/60">
            <IoTimeOutline className="h-3.5 w-3.5 shrink-0" />
            {formatDate(now, 'dddd, DD MMM YYYY · HH:mm:ss')}
          </span>
        </Tooltip>
      </div>

      {/* Right: Preferences | User & Account Actions */}
      <div className="flex items-center gap-2">
        <Tooltip content={t('nav.switchLanguage')}>
          <LanguageSwitch />
        </Tooltip>

        <Tooltip content={themeLabel}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(toggleThemeMode())}
            aria-label={themeLabel}
            className="h-8 w-8 p-0!"
          >
            {themeMode === 'dark' ? (
              <IoSunnyOutline className="h-4 w-4 text-amber-400" />
            ) : (
              <IoMoonOutline className="h-4 w-4 text-teal-700" />
            )}
          </Button>
        </Tooltip>

        <div className="hidden sm:block h-5 w-px bg-[#d2dbd8] dark:bg-slate-800 mx-0.5" />

        <div className="hidden sm:flex h-8 items-center gap-2 pr-1">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-teal-600 to-sky-600 text-white text-xs font-bold flex items-center justify-center shadow-xs shrink-0">
            {initials}
          </div>
          <div className="flex flex-col text-left leading-tight">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {user?.name ?? 'Admin'}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {user?.email}
            </span>
          </div>
        </div>

        <Tooltip content={t('auth.changePassword')}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPasswordModalOpen(true)}
            aria-label={t('auth.changePassword')}
            className="h-8 w-8 p-0!"
          >
            <IoKeyOutline className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          </Button>
        </Tooltip>

        <Tooltip content={t('nav.logout')} align="right">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            leftIcon={<IoLogOutOutline className="h-4 w-4 text-rose-500" />}
            className="h-8 px-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </Button>
        </Tooltip>
      </div>

      <ChangePasswordModal
        key={passwordModalOpen ? 'pw-open' : 'pw-closed'}
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </header>
  );
}
