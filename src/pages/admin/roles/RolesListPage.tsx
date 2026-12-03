import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCreateOutline,
  IoEyeOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoShieldCheckmarkOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { TablePageHeader } from '@/components/common/TablePageHeader';
import { DataGrid } from '@/components/grid/DataGrid';
import { createSelectFilterProps } from '@/components/grid/gridFilters';
import type { DataLimit } from '@/config/themeConfig';
import {
  countActivePermissions,
  deleteRole,
  fetchRoles,
  toggleRoleStatus,
} from '@/features/roles/rolesSlice';
import type { RoleRecord } from '@/features/roles/rolesTypes';
import { confirmAction, confirmDelete, toastSuccess } from '@/utils/alert';
import { exportToExcel } from '@/utils/excelExport';

export function RolesListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, isLoading } = useAppSelector((s) => s.roles);

  const [dataLimit, setDataLimit] = useState<DataLimit>(100);
  const [isExporting, setIsExporting] = useState(false);

  const columnDefs = useMemo<ColDef<RoleRecord>[]>(
    () => [
      { headerName: t('roles.name'), field: 'name', maxWidth: 180 },
      { headerName: t('roles.description'), field: 'description', minWidth: 240 },
      {
        headerName: t('roles.usersCount'),
        field: 'usersCount',
        maxWidth: 130,
        valueFormatter: (p) => `${Number(p.value ?? 0)}`,
      },
      {
        headerName: t('roles.permissionsCount'),
        colId: 'permissionsCount',
        maxWidth: 145,
        valueGetter: (p) =>
          p.data ? countActivePermissions(p.data.permissions) : 0,
        valueFormatter: (p) => `${Number(p.value ?? 0)}`,
      },
      {
        headerName: t('roles.status'),
        field: 'isActive',
        maxWidth: 140,
        ...createSelectFilterProps<RoleRecord>([
          { label: t('status.active'), value: 'Y' },
          { label: t('status.inactive'), value: 'N' },
        ]),
        cellRenderer: (p: ICellRendererParams<RoleRecord>) => {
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
    ],
    [t],
  );

  const handleToggleStatus = async (row: RoleRecord) => {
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

    await dispatch(toggleRoleStatus(row.id));
    void toastSuccess(
      isActive ? t('table.deactivateSuccess') : t('table.activateSuccess'),
    );
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteRole(id));
    void toastSuccess(t('table.deleteSuccess'));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel({
        filenamePrefix: 'peran-hak-akses',
        sheetName: 'Roles',
        title: t('roles.title'),
        columns: [
          { header: t('roles.name'), key: 'name', width: 20 },
          { header: t('roles.description'), key: 'description', width: 40 },
          { header: t('roles.usersCount'), key: 'usersCount', width: 14 },
          { header: t('roles.permissionsCount'), key: 'permissionsCount', width: 16 },
          { header: t('roles.status'), key: 'status', width: 14 },
        ],
        data: items.map((r) => ({
          name: r.name,
          description: r.description,
          usersCount: r.usersCount,
          permissionsCount: countActivePermissions(r.permissions),
          status: r.isActive === 'Y' ? t('status.active') : t('status.inactive'),
        })),
      });
      void toastSuccess(t('table.exportSuccess'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <TablePageHeader
        title={t('roles.title')}
        subtitle={t('roles.subtitle')}
        icon={<IoShieldCheckmarkOutline className="h-5 w-5" />}
        dataLimit={dataLimit}
        onLimitChange={(limit) => {
          setDataLimit(limit);
          void dispatch(fetchRoles(limit));
        }}
        onExport={handleExport}
        onRefresh={() => void dispatch(fetchRoles(dataLimit))}
        onAdd={() => navigate('/admin/roles/create')}
        isLoading={isLoading}
        isExporting={isExporting}
      />

      <DataGrid<RoleRecord>
        rowData={items}
        columnDefs={columnDefs}
        dataLimit={dataLimit}
        isLoading={isLoading}
        actionWidth={142}
        onRowDoubleClick={(row) => navigate(`/admin/roles/${row.id}`)}
        renderActions={(row) => {
          const isActive = row.isActive === 'Y';
          return (
            <div className="flex items-center justify-start gap-1 h-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/admin/roles/${row.id}`)}
                title={t('common.detail')}
                className="h-7 w-7 p-0!"
              >
                <IoEyeOutline className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/admin/roles/${row.id}/edit`)}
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
    </div>
  );
}
