import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoCubeOutline,
  IoDocumentTextOutline,
  IoPricetagOutline,
  IoSaveOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { saveProduct } from '@/features/products/productsSlice';
import type { ProductFormPayload } from '@/features/products/productsTypes';
import { toastSuccess } from '@/utils/alert';
import {
  INPUT_LIMITS,
  sanitizeIntegerInput,
  sanitizeSku,
  validateDescription,
  validateNumberRange,
  validateSafeText,
  validateSku,
} from '@/utils/validation';

interface ProductFormState {
  id?: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  price: string;
  stock: string;
  unit: string;
  weight: string;
  supplier: string;
  isActive: ProductFormPayload['isActive'];
  description: string;
}

type ProductFormErrors = Partial<Record<keyof ProductFormState, string>>;

export function ProductFormPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const existing = useAppSelector((s) => s.products.items.find((p) => p.id === id));
  const isEdit = Boolean(id && existing);
  const backTarget = isEdit && id ? `/admin/products/${id}` : '/admin/products';

  const [form, setForm] = useState<ProductFormState>(() =>
    existing
      ? {
          id: existing.id,
          sku: existing.sku,
          name: existing.name,
          category: existing.category,
          brand: existing.brand,
          price: String(existing.price),
          stock: String(existing.stock),
          unit: existing.unit,
          weight: String(existing.weight),
          supplier: existing.supplier,
          isActive: existing.isActive,
          description: existing.description,
        }
      : {
          sku: '',
          name: '',
          category: 'Electronics',
          brand: '',
          price: '',
          stock: '',
          unit: 'pcs',
          weight: '',
          supplier: '',
          isActive: 'Y',
          description: '',
        },
  );
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const clearError = (field: keyof ProductFormState) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const priceNum = form.price === '' ? Number.NaN : Number(form.price);
    const stockNum = form.stock === '' ? Number.NaN : Number(form.stock);
    const weightNum = form.weight === '' ? Number.NaN : Number(form.weight);

    const nextErrors: ProductFormErrors = {
      sku: validateSku(form.sku),
      name: validateSafeText(form.name, INPUT_LIMITS.PRODUCT_NAME),
      brand: validateSafeText(form.brand, INPUT_LIMITS.BRAND),
      supplier: validateSafeText(form.supplier, INPUT_LIMITS.SUPPLIER),
      price: validateNumberRange(priceNum, 0, INPUT_LIMITS.PRICE_MAX),
      stock: validateNumberRange(stockNum, 0, INPUT_LIMITS.STOCK_MAX, true),
      weight: validateNumberRange(weightNum, 0, INPUT_LIMITS.WEIGHT_MAX, true),
      description: validateDescription(form.description),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);
    try {
      await dispatch(
        saveProduct({
          id: form.id,
          sku: form.sku.trim(),
          name: form.name.trim(),
          category: form.category,
          brand: form.brand.trim(),
          price: priceNum,
          stock: stockNum,
          unit: form.unit,
          weight: weightNum,
          supplier: form.supplier.trim(),
          isActive: form.isActive,
          description: form.description.trim(),
        }),
      ).unwrap();
      void toastSuccess(t('table.saveSuccess'));
      navigate(backTarget);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="w-full h-full flex flex-col gap-3">
      <header className="shrink-0 sm:h-[68px] min-h-[68px] flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoCubeOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {isEdit ? t('products.editTitle') : t('products.createTitle')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('products.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => navigate(backTarget)}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form="product-form"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </div>
      </header>

      <form
        id="product-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 flex flex-col"
      >
        <fieldset disabled={isSaving} className="flex-1 flex flex-col gap-3">
          {/* Row 1: Symmetrical Core Info (2/3) + Pricing & Stock (1/3) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
            <section className="lg:col-span-2 h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <IoCubeOutline className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t('products.detailTitle')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('products.infoSubtitle')}
                  </p>
                </div>
              </div>

              <div className="p-4 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                <FormField
                  label={t('products.sku')}
                  required
                  error={errors.sku}
                  charCount={form.sku.length}
                  maxLength={INPUT_LIMITS.SKU}
                >
                  <Input
                    value={form.sku}
                    maxLength={INPUT_LIMITS.SKU}
                    hasError={Boolean(errors.sku)}
                    onChange={(e) => {
                      setForm({ ...form, sku: sanitizeSku(e.target.value) });
                      clearError('sku');
                    }}
                    placeholder="ELC-LP-001"
                  />
                </FormField>

                <FormField
                  label={t('products.name')}
                  required
                  error={errors.name}
                  charCount={form.name.length}
                  maxLength={INPUT_LIMITS.PRODUCT_NAME}
                >
                  <Input
                    value={form.name}
                    maxLength={INPUT_LIMITS.PRODUCT_NAME}
                    hasError={Boolean(errors.name)}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      clearError('name');
                    }}
                  />
                </FormField>

                <FormField label={t('products.category')} required>
                  <Select
                    options={[
                      { label: 'Electronics', value: 'Electronics' },
                      { label: 'Accessories', value: 'Accessories' },
                      { label: 'Furniture', value: 'Furniture' },
                      { label: 'Stationery', value: 'Stationery' },
                    ]}
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: String(val) })}
                    disabled={isSaving}
                    searchable
                  />
                </FormField>

                <FormField
                  label={t('products.brand')}
                  required
                  error={errors.brand}
                  charCount={form.brand.length}
                  maxLength={INPUT_LIMITS.BRAND}
                >
                  <Input
                    value={form.brand}
                    maxLength={INPUT_LIMITS.BRAND}
                    hasError={Boolean(errors.brand)}
                    onChange={(e) => {
                      setForm({ ...form, brand: e.target.value });
                      clearError('brand');
                    }}
                  />
                </FormField>

                <FormField
                  label={t('products.supplier')}
                  required
                  error={errors.supplier}
                  charCount={form.supplier.length}
                  maxLength={INPUT_LIMITS.SUPPLIER}
                  className="sm:col-span-2"
                >
                  <Input
                    value={form.supplier}
                    maxLength={INPUT_LIMITS.SUPPLIER}
                    hasError={Boolean(errors.supplier)}
                    onChange={(e) => {
                      setForm({ ...form, supplier: e.target.value });
                      clearError('supplier');
                    }}
                  />
                </FormField>
              </div>
            </section>

            <section className="h-full flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-emerald-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <IoPricetagOutline className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t('products.price')} & {t('products.stock')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('products.pricingSubtitle')}
                  </p>
                </div>
              </div>

              <div className="p-4 flex-1 space-y-3">
                <FormField label={t('products.price')} required error={errors.price}>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    maxLength={12}
                    value={form.price}
                    hasError={Boolean(errors.price)}
                    onChange={(e) => {
                      setForm({ ...form, price: sanitizeIntegerInput(e.target.value) });
                      clearError('price');
                    }}
                    className="tabular-nums"
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-3">
                  <FormField label={t('products.stock')} required error={errors.stock}>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      maxLength={7}
                      value={form.stock}
                      hasError={Boolean(errors.stock)}
                      onChange={(e) => {
                        setForm({ ...form, stock: sanitizeIntegerInput(e.target.value) });
                        clearError('stock');
                      }}
                      className="tabular-nums"
                    />
                  </FormField>

                  <FormField label={t('products.unit')} required>
                    <Select
                      options={[
                        { label: 'pcs', value: 'pcs' },
                        { label: 'unit', value: 'unit' },
                        { label: 'box', value: 'box' },
                        { label: 'set', value: 'set' },
                      ]}
                      value={form.unit}
                      onChange={(val) => setForm({ ...form, unit: String(val) })}
                      disabled={isSaving}
                      searchable
                    />
                  </FormField>
                </div>

                <FormField label={t('products.weight')} required error={errors.weight}>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    maxLength={7}
                    value={form.weight}
                    hasError={Boolean(errors.weight)}
                    onChange={(e) => {
                      setForm({ ...form, weight: sanitizeIntegerInput(e.target.value) });
                      clearError('weight');
                    }}
                    className="tabular-nums"
                  />
                </FormField>
              </div>
            </section>
          </div>

          {/* Row 2: Full-Width Description, fills remaining height without overflow */}
          <section className="flex-1 flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <IoDocumentTextOutline className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t('products.description')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('products.descriptionSubtitle')}
                </p>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col">
              <FormField
                label={t('products.description')}
                error={errors.description}
                charCount={form.description.length}
                maxLength={INPUT_LIMITS.DESCRIPTION}
                className="flex-1"
              >
                <Textarea
                  rows={3}
                  maxLength={INPUT_LIMITS.DESCRIPTION}
                  hasError={Boolean(errors.description)}
                  value={form.description}
                  onChange={(e) => {
                    setForm({ ...form, description: e.target.value });
                    clearError('description');
                  }}
                  className="flex-1 min-h-[84px]"
                />
              </FormField>
            </div>
          </section>
        </fieldset>
      </form>
    </article>
  );
}
