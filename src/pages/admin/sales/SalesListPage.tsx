import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoBanOutline,
  IoEyeOutline,
  IoReceiptOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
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
import { fetchSales, voidSale } from '@/features/sales/salesSlice';
import {
  SALE_ORDER_FLOW,
  type SaleOrderStatus,
  type SaleRecord,
} from '@/features/sales/salesTypes';
import { confirmAction, toastSuccess } from '@/utils/alert';
import { formatDate } from '@/utils/date';
import { exportToExcel } from '@/utils/excelExport';

export function SalesListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, isLoading } = useAppSelector((s) => s.sales);

  const [dataLimit, setDataLimit] = useState<DataLimit>(100);
  const [isExporting, setIsExporting] = useState(false);

  const columnDefs = useMemo<ColDef<SaleRecord>[]>(
    () => [
      { headerName: t('sales.invoiceNo'), field: 'invoiceNo', maxWidth: 150 },
      {
        headerName: t('sales.saleDate'),
        field: 'saleDate',
        maxWidth: 150,
        ...createDateFilterProps<SaleRecord>(),
        valueFormatter: (p) => formatDate(p.value),
      },
      { headerName: t('sales.customerName'), field: 'customerName', minWidth: 170 },
      {
        headerName: t('sales.paymentMethod'),
        field: 'paymentMethod',
        maxWidth: 165,
        ...createSelectFilterProps<SaleRecord>([
          { label: 'Transfer', value: 'Transfer' },
          { label: 'Cash', value: 'Cash' },
          { label: 'QRIS', value: 'QRIS' },
          { label: 'Card', value: 'Card' },
        ]),
      },
      {
        headerName: t('sales.itemsCount'),
        colId: 'itemsCount',
        maxWidth: 130,
        valueGetter: (p) => p.data?.items.length ?? 0,
        valueFormatter: (p) => `${Number(p.value ?? 0)} item`,
      },
      {
        headerName: t('sales.totalAmount'),
        field: 'totalAmount',
        minWidth: 150,
        valueFormatter: (p) =>
          `Rp ${Number(p.value ?? 0).toLocaleString('id-ID')}`,
      },
      {
        headerName: t('sales.orderStatus'),
        field: 'orderStatus',
        maxWidth: 165,
        ...createSelectFilterProps<SaleRecord>(
          SALE_ORDER_FLOW.map((stage) => ({
            label: t(`sales.orderStages.${stage}`),
            value: stage,
          })),
        ),
        valueFormatter: (p) =>
          p.value ? t(`sales.orderStages.${p.value as SaleOrderStatus}`) : '-',
      },
      {
        headerName: t('sales.status'),
        field: 'isActive',
        maxWidth: 140,
        ...createSelectFilterProps<SaleRecord>([
          { label: t('status.active'), value: 'Y' },
          { label: t('sales.void'), value: 'N' },
        ]),
        cellRenderer: (p: ICellRendererParams<SaleRecord>) => {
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
              {active ? t('status.active') : t('sales.void')}
            </span>
          );
        },
      },
    ],
    [t],
  );

  const handleVoid = async (row: SaleRecord) => {
    if (row.isActive !== 'Y') return;
    const ok = await confirmAction({
      title: t('sales.voidConfirmTitle'),
      text: t('sales.voidConfirmText'),
      confirmText: t('sales.voidAction'),
      isDanger: true,
    });
    if (!ok) return;

    await dispatch(voidSale(row.id));
    void toastSuccess(t('sales.voidSuccess'));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel({
        filenamePrefix: 'penjualan',
        sheetName: 'Sales',
        title: t('sales.title'),
        columns: [
          { header: t('sales.invoiceNo'), key: 'invoiceNo', width: 18 },
          { header: t('sales.saleDate'), key: 'saleDate', width: 16 },
          { header: t('sales.customerName'), key: 'customerName', width: 24 },
          { header: t('sales.customerEmail'), key: 'customerEmail', width: 26 },
          { header: t('sales.paymentMethod'), key: 'paymentMethod', width: 18 },
          { header: t('sales.itemsCount'), key: 'itemsCount', width: 14 },
          { header: t('sales.totalAmount'), key: 'totalAmount', width: 18 },
          { header: t('sales.orderStatus'), key: 'orderStatus', width: 18 },
          { header: t('sales.status'), key: 'status', width: 14 },
          { header: t('sales.notes'), key: 'notes', width: 32 },
        ],
        data: items.map((s) => ({
          invoiceNo: s.invoiceNo,
          saleDate: formatDate(s.saleDate),
          customerName: s.customerName,
          customerEmail: s.customerEmail,
          paymentMethod: s.paymentMethod,
          itemsCount: s.items.length,
          totalAmount: s.totalAmount,
          orderStatus: t(`sales.orderStages.${s.orderStatus}`),
          status: s.isActive === 'Y' ? t('status.active') : t('sales.void'),
          notes: s.notes,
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
        title={t('sales.title')}
        subtitle={t('sales.subtitle')}
        icon={<IoReceiptOutline className="h-5 w-5" />}
        dataLimit={dataLimit}
        onLimitChange={(limit) => {
          setDataLimit(limit);
          void dispatch(fetchSales(limit));
        }}
        onImport={() => navigate('/admin/sales/import')}
        onExport={handleExport}
        onRefresh={() => void dispatch(fetchSales(dataLimit))}
        onAdd={() => navigate('/admin/sales/create')}
        isLoading={isLoading}
        isExporting={isExporting}
      />

      <DataGrid<SaleRecord>
        rowData={items}
        columnDefs={columnDefs}
        dataLimit={dataLimit}
        isLoading={isLoading}
        actionWidth={92}
        onRowDoubleClick={(row) => navigate(`/admin/sales/${row.id}`)}
        renderActions={(row) => {
          const isActive = row.isActive === 'Y';
          return (
            <div className="flex items-center justify-start gap-1 h-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/admin/sales/${row.id}`)}
                title={t('common.detail')}
                className="h-7 w-7 p-0!"
              >
                <IoEyeOutline className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              </Button>
              {isActive && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleVoid(row)}
                  title={t('sales.voidAction')}
                  className="h-7 w-7 p-0!"
                >
                  <IoBanOutline className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </Button>
              )}
            </div>
          );
        }}
      />
    </div>
  );
}
