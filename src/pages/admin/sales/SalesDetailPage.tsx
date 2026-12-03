import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoArrowBack,
  IoArrowForwardOutline,
  IoBanOutline,
  IoCarOutline,
  IoCheckmark,
  IoCheckmarkCircleOutline,
  IoChevronDown,
  IoCubeOutline,
  IoDocumentTextOutline,
  IoHomeOutline,
  IoListOutline,
  IoPersonOutline,
  IoReceiptOutline,
  IoSaveOutline,
  IoTimeOutline,
} from 'react-icons/io5';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { FormField } from '@/components/common/FormField';
import { Modal } from '@/components/common/Modal';
import { Textarea } from '@/components/common/Textarea';
import {
  advanceSaleStatus,
  getNextSaleStatus,
  voidSale,
} from '@/features/sales/salesSlice';
import type { SaleOrderStatus } from '@/features/sales/salesTypes';
import { confirmAction, toastSuccess } from '@/utils/alert';
import { formatDate, formatDateTime, formatRelativeTime } from '@/utils/date';
import {
  INPUT_LIMITS,
  validateDescription,
  validateRequired,
} from '@/utils/validation';

const STAGE_ICONS: Record<
  SaleOrderStatus,
  React.ComponentType<{ className?: string }>
> = {
  created: IoReceiptOutline,
  processing: IoCubeOutline,
  shipping: IoCarOutline,
  delivered: IoHomeOutline,
  completed: IoCheckmarkCircleOutline,
};

