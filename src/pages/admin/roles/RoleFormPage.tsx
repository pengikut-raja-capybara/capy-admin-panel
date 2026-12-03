import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoKeyOutline,
  IoSaveOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import {
  createEmptyPermissions,
  saveRole,
} from '@/features/roles/rolesSlice';
import {
  ALL_PERMISSION_ACTIONS,
  ROLE_MODULES,
  type PermissionAction,
  type RoleModuleKey,
  type RolePermissionsMap,
  type RoleRecord,
} from '@/features/roles/rolesTypes';
import { toastSuccess } from '@/utils/alert';
import {
  INPUT_LIMITS,
  validateDescription,
  validateSafeText,
} from '@/utils/validation';

export function RoleFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const existingRole = useAppSelector((s) =>
    id ? s.roles.items.find((r) => r.id === id) : undefined,
  );

  if (id && !existingRole) {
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

  return (
    <RoleFormInner
      key={existingRole?.id ?? 'create'}
      existingRole={existingRole}
    />
  );
}

function RoleFormInner({ existingRole }: { existingRole?: RoleRecord }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isEdit = Boolean(existingRole);

  const [name, setName] = useState(() => existingRole?.name ?? '');
  const [description, setDescription] = useState(
    () => existingRole?.description ?? '',
  );
  const [permissions, setPermissions] = useState<RolePermissionsMap>(() => {
    if (!existingRole) return createEmptyPermissions();
    const copy = createEmptyPermissions();
    for (const mod of ROLE_MODULES) {
      copy[mod.key] = [...(existingRole.permissions[mod.key] ?? [])];
    }
    return copy;
  });

  const [errors, setErrors] = useState<{
    name?: string;
    description?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const cancelTarget =
    isEdit && existingRole ? `/admin/roles/${existingRole.id}` : '/admin/roles';

  const handleTogglePermission = (
    modKey: RoleModuleKey,
    action: PermissionAction,
  ) => {
    setPermissions((prev) => {
      const current = prev[modKey] ?? [];
      const exists = current.includes(action);
      return {
        ...prev,
        [modKey]: exists
          ? current.filter((a) => a !== action)
          : [...current, action],
      };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors = {
      name: validateSafeText(name, INPUT_LIMITS.NAME),
      description: validateDescription(description),
    };
    if (nextErrors.name || nextErrors.description) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(
        saveRole({
          id: existingRole?.id,
          name: name.trim(),
          description: description.trim(),
          permissions,
          isActive: existingRole?.isActive ?? 'Y',
        }),
      );
      void toastSuccess(
        isEdit ? t('form.updateSuccess') : t('form.createSuccess'),
      );
      navigate(cancelTarget);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col lg:h-full min-h-0 gap-4 lg:overflow-hidden"
    >
      {/* Header Bar */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-100/80 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <IoShieldCheckmarkOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {isEdit ? t('roles.editTitle') : t('roles.createTitle')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('roles.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => navigate(cancelTarget)}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </div>
      </header>

      <fieldset
        disabled={isSaving}
        className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:overflow-hidden"
      >
        {/* Left: Role Info Card */}
        <section className="lg:col-span-4 flex flex-col min-h-0 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="shrink-0 px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <IoShieldCheckmarkOutline className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t('roles.name')} &amp; {t('roles.description')}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('roles.infoSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            <FormField
              label={t('roles.name')}
              required
              error={errors.name}
            >
              <Input
                value={name}
                maxLength={INPUT_LIMITS.NAME}
                hasError={Boolean(errors.name)}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
              />
            </FormField>

            <FormField
              label={t('roles.description')}
              error={errors.description}
              charCount={description.length}
              maxLength={INPUT_LIMITS.DESCRIPTION}
            >
              <Textarea
                rows={4}
                value={description}
                maxLength={INPUT_LIMITS.DESCRIPTION}
                hasError={Boolean(errors.description)}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((p) => ({ ...p, description: undefined }));
                  }
                }}
              />
            </FormField>
          </div>
        </section>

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
                  const granted = permissions[mod.key] ?? [];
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
                        const checked = granted.includes(action);
                        return (
                          <td key={action} className="px-2.5 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                handleTogglePermission(mod.key, action)
                              }
                              aria-label={`${t(mod.labelKey)} - ${t(
                                `roles.${action}`,
                              )}`}
                              className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 accent-teal-600 cursor-pointer"
                            />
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
      </fieldset>
    </form>
  );
}
