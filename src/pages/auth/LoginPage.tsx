import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoEyeOffOutline,
  IoEyeOutline,
  IoGlobeOutline,
  IoGridOutline,
  IoLockClosedOutline,
  IoMailOutline,
  IoStatsChartOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { themeConfig } from '@/config/themeConfig';
import { loginUser } from '@/features/auth/authSlice';
import { alertError, toastSuccess } from '@/utils/alert';
import { INPUT_LIMITS, validateEmail, validatePassword } from '@/utils/validation';

export function LoginPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isLoading = useAppSelector((s) => s.auth.isLoading);

  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    const res = await dispatch(loginUser({ email: email.trim(), password }));
    if (loginUser.fulfilled.match(res)) {
      void toastSuccess(t('auth.loginSuccess'));
      navigate('/admin/dashboard', { replace: true });
    } else {
      await alertError(t('auth.loginFailed'));
    }
  };

  const features = [
    { icon: IoStatsChartOutline, text: t('auth.feature1') },
    { icon: IoGridOutline, text: t('auth.feature2') },
    { icon: IoGlobeOutline, text: t('auth.feature3') },
  ];

  return (
    <section className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 rounded-2xl border border-[#d2dbd8] dark:border-slate-800 shadow-2xl overflow-hidden">
      {/* Left Brand Panel */}
      <div className="relative hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-slate-800 via-teal-800 to-teal-700 text-white overflow-hidden">
        <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -left-12 -bottom-12 h-48 w-48 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt={themeConfig.appName}
              className="h-9 w-9 rounded-xl shadow-md"
            />
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-white/15 text-teal-50">
              {t('auth.heroBadge')}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold leading-snug tracking-tight">
            {t('auth.heroTitle')}
          </h2>
          <p className="text-xs text-teal-100/90 leading-relaxed">
            {t('auth.heroDesc')}
          </p>
        </div>

        <ul className="relative z-10 space-y-3 mt-8">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.text} className="flex items-center gap-3 text-xs text-teal-50">
                <span className="h-7 w-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-teal-200" />
                </span>
                <span>{item.text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right Form Panel */}
      <div className="p-6 sm:p-8 bg-[#f5f7f6] dark:bg-[#151c2c] border-t-2 border-t-teal-600 md:border-t-0 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-6">
          <img
            src="/favicon.svg"
            alt={themeConfig.appName}
            className="h-9 w-9 rounded-lg shadow-xs shrink-0"
          />
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t('auth.loginTitle')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('auth.loginSubtitle')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label={t('auth.email')} required error={errors.email}>
            <div className="relative">
              <IoMailOutline className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-700/70 dark:text-teal-400/70" />
              <Input
                type="email"
                value={email}
                maxLength={INPUT_LIMITS.EMAIL}
                hasError={Boolean(errors.email)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder={t('auth.emailPlaceholder')}
                className="pl-9"
              />
            </div>
          </FormField>

          <FormField label={t('auth.password')} required error={errors.password}>
            <div className="relative">
              <IoLockClosedOutline className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-700/70 dark:text-teal-400/70" />
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                maxLength={INPUT_LIMITS.PASSWORD_MAX}
                hasError={Boolean(errors.password)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder={t('auth.passwordPlaceholder')}
                className="pl-9 pr-9"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? (
                  <IoEyeOffOutline className="h-4 w-4" />
                ) : (
                  <IoEyeOutline className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <p className="text-xs text-teal-800 dark:text-teal-300 bg-teal-50/90 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-900/60 px-3 py-2 rounded-lg">
            {t('auth.demoHint')}
          </p>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full h-10"
          >
            {t('auth.loginButton')}
          </Button>
        </form>
      </div>
    </section>
  );
}
