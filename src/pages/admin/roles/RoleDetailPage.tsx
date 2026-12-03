import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoArrowBack,
  IoCheckmarkCircle,
  IoChevronDown,
  IoCloseOutline,
  IoCreateOutline,
  IoKeyOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoShieldCheckmarkOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import {
  countActivePermissions,
  deleteRole,
  toggleRoleStatus,
} from '@/features/roles/rolesSlice';
import {
  ALL_PERMISSION_ACTIONS,
  ROLE_MODULES,
} from '@/features/roles/rolesTypes';
import { confirmAction, confirmDelete, toastSuccess } from '@/utils/alert';
import { formatDateTime, formatRelativeTime } from '@/utils/date';

export function RoleDetailPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const role = useAppSelector((s) => s.roles.items.find((r) => r.id === id));

  useEffect(() => {
    if (!actionMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(e.target as Node)
      ) {
        setActionMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [actionMenuOpen]);

  if (!role) {
    return (
      <section className="w-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 bg-[#f5f7f6] dark:bg-slate-900 p-8 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t('table.noRows')}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/admin/roles')}
        >
          {t('common.back')}
        </Button>
      </section>
    );
  }

  const isActive = role.isActive === 'Y';
  const totalPermissions = countActivePermissions(role.permissions);

  const handleToggleStatus = async () => {
    setActionMenuOpen(false);
    const ok = await confirmAction({
      title: isActive
        ? t('table.deactivateConfirmTitle')
        : t('table.activateConfirmTitle'),
      text: isActive
        ? t('table.deactivateConfirmText')
        : t('table.activateConfirmText'),
      confirmText: isActive ? t('table.deactivate') : t('table.activate'),
      isDanger: isActive,
    });
    if (!ok) return;

    await dispatch(toggleRoleStatus(role.id));
    void toastSuccess(
      isActive ? t('table.deactivateSuccess') : t('table.activateSuccess'),
    );
  };

  const handleDelete = async () => {
    setActionMenuOpen(false);
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteRole(role.id));
    void toastSuccess(t('table.deleteSuccess'));
    navigate('/admin/roles');
  };

  return (
    <div className="flex flex-col lg:h-full min-h-0 gap-4 lg:overflow-hidden">
      {/* Header Bar */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/roles')}
            title={t('common.back')}
            className="h-9 w-9 p-0! rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#e6ebe9] dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700"
          >
            <IoArrowBack className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {role.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {isActive ? t('status.active') : t('status.inactive')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('roles.detailTitle')} · {totalPermissions} {t('roles.permissionsCount')}
            </p>
          </div>
        </div>

        {/* Action Dropdown */}
        <div ref={actionMenuRef} className="relative">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setActionMenuOpen((prev) => !prev)}
            rightIcon={
              <IoChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  actionMenuOpen ? 'rotate-180' : ''
                }`}
              />
            }
          >
            {t('table.actions')}
          </Button>

          {actionMenuOpen && (
            <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#f5f7f6] dark:bg-slate-800 shadow-lg py-1 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  navigate(`/admin/roles/${role.id}/edit`);
                }}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <IoCreateOutline className="h-4 w-4 text-primary shrink-0" />
                <span>{t('common.edit')}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleStatus()}
                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
              >
                {isActive ? (
                  <>
                    <IoLockClosedOutline className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{t('table.deactivate')}</span>
                  </>
                ) : (
                  <>
                    <IoLockOpenOutline className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{t('table.activate')}</span>
                  </>
                )}
              </button>

              <div className="my-1 border-t border-slate-200 dark:border-slate-700" />

              <button
                type="button"
                onClick={() => void handleDelete()}
                className="w-full px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <IoTrashOutline className="h-4 w-4 shrink-0" />
                <span>{t('common.delete')}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Split Body: Left Role Info & Audit (natural height), Right Permission Matrix */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:overflow-hidden">
        {/* Left Column: Natural-height stacked cards */}
        <div className="lg:col-span-4 flex flex-col gap-4 lg:max-h-full lg:overflow-y-auto">
          <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <IoShieldCheckmarkOutline className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {t('roles.name')} &amp; {t('roles.description')}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t('roles.infoSubtitle')}
                </p>
              </div>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('roles.name')}
                </p>
                <p className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  {role.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('roles.description')}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {role.description || '-'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef]/70 dark:bg-slate-800/40 px-3 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t('roles.usersCount')}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {role.usersCount}
                  </p>
                </div>

                <div className="rounded-lg border border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef]/70 dark:bg-slate-800/40 px-3 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t('roles.permissionsCount')}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-teal-700 dark:text-teal-400">
                    {totalPermissions}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-amber-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t('roles.createdAt')}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {formatDateTime(role.createdAt)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formatRelativeTime(role.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t('roles.updatedAt')}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {formatDateTime(role.updatedAt)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formatRelativeTime(role.updatedAt)}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Permission Matrix Card */}
        <section className="lg:col-span-8 lg:h-full flex flex-col min-h-0 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="shrink-0 px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <IoKeyOutline className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t('roles.matrixTitle')}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('roles.matrixSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 z-10 bg-[#edf1ef] dark:bg-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400 border-b border-[#d2dbd8] dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5 min-w-36">{t('roles.module')}</th>
                  {ALL_PERMISSION_ACTIONS.map((action) => (
                    <th
                      key={action}
                      className="px-2.5 py-2.5 text-center whitespace-nowrap"
                    >
                      {t(`roles.${action}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d2dbd8] dark:divide-slate-800">
                {ROLE_MODULES.map((mod) => {
                  const granted = role.permissions[mod.key] ?? [];
                  return (
                    <tr
                      key={mod.key}
                      className="hover:bg-teal-50/40 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {t(mod.labelKey)}
                      </td>
                      {ALL_PERMISSION_ACTIONS.map((action) => {
                        const supported = mod.supportedActions.includes(action);
                        if (!supported) {
                          return (
                            <td
                              key={action}
                              className="px-2.5 py-2.5 text-center text-slate-300 dark:text-slate-600"
                            >
                              —
                            </td>
                          );
                        }
                        const hasPerm = granted.includes(action);
                        return (
                          <td key={action} className="px-2.5 py-2.5 text-center">
                            {hasPerm ? (
                              <IoCheckmarkCircle className="inline-block h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <IoCloseOutline className="inline-block h-4 w-4 text-slate-400 dark:text-slate-500" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
