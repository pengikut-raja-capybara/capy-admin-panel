import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { IoFlagOutline, IoSaveOutline } from 'react-icons/io5';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select, type SelectOption } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { saveTarget } from '@/features/targets/targetsSlice';
import type { TargetRecord } from '@/features/targets/targetsTypes';
import { toastSuccess } from '@/utils/alert';
import {
  INPUT_LIMITS,
  sanitizeIntegerInput,
  validateDescription,
  validateNumberRange,
} from '@/utils/validation';

interface TargetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTarget: TargetRecord | null;
  initialMonth?: number;
  initialYear?: number;
}

export function TargetFormModal({
  isOpen,
  onClose,
  editingTarget,
  initialMonth,
  initialYear,
}: TargetFormModalProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const existingTargets = useAppSelector((s) => s.targets.items);
  const isEdit = Boolean(editingTarget);

  const [month, setMonth] = useState<string>(() =>
    String(editingTarget?.month ?? initialMonth ?? new Date().getMonth() + 1),
  );
  const [year, setYear] = useState<string>(() =>
    String(editingTarget?.year ?? initialYear ?? 2026),
  );
  const [targetAmount, setTargetAmount] = useState<string>(() =>
    editingTarget ? String(editingTarget.targetAmount) : '',
  );
  const [notes, setNotes] = useState<string>(() => editingTarget?.notes ?? '');
  const [errors, setErrors] = useState<{
    month?: string;
    year?: string;
    targetAmount?: string;
    notes?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const monthOptions = useMemo<SelectOption[]>(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'id-ID';
    const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
    return Array.from({ length: 12 }, (_, idx) => ({
      value: String(idx + 1),
      label: formatter.format(new Date(2026, idx, 1)),
    }));
  }, [i18n.language]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const monthNum = Number(month);
    const yearNum = year === '' ? Number.NaN : Number(year);
    const amountNum = targetAmount === '' ? Number.NaN : Number(targetAmount);

    const duplicate = existingTargets.some(
      (item) =>
        item.id !== editingTarget?.id &&
        item.month === monthNum &&
        item.year === yearNum,
    );

    const nextErrors = {
      month: duplicate ? t('targets.duplicatePeriod') : undefined,
      year: validateNumberRange(yearNum, 2020, 2100, true),
      targetAmount: validateNumberRange(amountNum, 1, 999_999_999_999, true),
      notes: validateDescription(notes),
    };

    if (
      nextErrors.month ||
      nextErrors.year ||
      nextErrors.targetAmount ||
      nextErrors.notes
    ) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(
        saveTarget({
          id: editingTarget?.id,
          month: monthNum,
          year: yearNum,
          targetAmount: amountNum,
          notes: notes.trim(),
          isActive: editingTarget?.isActive ?? 'Y',
        }),
      );
      void toastSuccess(
        isEdit ? t('form.updateSuccess') : t('form.createSuccess'),
      );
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
      title={isEdit ? t('targets.editTitle') : t('targets.createTitle')}
      subtitle={t('targets.subtitle')}
      icon={<IoFlagOutline className="h-4 w-4" />}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={onClose}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form="target-form"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </>
      }
    >
      <form id="target-form" onSubmit={(e) => void handleSubmit(e)}>
        <fieldset disabled={isSaving} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label={t('targets.month')}
              required
              error={errors.month}
            >
              <Select
                options={monthOptions}
                value={month}
                searchable={false}
                hasError={Boolean(errors.month)}
                onChange={(val) => {
                  setMonth(String(val));
                  if (errors.month) {
                    setErrors((p) => ({ ...p, month: undefined }));
                  }
                }}
              />
            </FormField>

            <FormField
              label={t('targets.year')}
              required
              error={errors.year}
            >
              <Input
                inputMode="numeric"
                value={year}
                maxLength={4}
                hasError={Boolean(errors.year)}
                onChange={(e) => {
                  setYear(sanitizeIntegerInput(e.target.value));
                  if (errors.year || errors.month) {
                    setErrors((p) => ({ ...p, year: undefined, month: undefined }));
                  }
                }}
              />
            </FormField>
          </div>

          <FormField
            label={t('targets.targetAmount')}
            required
            error={errors.targetAmount}
            helperText={
              targetAmount
                ? `Rp ${Number(targetAmount).toLocaleString('id-ID')}`
                : undefined
            }
          >
            <Input
              inputMode="numeric"
              value={targetAmount}
              maxLength={12}
              placeholder="100000000"
              hasError={Boolean(errors.targetAmount)}
              onChange={(e) => {
                setTargetAmount(sanitizeIntegerInput(e.target.value));
                if (errors.targetAmount) {
                  setErrors((p) => ({ ...p, targetAmount: undefined }));
                }
              }}
            />
          </FormField>

          <FormField
            label={t('targets.notes')}
            error={errors.notes}
            charCount={notes.length}
            maxLength={INPUT_LIMITS.DESCRIPTION}
          >
            <Textarea
              rows={2}
              value={notes}
              maxLength={INPUT_LIMITS.DESCRIPTION}
              hasError={Boolean(errors.notes)}
              onChange={(e) => {
                setNotes(e.target.value);
                if (errors.notes) setErrors((p) => ({ ...p, notes: undefined }));
              }}
            />
          </FormField>
        </fieldset>
      </form>
    </Modal>
  );
}
