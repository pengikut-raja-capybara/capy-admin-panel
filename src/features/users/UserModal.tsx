import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { IoPersonAddOutline, IoPersonOutline, IoSaveOutline } from 'react-icons/io5';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { saveUser } from '@/features/users/usersSlice';
import type { UserFormPayload, UserRecord } from '@/features/users/usersTypes';
import { toastSuccess } from '@/utils/alert';
import { INPUT_LIMITS, validateEmail, validatePersonName } from '@/utils/validation';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: UserRecord | null;
}

export function UserModal({ isOpen, onClose, editingUser }: UserModalProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  const [name, setName] = useState(editingUser?.name ?? '');
  const [email, setEmail] = useState(editingUser?.email ?? '');
  const [role, setRole] = useState<UserFormPayload['role']>(
    editingUser?.role ?? 'staff',
  );
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      name: validatePersonName(name),
      email: validateEmail(email),
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) return;

    setIsSaving(true);
    try {
      await dispatch(
        saveUser({
          id: editingUser?.id,
          name: name.trim(),
          email: email.trim(),
          role,
          isActive: editingUser?.isActive ?? 'Y',
        }),
      ).unwrap();
      void toastSuccess(t('table.saveSuccess'));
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
      title={editingUser ? t('users.editTitle') : t('users.addTitle')}
      subtitle={t('users.modalSubtitle')}
      icon={
        editingUser ? (
          <IoPersonOutline className="h-4 w-4" />
        ) : (
          <IoPersonAddOutline className="h-4 w-4" />
        )
      }
      footer={
        <>
          <Button variant="outline" size="sm" disabled={isSaving} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form="user-modal-form"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </>
      }
    >
      <form id="user-modal-form" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={isSaving} className="space-y-4">
          <FormField
            label={t('users.name')}
            required
            error={errors.name}
            charCount={name.length}
            maxLength={INPUT_LIMITS.NAME}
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
            label={t('users.email')}
            required
            error={errors.email}
            charCount={email.length}
            maxLength={INPUT_LIMITS.EMAIL}
          >
            <Input
              type="email"
              value={email}
              maxLength={INPUT_LIMITS.EMAIL}
              hasError={Boolean(errors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
            />
          </FormField>

          <FormField label={t('users.role')} required>
            <Select
              options={[
                { label: 'Admin', value: 'admin' },
                { label: 'Manager', value: 'manager' },
                { label: 'Staff', value: 'staff' },
              ]}
              value={role}
              onChange={(val) => setRole(val as UserFormPayload['role'])}
              disabled={isSaving}
              searchable
            />
          </FormField>
        </fieldset>
      </form>
    </Modal>
  );
}
