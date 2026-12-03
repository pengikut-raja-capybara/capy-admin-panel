import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCreateOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoPeopleOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { TablePageHeader } from '@/components/common/TablePageHeader';
import { DataGrid } from '@/components/grid/DataGrid';
import {
  createDateFilterProps,
  createSelectFilterProps,
} from '@/components/grid/gridFilters';
import type { DataLimit } from '@/config/themeConfig';
import { UserImportModal } from '@/features/users/UserImportModal';
import { UserModal } from '@/features/users/UserModal';
import {
  deleteUser,
  fetchUsers,
  toggleUserStatus,
} from '@/features/users/usersSlice';
import type { UserRecord } from '@/features/users/usersTypes';
import { confirmAction, confirmDelete, toastSuccess } from '@/utils/alert';
import { formatDateTime } from '@/utils/date';
import { exportToExcel } from '@/utils/excelExport';

export function UsersListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { items, isLoading } = useAppSelector((s) => s.users);

  const [dataLimit, setDataLimit] = useState<DataLimit>(100);
  const [isExporting, setIsExporting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const columnDefs = useMemo<ColDef<UserRecord>[]>(
    () => [
      { headerName: 'ID', field: 'id', maxWidth: 120 },
      { headerName: t('users.name'), field: 'name' },
      { headerName: t('users.email'), field: 'email' },
      {
        headerName: t('users.role'),
        field: 'role',
        maxWidth: 140,
        ...createSelectFilterProps<UserRecord>([
          { label: 'Admin', value: 'admin' },
          { label: 'Manager', value: 'manager' },
          { label: 'Staff', value: 'staff' },
        ]),
        cellClass: 'capitalize',
      },
      {
        headerName: t('users.status'),
        field: 'isActive',
        maxWidth: 140,
        ...createSelectFilterProps<UserRecord>([
          { label: t('status.active'), value: 'Y' },
          { label: t('status.inactive'), value: 'N' },
        ]),
        cellRenderer: (p: ICellRendererParams<UserRecord>) => {
          const active = p.value === 'Y';
          return (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                active
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              {active ? t('status.active') : t('status.inactive')}
            </span>
          );
        },
      },
      {
        headerName: t('users.createdAt'),
        field: 'createdAt',
        ...createDateFilterProps<UserRecord>(),
        valueFormatter: (p) => formatDateTime(p.value as string),
      },
    ],
    [t],
  );

  const handleOpenAdd = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (user: UserRecord) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteUser(id));
    void toastSuccess(t('table.deleteSuccess'));
  };

  const handleToggleStatus = async (row: UserRecord) => {
    const isActive = row.isActive === 'Y';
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
    await dispatch(toggleUserStatus(row.id));
    void toastSuccess(t('table.statusUpdated'));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel({
        filenamePrefix: 'users',
        sheetName: 'Users',
        title: t('users.title'),
        columns: [
          { header: 'ID', key: 'id' },
          { header: t('users.name'), key: 'name' },
          { header: t('users.email'), key: 'email' },
          { header: t('users.role'), key: 'role' },
          {
            header: t('users.status'),
            key: 'isActive',
            formatter: (val) =>
              val === 'Y' ? t('status.active') : t('status.inactive'),
          },
          {
            header: t('users.createdAt'),
            key: 'createdAt',
            formatter: (val) => formatDateTime(val as string),
          },
        ],
        data: items as unknown as Record<string, unknown>[],
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <TablePageHeader
        title={t('users.title')}
        subtitle={t('users.subtitle')}
        icon={<IoPeopleOutline className="h-5 w-5" />}
        dataLimit={dataLimit}
        onLimitChange={(lim) => {
          setDataLimit(lim);
          void dispatch(fetchUsers(lim));
        }}
        onImport={() => setImportModalOpen(true)}
        onExport={handleExport}
        onRefresh={() => void dispatch(fetchUsers(dataLimit))}
        onAdd={handleOpenAdd}
        isLoading={isLoading}
        isExporting={isExporting}
      />

      <DataGrid<UserRecord>
        rowData={items}
        columnDefs={columnDefs}
        dataLimit={dataLimit}
        isLoading={isLoading}
        actionWidth={116}
        onRowDoubleClick={handleOpenEdit}
        renderActions={(row) => {
          const isActive = row.isActive === 'Y';
          return (
            <div className="flex items-center justify-start gap-1 h-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleOpenEdit(row)}
                title={t('common.edit')}
                className="h-7 w-7 p-0!"
              >
                <IoCreateOutline className="h-4 w-4 text-primary" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void handleToggleStatus(row)}
                title={isActive ? t('table.deactivate') : t('table.activate')}
                className="h-7 w-7 p-0!"
              >
                {isActive ? (
                  <IoLockClosedOutline className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <IoLockOpenOutline className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void handleDelete(row.id)}
                title={t('common.delete')}
                className="h-7 w-7 p-0!"
              >
                <IoTrashOutline className="h-4 w-4 text-danger" />
              </Button>
            </div>
          );
        }}
      />

      <UserModal
        key={editingUser?.id ?? (modalOpen ? 'new' : 'closed')}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingUser={editingUser}
      />

      <UserImportModal
        key={importModalOpen ? 'import-open' : 'import-closed'}
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}
