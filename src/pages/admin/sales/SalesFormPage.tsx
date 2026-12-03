import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAddOutline,
  IoDocumentTextOutline,
  IoListOutline,
  IoPersonOutline,
  IoReceiptOutline,
  IoSaveOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Input } from '@/components/common/Input';
import { Select, type SelectOption } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { saveSale } from '@/features/sales/salesSlice';
import type {
  PaymentMethod,
  SaleLineItem,
  SaleRecord,
} from '@/features/sales/salesTypes';
import { toastSuccess } from '@/utils/alert';
import { formatForInput } from '@/utils/date';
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

interface DraftLineItem {
  id: string;
  productId: string;
  productName: string;
  qtyText: string;
  unitPrice: number;
}

interface ItemError {
  productId?: string;
  qty?: string;
}

interface FormErrors {
  invoiceNo?: string;
  saleDate?: string;
  paymentMethod?: string;
  customerName?: string;
  customerEmail?: string;
  notes?: string;
  items?: Record<string, ItemError>;
}

export function SalesFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const existingSale = useAppSelector((s) =>
    id ? s.sales.items.find((item) => item.id === id) : undefined,
  );

  if (id && !existingSale) {
    return (
      <section className="w-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 bg-[#f5f7f6] dark:bg-slate-900 p-8 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t('table.noRows')}
        </p>
        <Button variant="outline" size="sm" onClick={() => navigate('/admin/sales')}>
          {t('common.back')}
        </Button>
      </section>
    );
  }

  return (
    <SalesFormInner
      key={existingSale?.id ?? 'create'}
      existingSale={existingSale}
    />
  );
}

