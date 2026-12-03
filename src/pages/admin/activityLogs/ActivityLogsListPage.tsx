import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IoDocumentTextOutline, IoEyeOutline } from 'react-icons/io5';
import type { ColDef } from 'ag-grid-community';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { TablePageHeader } from '@/components/common/TablePageHeader';
import { DataGrid } from '@/components/grid/DataGrid';
import {
  createDateFilterProps,
  createSelectFilterProps,
} from '@/components/grid/gridFilters';
import type { DataLimit } from '@/config/themeConfig';
import { ActivityLogDetailModal } from '@/features/activityLogs/ActivityLogDetailModal';
import { fetchActivityLogs } from '@/features/activityLogs/activityLogsSlice';
import type { ActivityLogRecord } from '@/features/activityLogs/activityLogsTypes';
import { formatDateTime } from '@/utils/date';
import { exportToExcel } from '@/utils/excelExport';

export function ActivityLogsListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { items, isLoading } = useAppSelector((s) => s.activityLogs);

  const [dataLimit, setDataLimit] = useState<DataLimit>(100);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedLog, setSelectedLog] = useState<ActivityLogRecord | null>(null);

  const columnDefs = useMemo<ColDef<ActivityLogRecord>[]>(
    () => [
      { headerName: 'ID', field: 'id', maxWidth: 120 },
      { headerName: t('activityLogs.user'), field: 'user' },
      {
        headerName: t('activityLogs.module'),
        field: 'module',
        maxWidth: 140,
        ...createSelectFilterProps<ActivityLogRecord>([
          { label: 'Auth', value: 'Auth' },
          { label: 'Users', value: 'Users' },
          { label: 'Products', value: 'Products' },
        ]),
      },
      {
        headerName: t('activityLogs.action'),
        field: 'action',
        maxWidth: 160,
        ...createSelectFilterProps<ActivityLogRecord>([
          { label: 'LOGIN', value: 'LOGIN' },
          { label: 'CREATE', value: 'CREATE' },
          { label: 'UPDATE', value: 'UPDATE' },
          { label: 'DELETE', value: 'DELETE' },
          { label: 'IMPORT', value: 'IMPORT' },
          { label: 'EXPORT', value: 'EXPORT' },
          { label: 'STATUS_CHANGE', value: 'STATUS_CHANGE' },
        ]),
      },
      { headerName: t('activityLogs.ipAddress'), field: 'ipAddress', maxWidth: 150 },
      {
        headerName: t('activityLogs.createdAt'),
        field: 'createdAt',
        ...createDateFilterProps<ActivityLogRecord>(),
        valueFormatter: (p) => formatDateTime(p.value as string),
      },
    ],
    [t],
  );

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel({
        filenamePrefix: 'activity_logs',
        sheetName: 'ActivityLogs',
        title: t('activityLogs.title'),
        columns: [
          { header: 'ID', key: 'id' },
          { header: t('activityLogs.user'), key: 'user' },
          { header: t('activityLogs.email'), key: 'email' },
          { header: t('activityLogs.module'), key: 'module' },
          { header: t('activityLogs.action'), key: 'action' },
          { header: t('activityLogs.description'), key: 'description' },
          { header: t('activityLogs.ipAddress'), key: 'ipAddress' },
          {
            header: t('activityLogs.createdAt'),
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
        title={t('activityLogs.title')}
        subtitle={t('activityLogs.subtitle')}
        icon={<IoDocumentTextOutline className="h-5 w-5" />}
        dataLimit={dataLimit}
        onLimitChange={(lim) => {
          setDataLimit(lim);
          void dispatch(fetchActivityLogs(lim));
        }}
        onExport={handleExport}
        onRefresh={() => void dispatch(fetchActivityLogs(dataLimit))}
        isLoading={isLoading}
        isExporting={isExporting}
      />

      <DataGrid<ActivityLogRecord>
        rowData={items}
        columnDefs={columnDefs}
        dataLimit={dataLimit}
        isLoading={isLoading}
        actionWidth={70}
        onRowDoubleClick={(row) => setSelectedLog(row)}
        renderActions={(row) => (
          <div className="flex items-center justify-start h-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedLog(row)}
              title={t('common.detail')}
              className="h-7 w-7 p-0!"
            >
              <IoEyeOutline className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </Button>
          </div>
        )}
      />

      <ActivityLogDetailModal
        key={selectedLog?.id ?? 'closed'}
        isOpen={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        log={selectedLog}
      />
    </div>
  );
}