export function SalesDetailPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [statusNoteError, setStatusNoteError] = useState<string | undefined>();
  const [isAdvancing, setIsAdvancing] = useState(false);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  const sale = useAppSelector((s) =>
    s.sales.items.find((item) => item.id === id),
  );

  useEffect(() => {
    if (!actionMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(e.target as Node)
      ) {
        setActionMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActionMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [actionMenuOpen]);

  if (!sale) {
    return (
      <section className="w-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 bg-[#f5f7f6] dark:bg-slate-900 p-8 text-center space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {t('table.noRows')}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/admin/sales')}
        >
          {t('common.back')}
        </Button>
      </section>
    );
  }

  const isActive = sale.isActive === 'Y';
  const totalQty = sale.items.reduce((acc, item) => acc + item.qty, 0);
  const nextStage = getNextSaleStatus(sale.orderStatus);
  const descendingTimeline = [...sale.timeline].reverse();

  const openStatusModal = () => {
    if (!nextStage) return;
    setStatusNote('');
    setStatusNoteError(undefined);
    setStatusModalOpen(true);
  };

  const handleConfirmAdvanceStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!nextStage || isAdvancing) return;

    const noteError =
      validateRequired(statusNote) ?? validateDescription(statusNote);
    if (noteError) {
      setStatusNoteError(noteError);
      return;
    }

    setIsAdvancing(true);
    try {
      await dispatch(
        advanceSaleStatus({
          id: sale.id,
          nextStatus: nextStage,
          note: statusNote.trim(),
        }),
      );
      setStatusModalOpen(false);
      setStatusNote('');
      void toastSuccess(
        t('sales.statusUpdated', {
          stage: t(`sales.orderStages.${nextStage}`),
        }),
      );
    } finally {
      setIsAdvancing(false);
    }
  };

  const handleVoid = async () => {
    setActionMenuOpen(false);
    if (!isActive) return;
    const ok = await confirmAction({
      title: t('sales.voidConfirmTitle'),
      text: t('sales.voidConfirmText'),
      confirmText: t('sales.voidAction'),
      isDanger: true,
    });
    if (!ok) return;

    await dispatch(voidSale(sale.id));
    void toastSuccess(t('sales.voidSuccess'));
  };

  return (
    <div className="flex flex-col lg:h-full min-h-0 gap-4 lg:overflow-hidden">
      {/* Fixed Header Bar */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/sales')}
            title={t('common.back')}
            className="h-9 w-9 p-0! rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#e6ebe9] dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700"
          >
            <IoArrowBack className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
                {sale.invoiceNo}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {isActive ? t('status.active') : t('sales.void')}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                {t(`sales.orderStages.${sale.orderStatus}`)}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('sales.detailTitle')} ·{' '}
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {sale.customerName}
              </span>
            </p>
          </div>
        </div>

        {/* Action Dropdown (Void only for active transactions) */}
        {isActive && (
          <div ref={actionMenuRef} className="relative">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActionMenuOpen((prev) => !prev)}
              rightIcon={
                <IoChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    actionMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              }
            >
              {t('table.actions')}
            </Button>

            {actionMenuOpen && (
              <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#f5f7f6] dark:bg-slate-800 shadow-lg py-1 overflow-hidden">
                <button
                  type="button"
                  onClick={() => void handleVoid()}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <IoBanOutline className="h-4 w-4 shrink-0" />
                  <span>{t('sales.voidAction')}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Split Body: Fixed 1 Screen on Desktop (Scrollable Inside Panels Only) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:overflow-hidden">
        {/* Left Scrollable Content */}
        <div className="lg:col-span-8 flex flex-col min-h-0 lg:h-full lg:overflow-y-auto gap-4 lg:pr-1">
          {/* Row 1: Transaction Info & Customer Info */}
          <div className="shrink-0 grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.invoiceNo')}
                  </p>
                  <p className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {sale.invoiceNo}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.saleDate')}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {formatDate(sale.saleDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.paymentMethod')}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {sale.paymentMethod}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.totalAmount')}
                  </p>
                  <p className="mt-1 text-base font-bold text-teal-700 dark:text-teal-400">
                    Rp {sale.totalAmount.toLocaleString('id-ID')}
                  </p>
                </div>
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

              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.customerName')}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {sale.customerName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.customerEmail')}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 break-all">
                    {sale.customerEmail || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.itemsCount')}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {sale.items.length} item ({totalQty} qty)
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('sales.orderStatus')}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-teal-700 dark:text-teal-400">
                    {t(`sales.orderStages.${sale.orderStatus}`)}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Row 2: Line Items Table */}
          <section className="shrink-0 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-emerald-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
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

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#edf1ef] dark:bg-slate-800/50 text-[11px] uppercase text-slate-500 dark:text-slate-400 border-b border-[#d2dbd8] dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-1.5 w-10">#</th>
                    <th className="px-3 py-1.5">{t('sales.product')}</th>
                    <th className="px-3 py-1.5 text-right">{t('sales.qty')}</th>
                    <th className="px-3 py-1.5 text-right">
                      {t('sales.unitPrice')}
                    </th>
                    <th className="px-3 py-1.5 text-right">
                      {t('sales.subtotal')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d2dbd8] dark:divide-slate-800">
                  {sale.items.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="hover:bg-teal-50/40 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-3 py-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-1.5 font-medium text-slate-900 dark:text-slate-100">
                        {item.productName}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-slate-700 dark:text-slate-300">
                        {item.qty}
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-700 dark:text-slate-300">
                        Rp {item.unitPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="px-3 py-1.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                        Rp {(item.qty * item.unitPrice).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#edf1ef] dark:bg-slate-800/40 border-t border-[#d2dbd8] dark:border-slate-800">
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                    >
                      {t('sales.totalAmount')}
                    </td>
                    <td className="px-3 py-2 text-right text-sm font-bold text-teal-700 dark:text-teal-400">
                      Rp {sale.totalAmount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Row 3: Notes */}
          <section className="shrink-0 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-amber-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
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
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {sale.notes || '-'}
              </p>
            </div>
          </section>
        </div>

        {/* Right Fixed Column: Scrollable Order Timeline (Descending, Recorded Stages Only) */}
        <aside className="lg:col-span-4 flex flex-col min-h-0 h-full">
          <section className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="shrink-0 px-4 py-3 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <IoTimeOutline className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {t('sales.orderTimeline')}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {t('sales.orderTimelineSubtitle')}
                  </p>
                </div>
              </div>

              {nextStage && isActive && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={openStatusModal}
                  rightIcon={<IoArrowForwardOutline className="h-3.5 w-3.5" />}
                  className="w-full justify-center"
                >
                  {t('sales.advanceTo', {
                    stage: t(`sales.orderStages.${nextStage}`),
                  })}
                </Button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4">
              <ol className="relative space-y-0">
                {descendingTimeline.map((entry, idx) => {
                  const isLatest = idx === 0;
                  const isLastItem = idx === descendingTimeline.length - 1;
                  const Icon = STAGE_ICONS[entry.status];

                  return (
                    <li
                      key={`${entry.status}-${entry.timestamp}`}
                      className="relative flex gap-3 pb-5 last:pb-0"
                    >
                      {!isLastItem && (
                        <span className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-emerald-400 dark:bg-emerald-700" />
                      )}

                      <span
                        className={`relative z-10 h-8 w-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                          isLatest
                            ? 'border-teal-600 bg-teal-600 text-white ring-4 ring-teal-500/20'
                            : 'border-emerald-500 bg-emerald-500 text-white'
                        }`}
                      >
                        {isLatest ? (
                          <Icon className="h-4 w-4" />
                        ) : (
                          <IoCheckmark className="h-4 w-4" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {t(`sales.orderStages.${entry.status}`)}
                          </span>
                          {isLatest && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                              {t('sales.currentStage')}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 space-y-1">
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDateTime(entry.timestamp)} ·{' '}
                            {formatRelativeTime(entry.timestamp)}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {entry.note}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        </aside>
      </div>

      {/* Advance Status Modal with User Note */}
      <Modal
        isOpen={statusModalOpen && Boolean(nextStage)}
        onClose={() => !isAdvancing && setStatusModalOpen(false)}
        disableClose={isAdvancing}
        title={t('sales.updateStatusTitle')}
        subtitle={
          nextStage
            ? `${t(`sales.orderStages.${sale.orderStatus}`)} → ${t(
                `sales.orderStages.${nextStage}`,
              )}`
            : undefined
        }
        icon={<IoTimeOutline className="h-4 w-4" />}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isAdvancing}
              onClick={() => setStatusModalOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              form="advance-status-form"
              variant="primary"
              size="sm"
              isLoading={isAdvancing}
              leftIcon={<IoSaveOutline className="h-4 w-4" />}
            >
              {t('common.save')}
            </Button>
          </>
        }
      >
        <form
          id="advance-status-form"
          onSubmit={(e) => void handleConfirmAdvanceStatus(e)}
        >
          <fieldset disabled={isAdvancing}>
            <FormField
              label={t('sales.notes')}
              required
              error={statusNoteError}
              charCount={statusNote.length}
              maxLength={INPUT_LIMITS.DESCRIPTION}
            >
              <Textarea
                rows={3}
                value={statusNote}
                maxLength={INPUT_LIMITS.DESCRIPTION}
                placeholder={t('sales.statusNotePlaceholder')}
                hasError={Boolean(statusNoteError)}
                onChange={(e) => {
                  setStatusNote(e.target.value);
                  if (statusNoteError) setStatusNoteError(undefined);
                }}
              />
            </FormField>
          </fieldset>
        </form>
      </Modal>
    </div>
  );
}