function SalesFormInner({ existingSale }: { existingSale?: SaleRecord }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const products = useAppSelector((s) => s.products.items);
  const salesCount = useAppSelector((s) => s.sales.items.length);
  const isEdit = Boolean(existingSale);

  const [invoiceNo, setInvoiceNo] = useState(
    () =>
      existingSale?.invoiceNo ??
      `SLS-2026-${String(salesCount + 1).padStart(3, '0')}`,
  );
  const [saleDate, setSaleDate] = useState(
    () => existingSale?.saleDate ?? formatForInput(new Date()),
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    () => existingSale?.paymentMethod ?? 'Transfer',
  );
  const [customerName, setCustomerName] = useState(
    () => existingSale?.customerName ?? '',
  );
  const [customerEmail, setCustomerEmail] = useState(
    () => existingSale?.customerEmail ?? '',
  );
  const [notes, setNotes] = useState(() => existingSale?.notes ?? '');
  const [items, setItems] = useState<DraftLineItem[]>(() => {
    if (existingSale && existingSale.items.length > 0) {
      return existingSale.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        qtyText: String(item.qty),
        unitPrice: item.unitPrice,
      }));
    }
    return [
      {
        id: `line-${Date.now()}`,
        productId: '',
        productName: '',
        qtyText: '1',
        unitPrice: 0,
      },
    ];
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const paymentOptions = useMemo<SelectOption[]>(
    () => ALLOWED_PAYMENT_METHODS.map((m) => ({ value: m, label: m })),
    [],
  );

  const productOptions = useMemo<SelectOption[]>(
    () =>
      products.map((p) => ({
        value: p.id,
        label: `${p.name} — Rp ${p.price.toLocaleString('id-ID')}`,
      })),
    [products],
  );

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (Number(item.qtyText) || 0) * item.unitPrice,
        0,
      ),
    [items],
  );

  const cancelTarget =
    isEdit && existingSale ? `/admin/sales/${existingSale.id}` : '/admin/sales';

  const handleAddLine = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}-${prev.length + 1}`,
        productId: '',
        productName: '',
        qtyText: '1',
        unitPrice: 0,
      },
    ]);
  };

  const handleRemoveLine = (lineId: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== lineId) : prev));
  };

  const handleProductChange = (lineId: string, selectedProductId: string) => {
    const prod = products.find((p) => p.id === selectedProductId);
    setItems((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? {
              ...l,
              productId: selectedProductId,
              productName: prod?.name ?? '',
              unitPrice: prod?.price ?? 0,
            }
          : l,
      ),
    );
    setErrors((prev) => {
      if (!prev.items?.[lineId]?.productId) return prev;
      const nextItems = { ...prev.items };
      nextItems[lineId] = { ...nextItems[lineId], productId: undefined };
      return { ...prev, items: nextItems };
    });
  };

  const handleQtyChange = (lineId: string, raw: string) => {
    const clean = sanitizeIntegerInput(raw);
    setItems((prev) =>
      prev.map((l) => (l.id === lineId ? { ...l, qtyText: clean } : l)),
    );
    setErrors((prev) => {
      if (!prev.items?.[lineId]?.qty) return prev;
      const nextItems = { ...prev.items };
      nextItems[lineId] = { ...nextItems[lineId], qty: undefined };
      return { ...prev, items: nextItems };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const itemErrors: Record<string, ItemError> = {};
    let hasItemError = false;

    for (const line of items) {
      const prodErr = validateRequired(line.productId);
      const qtyErr = validateNumberRange(Number(line.qtyText), 1, 9999, true);
      if (prodErr || qtyErr) {
        itemErrors[line.id] = { productId: prodErr, qty: qtyErr };
        hasItemError = true;
      }
    }

    const nextErrors: FormErrors = {
      invoiceNo: validateSafeText(invoiceNo, 40),
      saleDate: validateRequired(saleDate),
      paymentMethod: validateAllowedOption(paymentMethod, ALLOWED_PAYMENT_METHODS),
      customerName: validatePersonName(customerName),
      customerEmail: validateEmail(customerEmail),
      notes: validateDescription(notes),
      items: hasItemError ? itemErrors : undefined,
    };

    const hasTopError = Boolean(
      nextErrors.invoiceNo ||
        nextErrors.saleDate ||
        nextErrors.paymentMethod ||
        nextErrors.customerName ||
        nextErrors.customerEmail ||
        nextErrors.notes ||
        hasItemError,
    );

    if (hasTopError) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      const normalizedItems: SaleLineItem[] = items.map((line) => ({
        id: line.id,
        productId: line.productId,
        productName: line.productName,
        qty: Number(line.qtyText),
        unitPrice: line.unitPrice,
      }));

      await dispatch(
        saveSale({
          id: existingSale?.id,
          invoiceNo: invoiceNo.trim(),
          saleDate,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          paymentMethod: paymentMethod as PaymentMethod,
          items: normalizedItems,
          totalAmount,
          notes: notes.trim(),
          isActive: existingSale?.isActive ?? 'Y',
        }),
      );

      void toastSuccess(
        isEdit ? t('form.updateSuccess') : t('form.createSuccess'),
      );
      navigate(cancelTarget);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="w-full space-y-4 pb-6">
      {/* Header Bar */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-teal-100/80 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <IoReceiptOutline className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {isEdit ? t('sales.editTitle') : t('sales.createTitle')}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('sales.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => navigate(cancelTarget)}
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            leftIcon={<IoSaveOutline className="h-4 w-4" />}
          >
            {t('common.save')}
          </Button>
        </div>
      </header>

      <fieldset disabled={isSaving} className="space-y-4">
        {/* Row 1: Transaction Info & Customer Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <IoReceiptOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('sales.invoiceNo')} &amp; {t('sales.paymentMethod')}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('sales.infoSubtitle')}
                </p>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label={t('sales.invoiceNo')}
                required
                error={errors.invoiceNo}
              >
                <Input
                  value={invoiceNo}
                  maxLength={40}
                  hasError={Boolean(errors.invoiceNo)}
                  onChange={(e) => {
                    setInvoiceNo(e.target.value);
                    if (errors.invoiceNo) {
                      setErrors((p) => ({ ...p, invoiceNo: undefined }));
                    }
                  }}
                />
              </FormField>

              <FormField
                label={t('sales.saleDate')}
                required
                error={errors.saleDate}
              >
                <Input
                  type="date"
                  value={saleDate}
                  hasError={Boolean(errors.saleDate)}
                  onChange={(e) => {
                    setSaleDate(e.target.value);
                    if (errors.saleDate) {
                      setErrors((p) => ({ ...p, saleDate: undefined }));
                    }
                  }}
                />
              </FormField>

              <FormField
                label={t('sales.paymentMethod')}
                required
                error={errors.paymentMethod}
                className="sm:col-span-2"
              >
                <Select
                  options={paymentOptions}
                  value={paymentMethod}
                  hasError={Boolean(errors.paymentMethod)}
                  onChange={(val) => {
                    setPaymentMethod(String(val));
                    if (errors.paymentMethod) {
                      setErrors((p) => ({ ...p, paymentMethod: undefined }));
                    }
                  }}
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <IoPersonOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('sales.customerName')}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('sales.customerSubtitle')}
                </p>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 gap-4">
              <FormField
                label={t('sales.customerName')}
                required
                error={errors.customerName}
              >
                <Input
                  value={customerName}
                  maxLength={INPUT_LIMITS.NAME}
                  hasError={Boolean(errors.customerName)}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) {
                      setErrors((p) => ({ ...p, customerName: undefined }));
                    }
                  }}
                />
              </FormField>

              <FormField
                label={t('sales.customerEmail')}
                required
                error={errors.customerEmail}
              >
                <Input
                  type="email"
                  value={customerEmail}
                  maxLength={INPUT_LIMITS.EMAIL}
                  hasError={Boolean(errors.customerEmail)}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    if (errors.customerEmail) {
                      setErrors((p) => ({ ...p, customerEmail: undefined }));
                    }
                  }}
                />
              </FormField>
            </div>
          </section>
        </div>

        {/* Row 2: Dynamic Line Items */}
        <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-emerald-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <IoListOutline className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('sales.itemsTitle')}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('sales.itemsSubtitle')}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddLine}
              leftIcon={<IoAddOutline className="h-4 w-4" />}
            >
              {t('sales.addItem')}
            </Button>
          </div>

          <div className="p-4 space-y-3">
            {items.map((line, index) => {
              const lineErr = errors.items?.[line.id];
              const lineSubtotal = (Number(line.qtyText) || 0) * line.unitPrice;
              return (
                <div
                  key={line.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start rounded-lg border border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef]/60 dark:bg-slate-800/30 p-3"
                >
                  <div className="md:col-span-5">
                    <FormField
                      label={`${t('sales.product')} #${index + 1}`}
                      required
                      error={lineErr?.productId}
                    >
                      <Select
                        options={productOptions}
                        value={line.productId}
                        searchable
                        hasError={Boolean(lineErr?.productId)}
                        onChange={(val) => handleProductChange(line.id, String(val))}
                      />
                    </FormField>
                  </div>

                  <div className="md:col-span-2">
                    <FormField
                      label={t('sales.qty')}
                      required
                      error={lineErr?.qty}
                    >
                      <Input
                        inputMode="numeric"
                        value={line.qtyText}
                        maxLength={4}
                        hasError={Boolean(lineErr?.qty)}
                        onChange={(e) => handleQtyChange(line.id, e.target.value)}
                      />
                    </FormField>
                  </div>

                  <div className="md:col-span-2">
                    <FormField label={t('sales.unitPrice')}>
                      <div className="h-9 px-3 rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#e6ebe9] dark:bg-slate-800/70 flex items-center text-sm text-slate-700 dark:text-slate-300">
                        Rp {line.unitPrice.toLocaleString('id-ID')}
                      </div>
                    </FormField>
                  </div>

                  <div className="md:col-span-2">
                    <FormField label={t('sales.subtotal')}>
                      <div className="h-9 px-3 rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#e6ebe9] dark:bg-slate-800/70 flex items-center text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Rp {lineSubtotal.toLocaleString('id-ID')}
                      </div>
                    </FormField>
                  </div>

                  <div className="md:col-span-1 flex md:justify-end md:pt-6">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={items.length <= 1}
                      onClick={() => handleRemoveLine(line.id)}
                      title={t('common.delete')}
                      className="h-9 w-9 p-0!"
                    >
                      <IoTrashOutline className="h-4 w-4 text-danger" />
                    </Button>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#d2dbd8] dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t('sales.totalAmount')}
              </span>
              <span className="text-lg font-bold text-teal-700 dark:text-teal-400">
                Rp {totalAmount.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </section>

        {/* Row 3: Notes */}
        <section className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-amber-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <IoDocumentTextOutline className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t('sales.notes')}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('sales.notesSubtitle')}
              </p>
            </div>
          </div>

          <div className="p-4">
            <FormField
              label={t('sales.notes')}
              error={errors.notes}
              charCount={notes.length}
              maxLength={INPUT_LIMITS.DESCRIPTION}
            >
              <Textarea
                rows={3}
                value={notes}
                maxLength={INPUT_LIMITS.DESCRIPTION}
                hasError={Boolean(errors.notes)}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (errors.notes) {
                    setErrors((p) => ({ ...p, notes: undefined }));
                  }
                }}
              />
            </FormField>
          </div>
        </section>
      </fieldset>
    </form>
  );
}
