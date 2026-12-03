import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoEyeOffOutline,
  IoEyeOutline,
  IoKeyOutline,
  IoLockClosedOutline,
  IoSaveOutline,
} from 'react-icons/io5';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { changePassword } from '@/features/auth/authSlice';
import { toastSuccess } from '@/utils/alert';
import { INPUT_LIMITS, validatePassword } from '@/utils/validation';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: PasswordErrors = {
      currentPassword: validatePassword(currentPassword),
      newPassword: validatePassword(newPassword),
      confirmPassword:
        validatePassword(confirmPassword) ??
        (confirmPassword !== newPassword ? t('validation.passwordMismatch') : undefined),
    };
    setErrors(nextErrors);
    if (
      nextErrors.currentPassword ||
      nextErrors.newPassword ||
      nextErrors.confirmPassword
    ) {
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(changePassword({ currentPassword, newPassword })).unwrap();
      void toastSuccess(t('auth.changePasswordSuccess'));
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      disableClose={isSaving}
      maxWidthClass="max-w-md"
      title={t('auth.changePassword')}
      subtitle={t('auth.changePasswordSubtitle')}
      icon={<IoKeyOutline className="h-4 w-4" />}
      footer={
        <>
          <Button variant="outline" size="sm" disabled={isSaving} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form="change-password-form"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </>
      }
    >
      <form id="change-password-form" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={isSaving} className="space-y-4">
          <FormField
            label={t('auth.currentPassword')}
            required
            error={errors.currentPassword}
          >
            <div className="relative">
              <IoLockClosedOutline className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-700/70 dark:text-teal-400/70" />
              <Input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                maxLength={INPUT_LIMITS.PASSWORD_MAX}
                hasError={Boolean(errors.currentPassword)}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (errors.currentPassword)
                    setErrors((p) => ({ ...p, currentPassword: undefined }));
                }}
                className="pl-9 pr-9"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((p) => !p)}
                aria-label="Toggle current password"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showCurrent ? (
                  <IoEyeOffOutline className="h-4 w-4" />
                ) : (
                  <IoEyeOutline className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <FormField
            label={t('auth.newPassword')}
            required
            error={errors.newPassword}
          >
            <div className="relative">
              <IoLockClosedOutline className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-700/70 dark:text-teal-400/70" />
              <Input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                maxLength={INPUT_LIMITS.PASSWORD_MAX}
                hasError={Boolean(errors.newPassword)}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword)
                    setErrors((p) => ({ ...p, newPassword: undefined }));
                }}
                className="pl-9 pr-9"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                aria-label="Toggle new password"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showNew ? (
                  <IoEyeOffOutline className="h-4 w-4" />
                ) : (
                  <IoEyeOutline className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <FormField
            label={t('auth.confirmPassword')}
            required
            error={errors.confirmPassword}
          >
            <div className="relative">
              <IoLockClosedOutline className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-700/70 dark:text-teal-400/70" />
              <Input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                maxLength={INPUT_LIMITS.PASSWORD_MAX}
                hasError={Boolean(errors.confirmPassword)}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword)
                    setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                className="pl-9 pr-9"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label="Toggle confirm password"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showConfirm ? (
                  <IoEyeOffOutline className="h-4 w-4" />
                ) : (
                  <IoEyeOutline className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>
        </fieldset>
      </form>
    </Modal>
  );
}
