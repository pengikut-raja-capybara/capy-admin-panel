import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCreateOutline,
  IoCubeOutline,
  IoEyeOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoTrashOutline,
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
import {
  deleteProduct,
  fetchProducts,
  toggleProductStatus,
} from '@/features/products/productsSlice';
import type { ProductRecord } from '@/features/products/productsTypes';
import { confirmAction, confirmDelete, toastSuccess } from '@/utils/alert';
import { formatDate } from '@/utils/date';
import { exportToExcel } from '@/utils/excelExport';

export function ProductsListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, isLoading } = useAppSelector((s) => s.products);

  const [dataLimit, setDataLimit] = useState<DataLimit>(100);
  const [isExporting, setIsExporting] = useState(false);

  const columnDefs = useMemo<ColDef<ProductRecord>[]>(
    () => [
      { headerName: t('products.sku'), field: 'sku', maxWidth: 140 },
      { headerName: t('products.name'), field: 'name', minWidth: 180 },
      { headerName: t('products.category'), field: 'category' },
      { headerName: t('products.brand'), field: 'brand' },
      {
        headerName: t('products.price'),
        field: 'price',
        valueFormatter: (p) =>
          `Rp ${Number(p.value ?? 0).toLocaleString('id-ID')}`,
      },
      { headerName: t('products.stock'), field: 'stock', maxWidth: 110 },
      {
        headerName: t('products.status'),
        field: 'isActive',
        maxWidth: 140,
        ...createSelectFilterProps<ProductRecord>([
          { label: t('status.active'), value: 'Y' },
          { label: t('status.inactive'), value: 'N' },
        ]),
        cellRenderer: (p: ICellRendererParams<ProductRecord>) => {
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
        headerName: t('products.updatedAt'),
        field: 'updatedAt',
        ...createDateFilterProps<ProductRecord>(),
        valueFormatter: (p) => formatDate(p.value as string),
      },
    ],
    [t],
  );

  const handleDelete = async (id: string) => {
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteProduct(id));
    void toastSuccess(t('table.deleteSuccess'));
  };

  const handleToggleStatus = async (row: ProductRecord) => {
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
    await dispatch(toggleProductStatus(row.id));
    void toastSuccess(t('table.statusUpdated'));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportToExcel({
        filenamePrefix: 'products',
        sheetName: 'Products',
        title: t('products.title'),
        columns: [
          { header: t('products.sku'), key: 'sku' },
          { header: t('products.name'), key: 'name' },
          { header: t('products.category'), key: 'category' },
          { header: t('products.brand'), key: 'brand' },
          { header: t('products.price'), key: 'price' },
          { header: t('products.stock'), key: 'stock' },
          { header: t('products.supplier'), key: 'supplier' },
          {
            header: t('products.status'),
            key: 'isActive',
            formatter: (val) =>
              val === 'Y' ? t('status.active') : t('status.inactive'),
          },
          {
            header: t('products.updatedAt'),
            key: 'updatedAt',
            formatter: (val) => formatDate(val as string),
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
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        icon={<IoCubeOutline className="h-5 w-5" />}
        dataLimit={dataLimit}
        onLimitChange={(lim) => {
          setDataLimit(lim);
          void dispatch(fetchProducts(lim));
        }}
        onImport={() => navigate('/admin/products/import')}
        onExport={handleExport}
        onRefresh={() => void dispatch(fetchProducts(dataLimit))}
        onAdd={() => navigate('/admin/products/create')}
        isLoading={isLoading}
        isExporting={isExporting}
      />

      <DataGrid<ProductRecord>
        rowData={items}
        columnDefs={columnDefs}
        dataLimit={dataLimit}
        isLoading={isLoading}
        actionWidth={142}
        onRowDoubleClick={(row) => navigate(`/admin/products/${row.id}`)}
        renderActions={(row) => {
          const isActive = row.isActive === 'Y';
          return (
            <div className="flex items-center justify-start gap-1 h-full">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/admin/products/${row.id}`)}
                title={t('common.detail')}
                className="h-7 w-7 p-0!"
              >
                <IoEyeOutline className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/admin/products/${row.id}/edit`)}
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
