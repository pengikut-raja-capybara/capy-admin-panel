import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AllCommunityModule,
  ModuleRegistry,
  colorSchemeDark,
  colorSchemeLight,
  themeBalham,
  type ColDef,
  type ICellRendererParams,
  type RowDoubleClickedEvent,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useAppSelector } from '@/app/hooks';
import { themeConfig, type DataLimit } from '@/config/themeConfig';

ModuleRegistry.registerModules([AllCommunityModule]);

interface DataGridProps<T> {
  rowData: T[];
  columnDefs: ColDef<T>[];
  dataLimit?: DataLimit;
  isLoading?: boolean;
  onRowDoubleClick?: (row: T) => void;
  renderActions?: (row: T) => React.ReactNode;
  actionWidth?: number;
  heightClass?: string;
}

export function DataGrid<T>({
  rowData,
  columnDefs,
  dataLimit = 100,
  isLoading = false,
  onRowDoubleClick,
  renderActions,
  actionWidth = 132,
  heightClass = 'flex-1 min-h-[380px]',
}: DataGridProps<T>) {
  const { t } = useTranslation();
  const themeMode = useAppSelector((s) => s.ui.themeMode);

  const gridTheme = useMemo(() => {
    if (themeMode === 'dark') {
      return themeBalham.withPart(colorSchemeDark).withParams({
        accentColor: '#14b8a6',
        backgroundColor: '#0f172a',
        oddRowBackgroundColor: '#131b2e',
        borderColor: '#1e293b',
        rowHoverColor: '#1e293b',
        chromeBackgroundColor: '#151c2c',
      });
    }
    return themeBalham.withPart(colorSchemeLight).withParams({
      accentColor: '#0d9488',
      backgroundColor: '#f5f7f6',
      oddRowBackgroundColor: '#eff3f1',
      borderColor: '#d2dbd8',
      chromeBackgroundColor: '#edf1ef',
    });
  }, [themeMode]);

  const defaultColDef = useMemo<ColDef<T>>(
    () => ({
      sortable: true,
      filter: true,
      floatingFilter: true,
      suppressHeaderFilterButton: true,
      floatingFilterComponentParams: {
        suppressFilterButton: true,
      },
      resizable: true,
      minWidth: 130,
      flex: 1,
    }),
    [],
  );

  const mergedColumns = useMemo<ColDef<T>[]>(() => {
    if (!renderActions) return columnDefs;
    const actionCol: ColDef<T> = {
      headerName: t('table.actions'),
      colId: 'actions',
      pinned: 'right',
      filter: false,
      floatingFilter: false,
      sortable: false,
      resizable: false,
      minWidth: 68,
      width: actionWidth,
      maxWidth: Math.max(actionWidth, 160),
      cellRenderer: (params: ICellRendererParams<T>) =>
        params.data ? renderActions(params.data) : null,
    };
    return [...columnDefs, actionCol];
  }, [columnDefs, renderActions, actionWidth, t]);

  const pageSize = dataLimit === 'ALL' ? 100 : dataLimit;

  const handleRowDoubleClick = (event: RowDoubleClickedEvent<T>) => {
    if (onRowDoubleClick && event.data) {
      onRowDoubleClick(event.data);
    }
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 overflow-hidden bg-[#f5f7f6] dark:bg-slate-900 shadow-xs`}
    >
      <div className="absolute inset-0">
        <AgGridReact<T>
          theme={gridTheme}
          rowData={rowData}
          columnDefs={mergedColumns}
          defaultColDef={defaultColDef}
          rowHeight={themeConfig.grid.rowHeight}
          headerHeight={themeConfig.grid.headerHeight}
          pagination={true}
          paginationPageSize={pageSize}
          paginationPageSizeSelector={[100, 300, 500, 1000, 5000]}
          loading={isLoading}
          rowClass={onRowDoubleClick ? 'cursor-pointer' : undefined}
          onRowDoubleClicked={handleRowDoubleClick}
        />
      </div>
    </div>
  );
}
