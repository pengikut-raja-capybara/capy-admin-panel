import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCloudUploadOutline,
  IoDownloadOutline,
  IoSaveOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { importUsers } from '@/features/users/usersSlice';
import type { UserFormPayload } from '@/features/users/usersTypes';
import { alertError, toastSuccess } from '@/utils/alert';
import { downloadImportTemplate, parseExcelFile } from '@/utils/excelImport';
import {
  INPUT_LIMITS,
  validateAllowedOption,
  validateEmail,
  validatePersonName,
} from '@/utils/validation';

const ALLOWED_ROLES = ['admin', 'manager', 'staff'] as const;

interface UserImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EditableUserRow {
  rowKey: string;
  name: string;
  email: string;
  role: UserFormPayload['role'];
}

export function UserImportModal({ isOpen, onClose }: UserImportModalProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<EditableUserRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const templateColumns = useMemo(
    () => [
      { header: t('users.name'), key: 'name', sample: 'Rina Kusuma', width: 24 },
      { header: t('users.email'), key: 'email', sample: 'rina.kusuma@example.com', width: 28 },
      {
        header: t('users.role'),
        key: 'role',
        sample: 'staff',
        width: 14,
        options: ALLOWED_ROLES,
      },
    ],
    [t],
  );

  const validatedRows = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        errors: {
          name: validatePersonName(r.name),
          email: validateEmail(r.email),
          role: validateAllowedOption(r.role, ALLOWED_ROLES),
        },
      })),
    [rows],
  );

  const invalidCount = validatedRows.filter(
    (r) => r.errors.name || r.errors.email || r.errors.role,
  ).length;
  const canSubmit = rows.length > 0 && invalidCount === 0 && !isImporting;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseExcelFile(file, templateColumns);
      if (parsed.length === 0) {
        await alertError(t('import.emptyFile'));
        return;
      }
      setFileName(file.name);
      setRows(
        parsed.map((item, idx) => ({
          rowKey: `${Date.now()}-${idx}`,
          name: item.name ?? '',
          email: item.email ?? '',
          role: (item.role ?? '').toLowerCase() as UserFormPayload['role'],
        })),
      );
    } catch {
      await alertError(t('import.parseError'));
    } finally {
      e.target.value = '';
    }
  };

  const updateRow = (
    rowKey: string,
    patch: Partial<Omit<EditableUserRow, 'rowKey'>>,
  ) => {
    setRows((prev) =>
      prev.map((r) => (r.rowKey === rowKey ? { ...r, ...patch } : r)),
    );
  };

  const removeRow = (rowKey: string) => {
    setRows((prev) => prev.filter((r) => r.rowKey !== rowKey));
  };

  const handleConfirmImport = async () => {
    if (!canSubmit) return;
    setIsImporting(true);
    try {
      await dispatch(
        importUsers(
          rows.map((r) => ({
            name: r.name.trim(),
            email: r.email.trim(),
            role: r.role,
            isActive: 'Y',
          })),
        ),
      ).unwrap();
      void toastSuccess(t('import.importSuccess', { count: rows.length }));
      onClose();
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      disableClose={isImporting}
      maxWidthClass="max-w-4xl"
      title={t('import.titleUsers')}
      subtitle={t('import.subtitleUsers')}
      icon={<IoCloudUploadOutline className="h-4 w-4" />}
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {rows.length > 0 && (
              <span>
                {t('import.rowsCount', { count: rows.length })}
                {invalidCount > 0 && (
                  <span className="text-danger font-semibold ml-2">
                    ({t('import.invalidRows', { count: invalidCount })})
                  </span>
                )}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={isImporting} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!canSubmit}
              isLoading={isImporting}
              onClick={handleConfirmImport}
              leftIcon={<IoSaveOutline className="h-4 w-4" />}
            >
              {t('import.submitImport')}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {fileName || t('import.uploadLabel')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('import.uploadHint')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isImporting}
              onClick={() =>
                void downloadImportTemplate({
                  filename: 'template_import_users',
                  sheetName: 'Users',
                  columns: templateColumns,
                })
              }
              leftIcon={<IoDownloadOutline className="h-3.5 w-3.5" />}
            >
              {t('import.downloadTemplate')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isImporting}
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<IoCloudUploadOutline className="h-3.5 w-3.5" />}
            >
              {t('import.uploadLabel')}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {validatedRows.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto max-h-[45vh]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold w-10">#</th>
                  <th className="px-3 py-2 font-semibold">{t('users.name')}</th>
                  <th className="px-3 py-2 font-semibold">{t('users.email')}</th>
                  <th className="px-3 py-2 font-semibold w-32">{t('users.role')}</th>
                  <th className="px-3 py-2 font-semibold w-12 text-center">
                    {t('table.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {validatedRows.map((row, idx) => (
                  <tr
                    key={row.rowKey}
                    className={
                      row.errors.name || row.errors.email
                        ? 'bg-rose-50/50 dark:bg-rose-950/15'
                        : ''
                    }
                  >
                    <td className="px-3 py-2 text-slate-400 tabular-nums">{idx + 1}</td>
                    <td className="px-3 py-2 align-top">
                      <Input
                        value={row.name}
                        maxLength={INPUT_LIMITS.NAME}
                        disabled={isImporting}
                        hasError={Boolean(row.errors.name)}
                        onChange={(e) => updateRow(row.rowKey, { name: e.target.value })}
                      />
                      {row.errors.name && (
                        <p className="text-[11px] text-danger mt-1">{row.errors.name}</p>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <Input
                        type="email"
                        value={row.email}
                        maxLength={INPUT_LIMITS.EMAIL}
                        disabled={isImporting}
                        hasError={Boolean(row.errors.email)}
                        onChange={(e) => updateRow(row.rowKey, { email: e.target.value })}
                      />
                      {row.errors.email && (
                        <p className="text-[11px] text-danger mt-1">{row.errors.email}</p>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <select
                        value={row.role}
                        disabled={isImporting}
                        onChange={(e) =>
                          updateRow(row.rowKey, {
                            role: e.target.value as UserFormPayload['role'],
                          })
                        }
                        className={`w-full h-9 px-2 text-xs rounded-md border bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 ${
                          row.errors.role
                            ? 'border-danger'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {!ALLOWED_ROLES.includes(row.role) && (
                          <option value={row.role}>{row.role || '-'}</option>
                        )}
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                        <option value="staff">Staff</option>
                      </select>
                      {row.errors.role && (
                        <p className="text-[11px] text-danger mt-1">{row.errors.role}</p>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center align-top pt-3">
                      <button
                        type="button"
                        disabled={isImporting}
                        onClick={() => removeRow(row.rowKey)}
                        className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/40 text-danger cursor-pointer disabled:opacity-50"
                        title={t('common.delete')}
                      >
                        <IoTrashOutline className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}
