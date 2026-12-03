import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCloudUploadOutline,
  IoDocumentTextOutline,
  IoDownloadOutline,
  IoSaveOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { importProducts } from '@/features/products/productsSlice';
import { alertError, toastSuccess } from '@/utils/alert';
import { downloadImportTemplate, parseExcelFile } from '@/utils/excelImport';
import {
  INPUT_LIMITS,
  sanitizeIntegerInput,
  sanitizeSku,
  validateAllowedOption,
  validateDescription,
  validateNumberRange,
  validateSafeText,
  validateSku,
} from '@/utils/validation';

const ALLOWED_CATEGORIES = [
  'Electronics',
  'Accessories',
  'Furniture',
  'Stationery',
] as const;
const ALLOWED_UNITS = ['pcs', 'unit', 'box', 'set'] as const;

interface EditableProductRow {
  rowKey: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  supplier: string;
  price: string;
  stock: string;
  unit: string;
  weight: string;
  description: string;
}

export function ProductImportPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<EditableProductRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const templateColumns = useMemo(
    () => [
      { header: t('products.sku'), key: 'sku', sample: 'ELC-MN-009', width: 16 },
      { header: t('products.name'), key: 'name', sample: 'UltraWide Monitor 29"', width: 26 },
      {
        header: t('products.category'),
        key: 'category',
        sample: 'Electronics',
        width: 16,
        options: ALLOWED_CATEGORIES,
      },
      { header: t('products.brand'), key: 'brand', sample: 'ViewPro', width: 16 },
      { header: t('products.supplier'), key: 'supplier', sample: 'PT Sinar Tech', width: 22 },
      { header: t('products.price'), key: 'price', sample: 3850000, width: 16 },
      { header: t('products.stock'), key: 'stock', sample: 15, width: 12 },
      {
        header: t('products.unit'),
        key: 'unit',
        sample: 'unit',
        width: 12,
        options: ALLOWED_UNITS,
      },
      { header: t('products.weight'), key: 'weight', sample: 4200, width: 14 },
      {
        header: t('products.description'),
        key: 'description',
        sample: 'Monitor IPS 29 inci resolusi WFHD',
        width: 34,
      },
    ],
    [t],
  );

  const validatedRows = useMemo(
    () =>
      rows.map((r) => {
        const priceNum = r.price === '' ? Number.NaN : Number(r.price);
        const stockNum = r.stock === '' ? Number.NaN : Number(r.stock);
        const weightNum = r.weight === '' ? Number.NaN : Number(r.weight);
        return {
          ...r,
          errors: {
            sku: validateSku(r.sku),
            name: validateSafeText(r.name, INPUT_LIMITS.PRODUCT_NAME),
            category: validateAllowedOption(r.category, ALLOWED_CATEGORIES),
            brand: validateSafeText(r.brand, INPUT_LIMITS.BRAND),
            supplier: validateSafeText(r.supplier, INPUT_LIMITS.SUPPLIER),
            price: validateNumberRange(priceNum, 0, INPUT_LIMITS.PRICE_MAX),
            stock: validateNumberRange(stockNum, 0, INPUT_LIMITS.STOCK_MAX, true),
            unit: validateAllowedOption(r.unit, ALLOWED_UNITS),
            weight: validateNumberRange(weightNum, 0, INPUT_LIMITS.WEIGHT_MAX, true),
            description: validateDescription(r.description),
          },
        };
      }),
    [rows],
  );

  const invalidCount = validatedRows.filter((r) =>
    Object.values(r.errors).some(Boolean),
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
          sku: sanitizeSku(item.sku ?? ''),
          name: item.name ?? '',
          category: item.category || 'Electronics',
          brand: item.brand ?? '',
          supplier: item.supplier ?? '',
          price: sanitizeIntegerInput(item.price ?? ''),
          stock: sanitizeIntegerInput(item.stock ?? ''),
          unit: item.unit || 'pcs',
          weight: sanitizeIntegerInput(item.weight ?? ''),
          description: item.description ?? '',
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
    patch: Partial<Omit<EditableProductRow, 'rowKey'>>,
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
        importProducts(
          rows.map((r) => ({
            sku: r.sku.trim(),
            name: r.name.trim(),
            category: r.category,
            brand: r.brand.trim(),
            supplier: r.supplier.trim(),
            price: Number(r.price),
            stock: Number(r.stock),
            unit: r.unit,
            weight: Number(r.weight),
            isActive: 'Y',
            description: r.description.trim(),
          })),
        ),
      ).unwrap();
      void toastSuccess(t('import.importSuccess', { count: rows.length }));
      navigate('/admin/products');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <article className="w-full h-full flex flex-col gap-3">
      <header className="shrink-0 sm:h-[68px] min-h-[68px] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-white to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoCloudUploadOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {t('import.titleProducts')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('import.subtitleProducts')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isImporting}
            onClick={() => navigate('/admin/products')}
          >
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
      </header>

      {/* Upload Card */}
      <section className="rounded-xl border border-slate-200/80 dark:border-slate-800 border-t-2 border-t-teal-600 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoCloudUploadOutline className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t('import.uploadLabel')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('import.uploadHint')}
            </p>
          </div>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {fileName || t('import.uploadHint')}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isImporting}
              onClick={() =>
                void downloadImportTemplate({
                  filename: 'template_import_products',
                  sheetName: 'Products',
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
      </section>

      {/* Preview & Inline Edit Card */}
      <section className="flex-1 flex flex-col rounded-xl border border-slate-200/80 dark:border-slate-800 border-t-2 border-t-sky-500 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <IoDocumentTextOutline className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t('import.previewTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('import.previewSubtitle')}
              </p>
            </div>
          </div>

          {rows.length > 0 && (
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {t('import.rowsCount', { count: rows.length })}
              {invalidCount > 0 && (
                <span className="text-danger font-semibold ml-2">
                  ({t('import.invalidRows', { count: invalidCount })})
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto">
          {validatedRows.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
              {t('import.uploadHint')}
            </div>
          ) : (
            <table className="w-full min-w-[1100px] text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-3 py-2.5 font-semibold w-10">#</th>
                  <th className="px-3 py-2.5 font-semibold w-36">{t('products.sku')}</th>
                  <th className="px-3 py-2.5 font-semibold w-48">{t('products.name')}</th>
                  <th className="px-3 py-2.5 font-semibold w-32">{t('products.category')}</th>
                  <th className="px-3 py-2.5 font-semibold w-32">{t('products.brand')}</th>
                  <th className="px-3 py-2.5 font-semibold w-40">{t('products.supplier')}</th>
                  <th className="px-3 py-2.5 font-semibold w-32">{t('products.price')}</th>
                  <th className="px-3 py-2.5 font-semibold w-24">{t('products.stock')}</th>
                  <th className="px-3 py-2.5 font-semibold w-24">{t('products.unit')}</th>
                  <th className="px-3 py-2.5 font-semibold w-24">{t('products.weight')}</th>
                  <th className="px-3 py-2.5 font-semibold w-52">{t('products.description')}</th>
                  <th className="px-3 py-2.5 font-semibold w-12 text-center">
                    {t('table.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {validatedRows.map((row, idx) => {
                  const hasRowError = Object.values(row.errors).some(Boolean);
                  return (
                    <tr
                      key={row.rowKey}
                      className={
                        hasRowError ? 'bg-rose-50/50 dark:bg-rose-950/15' : ''
                      }
                    >
                      <td className="px-3 py-2 text-slate-400 tabular-nums align-top pt-3.5">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          value={row.sku}
                          maxLength={INPUT_LIMITS.SKU}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.sku)}
                          onChange={(e) =>
                            updateRow(row.rowKey, { sku: sanitizeSku(e.target.value) })
                          }
                        />
                        {row.errors.sku && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.sku}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          value={row.name}
                          maxLength={INPUT_LIMITS.PRODUCT_NAME}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.name)}
                          onChange={(e) => updateRow(row.rowKey, { name: e.target.value })}
                        />
                        {row.errors.name && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.name}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <select
                          value={row.category}
                          disabled={isImporting}
                          onChange={(e) =>
                            updateRow(row.rowKey, { category: e.target.value })
                          }
                          className={`w-full h-9 px-2 text-xs rounded-md border bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 ${
                            row.errors.category
                              ? 'border-danger'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {!ALLOWED_CATEGORIES.includes(
                            row.category as (typeof ALLOWED_CATEGORIES)[number],
                          ) && <option value={row.category}>{row.category || '-'}</option>}
                          <option value="Electronics">Electronics</option>
                          <option value="Accessories">Accessories</option>
                          <option value="Furniture">Furniture</option>
                          <option value="Stationery">Stationery</option>
                        </select>
                        {row.errors.category && (
                          <p className="text-[11px] text-danger mt-1">
                            {row.errors.category}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          value={row.brand}
                          maxLength={INPUT_LIMITS.BRAND}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.brand)}
                          onChange={(e) => updateRow(row.rowKey, { brand: e.target.value })}
                        />
                        {row.errors.brand && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.brand}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          value={row.supplier}
                          maxLength={INPUT_LIMITS.SUPPLIER}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.supplier)}
                          onChange={(e) =>
                            updateRow(row.rowKey, { supplier: e.target.value })
                          }
                        />
                        {row.errors.supplier && (
                          <p className="text-[11px] text-danger mt-1">
                            {row.errors.supplier}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={row.price}
                          maxLength={12}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.price)}
                          onChange={(e) =>
                            updateRow(row.rowKey, {
                              price: sanitizeIntegerInput(e.target.value),
                            })
                          }
                          className="tabular-nums"
                        />
                        {row.errors.price && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.price}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={row.stock}
                          maxLength={7}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.stock)}
                          onChange={(e) =>
                            updateRow(row.rowKey, {
                              stock: sanitizeIntegerInput(e.target.value),
                            })
                          }
                          className="tabular-nums"
                        />
                        {row.errors.stock && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.stock}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <select
                          value={row.unit}
                          disabled={isImporting}
                          onChange={(e) => updateRow(row.rowKey, { unit: e.target.value })}
                          className={`w-full h-9 px-2 text-xs rounded-md border bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 ${
                            row.errors.unit
                              ? 'border-danger'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {!ALLOWED_UNITS.includes(
                            row.unit as (typeof ALLOWED_UNITS)[number],
                          ) && <option value={row.unit}>{row.unit || '-'}</option>}
                          <option value="pcs">pcs</option>
                          <option value="unit">unit</option>
                          <option value="box">box</option>
                          <option value="set">set</option>
                        </select>
                        {row.errors.unit && (
                          <p className="text-[11px] text-danger mt-1">{row.errors.unit}</p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={row.weight}
                          maxLength={7}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.weight)}
                          onChange={(e) =>
                            updateRow(row.rowKey, {
                              weight: sanitizeIntegerInput(e.target.value),
                            })
                          }
                          className="tabular-nums"
                        />
                        {row.errors.weight && (
                          <p className="text-[11px] text-danger mt-1">
                            {row.errors.weight}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-2 align-top">
                        <Input
                          value={row.description}
                          maxLength={INPUT_LIMITS.DESCRIPTION}
                          disabled={isImporting}
                          hasError={Boolean(row.errors.description)}
                          onChange={(e) =>
                            updateRow(row.rowKey, { description: e.target.value })
                          }
                        />
                        {row.errors.description && (
                          <p className="text-[11px] text-danger mt-1">
                            {row.errors.description}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-2 text-center align-top pt-3.5">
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
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </article>
  );
}
