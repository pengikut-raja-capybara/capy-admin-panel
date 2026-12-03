import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoColorPaletteOutline,
  IoPersonOutline,
  IoSaveOutline,
  IoSettingsOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { Select } from '@/components/common/Select';
import {
  themeConfig,
  type CurrencyUnit,
  type ThemeMode,
} from '@/config/themeConfig';
import { setCurrencyUnit, setThemeMode } from '@/features/ui/uiSlice';
import { toastSuccess } from '@/utils/alert';
import {
  INPUT_LIMITS,
  sanitizeIntegerInput,
  validateEmail,
  validateNumberRange,
  validatePersonName,
  validateSafeText,
} from '@/utils/validation';

export function SettingsPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const themeMode = useAppSelector((s) => s.ui.themeMode);
  const currencyUnit = useAppSelector((s) => s.ui.currencyUnit);

  const [workspaceName, setWorkspaceName] = useState<string>(themeConfig.appName);
  const [adminName, setAdminName] = useState<string>(user?.name ?? 'Administrator');
  const [adminEmail, setAdminEmail] = useState<string>(
    user?.email ?? 'admin@example.com',
  );
  const [emailAlerts, setEmailAlerts] = useState<boolean>(true);
  const [sessionTimeout, setSessionTimeout] = useState<string>('60');
  const [errors, setErrors] = useState<{
    workspaceName?: string;
    adminName?: string;
    adminEmail?: string;
    sessionTimeout?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const timeoutNum = sessionTimeout === '' ? Number.NaN : Number(sessionTimeout);
    const nextErrors = {
      workspaceName: validateSafeText(workspaceName, 60),
      adminName: validatePersonName(adminName),
      adminEmail: validateEmail(adminEmail),
      sessionTimeout: validateNumberRange(timeoutNum, 5, 1440, true),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      void toastSuccess(t('settings.saveSuccess'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="w-full flex flex-col lg:h-full min-h-0 gap-4">
      <header className="shrink-0 sm:h-[68px] min-h-[68px] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoSettingsOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {t('settings.title')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('settings.subtitle')}
            </p>
          </div>
        </div>

        <Button
          type="submit"
          form="settings-form"
          size="sm"
          isLoading={isSaving}
          leftIcon={<IoSaveOutline className="h-4 w-4" />}
        >
          {t('common.save')}
        </Button>
      </header>

      <form
        id="settings-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 min-h-0 flex flex-col"
      >
        <fieldset
          disabled={isSaving}
          className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs divide-y divide-[#dde4e1] dark:divide-slate-800"
        >
          {/* Section 1: General & Profile */}
          <section className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <IoPersonOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('settings.tabGeneral')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('settings.workspaceName')} &amp; {t('settings.adminName')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label={t('settings.workspaceName')}
                required
                error={errors.workspaceName}
                charCount={workspaceName.length}
                maxLength={60}
                className="sm:col-span-2"
              >
                <Input
                  value={workspaceName}
                  maxLength={60}
                  hasError={Boolean(errors.workspaceName)}
                  onChange={(e) => {
                    setWorkspaceName(e.target.value);
                    if (errors.workspaceName)
                      setErrors((p) => ({ ...p, workspaceName: undefined }));
                  }}
                />
              </FormField>

              <FormField
                label={t('settings.adminName')}
                required
                error={errors.adminName}
                charCount={adminName.length}
                maxLength={INPUT_LIMITS.NAME}
              >
                <Input
                  value={adminName}
                  maxLength={INPUT_LIMITS.NAME}
                  hasError={Boolean(errors.adminName)}
                  onChange={(e) => {
                    setAdminName(e.target.value);
                    if (errors.adminName)
                      setErrors((p) => ({ ...p, adminName: undefined }));
                  }}
                />
              </FormField>

              <FormField
                label={t('settings.adminEmail')}
                required
                error={errors.adminEmail}
                charCount={adminEmail.length}
                maxLength={INPUT_LIMITS.EMAIL}
              >
                <Input
                  type="email"
                  value={adminEmail}
                  maxLength={INPUT_LIMITS.EMAIL}
                  hasError={Boolean(errors.adminEmail)}
                  onChange={(e) => {
                    setAdminEmail(e.target.value);
                    if (errors.adminEmail)
                      setErrors((p) => ({ ...p, adminEmail: undefined }));
                  }}
                />
              </FormField>
            </div>
          </section>

          {/* Section 2: Appearance, Language & Reporting Unit */}
          <section className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <IoColorPaletteOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('settings.tabAppearance')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('settings.themeMode')}, {t('settings.language')}, &amp;{' '}
                  {t('settings.currencyUnit')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t('settings.themeMode')}>
                <Select
                  options={[
                    { label: t('app.lightMode'), value: 'light' },
                    { label: t('app.darkMode'), value: 'dark' },
                  ]}
                  value={themeMode}
                  onChange={(val) => dispatch(setThemeMode(val as ThemeMode))}
                  searchable={false}
                  disabled={isSaving}
                />
              </FormField>

              <FormField label={t('settings.language')}>
                <div className="h-9 flex items-center">
                  <LanguageSwitch />
                </div>
              </FormField>

              <FormField
                label={t('settings.currencyUnit')}
                helperText={t('settings.currencyUnitHint')}
                className="sm:col-span-2"
              >
                <Select
                  options={[
                    {
                      label: t('settings.currencyUnits.million'),
                      value: 'million',
                    },
                    {
                      label: t('settings.currencyUnits.thousand'),
                      value: 'thousand',
                    },
                    {
                      label: t('settings.currencyUnits.billion'),
                      value: 'billion',
                    },
                    {
                      label: t('settings.currencyUnits.full'),
                      value: 'full',
                    },
                  ]}
                  value={currencyUnit}
                  onChange={(val) =>
                    dispatch(setCurrencyUnit(String(val) as CurrencyUnit))
                  }
                  searchable={false}
                  disabled={isSaving}
                />
              </FormField>
            </div>
          </section>

          {/* Section 3: Notifications & Security */}
          <section className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <IoShieldCheckmarkOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('settings.tabPreferences')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('settings.emailAlerts')} &amp; {t('settings.sessionTimeout')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div className="sm:col-span-2 flex items-center justify-between gap-4 p-3.5 rounded-xl border border-[#d2dbd8] dark:border-slate-800 bg-white/60 dark:bg-slate-800/30">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t('settings.emailAlerts')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Login, import, &amp; status changes
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="h-4 w-4 accent-teal-700 cursor-pointer"
                />
              </div>

              <FormField
                label={t('settings.sessionTimeout')}
                required
                error={errors.sessionTimeout}
              >
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="60"
                  maxLength={4}
                  value={sessionTimeout}
                  hasError={Boolean(errors.sessionTimeout)}
                  onChange={(e) => {
                    setSessionTimeout(sanitizeIntegerInput(e.target.value));
                    if (errors.sessionTimeout)
                      setErrors((p) => ({ ...p, sessionTimeout: undefined }));
                  }}
                  className="tabular-nums"
                />
              </FormField>
            </div>
          </section>
        </fieldset>
      </form>
    </article>
  );
}
