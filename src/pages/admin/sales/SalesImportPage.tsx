import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCloudUploadOutline,
  IoDownloadOutline,
  IoReceiptOutline,
  IoSaveOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { fetchProducts } from '@/features/products/productsSlice';
import { importSales } from '@/features/sales/salesSlice';
import type { PaymentMethod, SaleFormPayload } from '@/features/sales/salesTypes';
import { alertError, toastSuccess } from '@/utils/alert';
import { downloadImportTemplate, parseExcelFile } from '@/utils/excelImport';
import {
  INPUT_LIMITS,
  sanitizeIntegerInput,
  validateAllowedOption,
  validateDescription,
  validateEmail,
  validateNumberRange,
  validatePersonName,
  validateRequired,
  validateSafeText,
} from '@/utils/validation';

const ALLOWED_PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Transfer',
  'Cash',
  'QRIS',
  'Card',
];

interface EditableSaleRow {
  rowKey: string;
  invoiceNo: string;
  saleDate: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  productName: string;
  qty: string;
  unitPrice: string;
  notes: string;
}

export function SalesImportPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<EditableSaleRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const products = useAppSelector((s) => s.products.items);

  useEffect(() => {
    if (products.length === 0) {
      void dispatch(fetchProducts('ALL'));
    }
  }, [dispatch, products.length]);

  const productOptions = useMemo(() => {
    const active = products.filter((p) => p.isActive === 'Y').map((p) => p.name);
    return active.length > 0 ? active : products.map((p) => p.name);
  }, [products]);

  const buildTemplateColumns = (options: string[]) => [
    {
      header: t('sales.invoiceNo'),
      key: 'invoiceNo',
      sample: 'SLS-2026-010',
      width: 18,
    },
    {
      header: t('sales.saleDate'),
      key: 'saleDate',
      sample: '2026-12-03',
      width: 15,
    },
    {
      header: t('sales.customerName'),
      key: 'customerName',
      sample: 'Budi Santoso',
      width: 24,
    },
    {
      header: t('sales.customerEmail'),
      key: 'customerEmail',
      sample: 'budi@example.com',
      width: 26,
    },
    {
      header: t('sales.paymentMethod'),
      key: 'paymentMethod',
      sample: 'Transfer',
      width: 18,
      options: ALLOWED_PAYMENT_METHODS,
    },
    {
      header: t('sales.product'),
      key: 'productName',
      sample: options[0] ?? 'Mechanical Keyboard K8',
      width: 26,
      ...(options.length > 0 ? { options } : {}),
    },
    {
      header: t('sales.qty'),
      key: 'qty',
      sample: 2,
      width: 10,
    },
    {
      header: t('sales.unitPrice'),
      key: 'unitPrice',
      sample: 1250000,
      width: 16,
    },
    {
      header: t('sales.notes'),
      key: 'notes',
      sample: 'Pengiriman reguler',
      width: 30,
    },
  ];

  const templateColumns = useMemo(
    () => buildTemplateColumns(productOptions),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, productOptions],
  );

  const validateRow = (row: EditableSaleRow) => ({
    invoiceNo: validateSafeText(row.invoiceNo, 40),
    saleDate: validateRequired(row.saleDate),
    customerName: validatePersonName(row.customerName),
    customerEmail: validateEmail(row.customerEmail),
    paymentMethod: validateAllowedOption(
      row.paymentMethod,
      ALLOWED_PAYMENT_METHODS,
    ),
    productName: validateSafeText(row.productName, INPUT_LIMITS.PRODUCT_NAME),
    qty: validateNumberRange(Number(row.qty), 1, 9999, true),
    unitPrice: validateNumberRange(
      Number(row.unitPrice),
      0,
      INPUT_LIMITS.PRICE_MAX,
      true,
    ),
    notes: validateDescription(row.notes),
  });

  const rowErrors = useMemo(() => rows.map(validateRow), [rows]);
  const invalidCount = useMemo(
    () =>
      rowErrors.filter((err) =>
        Object.values(err).some((v) => Boolean(v)),
      ).length,
    [rowErrors],
  );

  const handleDownloadTemplate = async () => {
    let cols = templateColumns;
    if (products.length === 0) {
      try {
        const fetched = await dispatch(fetchProducts('ALL')).unwrap();
        const active = fetched
          .filter((p) => p.isActive === 'Y')
          .map((p) => p.name);
        const opts = active.length > 0 ? active : fetched.map((p) => p.name);
        cols = buildTemplateColumns(opts);
      } catch {
        // Fallback to columns without product options if fetch fails
      }
    }
    await downloadImportTemplate({
      filename: 'template-impor-penjualan.xlsx',
      sheetName: 'Sales',
      columns: cols,
    });
    void toastSuccess(t('table.exportSuccess'));
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const parsed = await parseExcelFile(
        file,
        templateColumns.map(({ header, key }) => ({ header, key })),
      );
      if (parsed.length === 0) {
        await alertError(t('import.emptyFile'));
        return;
      }

      setFileName(file.name);
      setRows(
        parsed.map((raw, idx) => ({
          rowKey: `row-${Date.now()}-${idx}`,
          invoiceNo: String(raw.invoiceNo ?? '').trim(),
          saleDate: String(raw.saleDate ?? '').trim(),
          customerName: String(raw.customerName ?? '').trim(),
          customerEmail: String(raw.customerEmail ?? '').trim(),
          paymentMethod: String(raw.paymentMethod ?? '').trim(),
          productName: String(raw.productName ?? '').trim(),
          qty: sanitizeIntegerInput(String(raw.qty ?? '')),
          unitPrice: sanitizeIntegerInput(String(raw.unitPrice ?? '')),
          notes: String(raw.notes ?? '').trim(),
        })),
      );
    } catch {
      await alertError(t('import.parseError'));
    }
  };

  const updateRowField = (
    rowKey: string,
    field: keyof Omit<EditableSaleRow, 'rowKey'>,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.rowKey === rowKey ? { ...row, [field]: value } : row,
      ),
    );
  };

  const handleSaveImport = async () => {
    if (rows.length === 0 || invalidCount > 0) return;

    setIsImporting(true);
    try {
      const payloads: SaleFormPayload[] = rows.map((row, idx) => {
        const qty = Number(row.qty);
        const unitPrice = Number(row.unitPrice);
        return {
          invoiceNo: row.invoiceNo.trim(),
          saleDate: row.saleDate.trim(),
          customerName: row.customerName.trim(),
          customerEmail: row.customerEmail.trim(),
          paymentMethod: row.paymentMethod as PaymentMethod,
          items: [
            {
              id: `imp-item-${Date.now()}-${idx}`,
              productId:
                products.find(
                  (p) =>
                    p.name.trim().toLowerCase() ===
                    row.productName.trim().toLowerCase(),
                )?.id ?? `imp-prod-${idx + 1}`,
              productName: row.productName.trim(),
              qty,
              unitPrice,
            },
          ],
          totalAmount: qty * unitPrice,
          notes: row.notes.trim(),
          isActive: 'Y',
        };
      });

      await dispatch(importSales(payloads));
      void toastSuccess(t('import.importSuccess', { count: payloads.length }));
      navigate('/admin/sales');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="w-full space-y-4 pb-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {/* Header Bar */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-100/80 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <IoReceiptOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {t('common.import')} · {t('sales.title')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {fileName
                ? `${fileName} (${rows.length} baris)`
                : t('import.uploadHint')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isImporting}
            onClick={() => navigate('/admin/sales')}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isImporting}
            onClick={() => void handleDownloadTemplate()}
            leftIcon={<IoDownloadOutline className="h-4 w-4" />}
          >
            {t('import.downloadTemplate')}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<IoCloudUploadOutline className="h-4 w-4" />}
          >
            {t('import.uploadLabel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isImporting}
            disabled={rows.length === 0 || invalidCount > 0}
            onClick={() => void handleSaveImport()}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')} ({rows.length})
          </Button>
        </div>
      </header>

      {/* Preview Table */}
      <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t('import.emptyFile')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('import.uploadHint')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#edf1ef] dark:bg-slate-800/60 uppercase text-slate-500 dark:text-slate-400 border-b border-[#d2dbd8] dark:border-slate-800">
                <tr>
                  <th className="px-3 py-2.5 w-10">#</th>
                  <th className="px-3 py-2.5 min-w-36">{t('sales.invoiceNo')}</th>
                  <th className="px-3 py-2.5 min-w-32">{t('sales.saleDate')}</th>
                  <th className="px-3 py-2.5 min-w-40">{t('sales.customerName')}</th>
                  <th className="px-3 py-2.5 min-w-44">{t('sales.customerEmail')}</th>
                  <th className="px-3 py-2.5 min-w-28">{t('sales.paymentMethod')}</th>
                  <th className="px-3 py-2.5 min-w-44">{t('sales.product')}</th>
                  <th className="px-3 py-2.5 w-20">{t('sales.qty')}</th>
                  <th className="px-3 py-2.5 min-w-28">{t('sales.unitPrice')}</th>
                  <th className="px-3 py-2.5 w-12 text-center">{t('table.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d2dbd8] dark:divide-slate-800">
                {rows.map((row, idx) => {
                  const err = rowErrors[idx];
                  return (
                    <tr key={row.rowKey}>
                      <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2">
                        <Input
                          value={row.invoiceNo}
                          hasError={Boolean(err.invoiceNo)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(row.rowKey, 'invoiceNo', e.target.value)
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="date"
                          value={row.saleDate}
                          hasError={Boolean(err.saleDate)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(row.rowKey, 'saleDate', e.target.value)
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          value={row.customerName}
                          hasError={Boolean(err.customerName)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'customerName',
                              e.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          value={row.customerEmail}
                          hasError={Boolean(err.customerEmail)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'customerEmail',
                              e.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={row.paymentMethod}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'paymentMethod',
                              e.target.value,
                            )
                          }
                          className={`w-full h-9 rounded-lg border px-2 text-sm bg-white dark:bg-slate-900 ${
                            err.paymentMethod
                              ? 'border-rose-500'
                              : 'border-[#d2dbd8] dark:border-slate-700'
                          }`}
                        >
                          <option value="">-</option>
                          {ALLOWED_PAYMENT_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          value={row.productName}
                          hasError={Boolean(err.productName)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'productName',
                              e.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          inputMode="numeric"
                          value={row.qty}
                          hasError={Boolean(err.qty)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'qty',
                              sanitizeIntegerInput(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          inputMode="numeric"
                          value={row.unitPrice}
                          hasError={Boolean(err.unitPrice)}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRowField(
                              row.rowKey,
                              'unitPrice',
                              sanitizeIntegerInput(e.target.value),
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isImporting}
                          onClick={() =>
                            setRows((prev) =>
                              prev.filter((r) => r.rowKey !== row.rowKey),
                            )
                          }
                          title={t('common.delete')}
                          className="h-7 w-7 p-0!"
                        >
                          <IoTrashOutline className="h-4 w-4 text-danger" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
