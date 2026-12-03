import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAdd,
  IoChevronBack,
  IoChevronForward,
  IoCreateOutline,
  IoDownloadOutline,
  IoFlagOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/common/Button';
import { deleteTarget } from '@/features/targets/targetsSlice';
import type { TargetRecord } from '@/features/targets/targetsTypes';
import { TargetFormModal } from '@/pages/admin/targets/TargetFormModal';
import { confirmDelete, toastSuccess } from '@/utils/alert';
import { exportToExcel } from '@/utils/excelExport';

export function TargetsListPage() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.targets.items);

  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [isExporting, setIsExporting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<TargetRecord | null>(null);
  const [draftMonth, setDraftMonth] = useState<number | undefined>();

  const monthNames = useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'id-ID';
    const formatter = new Intl.DateTimeFormat(locale, { month: 'long' });
    return Array.from({ length: 12 }, (_, idx) =>
      formatter.format(new Date(selectedYear, idx, 1)),
    );
  }, [i18n.language, selectedYear]);

  const yearTargetsMap = useMemo(() => {
    const map = new Map<number, TargetRecord>();
    for (const item of items) {
      if (item.year === selectedYear && !map.has(item.month)) {
        map.set(item.month, item);
      }
    }
    return map;
  }, [items, selectedYear]);

  const yearSummary = useMemo(() => {
    const list = Array.from(yearTargetsMap.values());
    const totalAmount = list.reduce((sum, item) => sum + item.targetAmount, 0);
    const maxAmount = list.reduce(
      (max, item) => Math.max(max, item.targetAmount),
      0,
    );
    return {
      filledCount: list.length,
      totalAmount,
      maxAmount,
    };
  }, [yearTargetsMap]);

  const handleOpenAdd = (monthNumber?: number) => {
    setEditingTarget(null);
    if (monthNumber) {
      setDraftMonth(monthNumber);
    } else {
      const firstEmpty = Array.from({ length: 12 }, (_, idx) => idx + 1).find(
        (m) => !yearTargetsMap.has(m),
      );
      setDraftMonth(firstEmpty ?? 1);
    }
    setModalOpen(true);
  };

  const handleOpenEdit = (row: TargetRecord) => {
    setEditingTarget(row);
    setDraftMonth(row.month);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDelete();
    if (!ok) return;
    await dispatch(deleteTarget(id));
    void toastSuccess(t('table.deleteSuccess'));
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const yearItems = Array.from(yearTargetsMap.values()).sort(
        (a, b) => a.month - b.month,
      );
      await exportToExcel({
        filenamePrefix: `target-penjualan-${selectedYear}`,
        sheetName: `Targets ${selectedYear}`,
        title: `${t('targets.title')} ${selectedYear}`,
        columns: [
          { header: t('targets.month'), key: 'month', width: 16 },
          { header: t('targets.year'), key: 'year', width: 10 },
          { header: t('targets.targetAmount'), key: 'targetAmount', width: 20 },
          { header: t('targets.notes'), key: 'notes', width: 32 },
        ],
        data: yearItems.map((item) => ({
          month: monthNames[item.month - 1],
          year: item.year,
          targetAmount: item.targetAmount,
          notes: item.notes,
        })),
      });
      void toastSuccess(t('table.exportSuccess'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col xl:h-full min-h-0 gap-4">
      {/* Header Bar */}
      <header className="shrink-0 lg:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoFlagOutline className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('targets.title')}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                {t('targets.filledMonths', { count: yearSummary.filledCount })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t('targets.annualTotal', { year: selectedYear })}:{' '}
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                Rp {yearSummary.totalAmount.toLocaleString('id-ID')}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Year Stepper */}
          <div className="inline-flex items-center rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#edf1ef] dark:bg-slate-800 h-8">
            <button
              type="button"
              onClick={() => setSelectedYear((y) => Math.max(2020, y - 1))}
              title={String(selectedYear - 1)}
              className="h-full px-2 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
            >
              <IoChevronBack className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs font-bold font-mono text-slate-800 dark:text-slate-100">
              {selectedYear}
            </span>
            <button
              type="button"
              onClick={() => setSelectedYear((y) => Math.min(2100, y + 1))}
              title={String(selectedYear + 1)}
              className="h-full px-2 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
            >
              <IoChevronForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isExporting}
            onClick={() => void handleExport()}
            leftIcon={<IoDownloadOutline className="h-3.5 w-3.5" />}
          >
            {t('common.export')}
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={yearSummary.filledCount >= 12}
            onClick={() => handleOpenAdd()}
            leftIcon={<IoAdd className="h-4 w-4" />}
          >
            {t('common.add')}
          </Button>
        </div>
      </header>

      {/* 12-Month Annual Target Grid (Full-height on desktop, Edit & Delete only) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:grid-rows-3 gap-3">
        {monthNames.map((monthLabel, idx) => {
          const monthNum = idx + 1;
          const quarter = `Q${Math.ceil(monthNum / 3)}`;
          const record = yearTargetsMap.get(monthNum);

          if (!record) {
            return (
              <div
                key={monthNum}
                className="rounded-xl border border-dashed border-[#c2ceca] dark:border-slate-700 bg-[#edf1ef]/50 dark:bg-slate-900/40 p-4 flex flex-col justify-between min-h-[144px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {monthLabel} {selectedYear}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {quarter} · #{String(monthNum).padStart(2, '0')}
                  </span>
                </div>

                <p className="text-xs text-slate-400 dark:text-slate-500 my-2">
                  {t('targets.noTarget')}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenAdd(monthNum)}
                  leftIcon={<IoAdd className="h-3.5 w-3.5" />}
                  className="w-full justify-center"
                >
                  {t('targets.setTarget')}
                </Button>
              </div>
            );
          }

          const weightPct =
            yearSummary.maxAmount > 0
              ? Math.round((record.targetAmount / yearSummary.maxAmount) * 100)
              : 0;

          return (
            <article
              key={record.id}
              className="rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between min-h-[144px]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {monthLabel} {record.year}
                  </h2>
                  <span className="text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-400">
                    {quarter} · #{String(monthNum).padStart(2, '0')}
                  </span>
                </div>

                <p className="text-xl font-bold text-teal-700 dark:text-teal-400 tracking-tight">
                  Rp {record.targetAmount.toLocaleString('id-ID')}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {record.notes || '-'}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="h-1.5 w-full rounded-full bg-[#e2e8e6] dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all"
                    style={{ width: `${weightPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#dde4e1] dark:border-slate-800">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {yearSummary.totalAmount > 0
                      ? `${Math.round(
                          (record.targetAmount / yearSummary.totalAmount) * 100,
                        )}% porsi tahunan`
                      : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(record)}
                      title={t('common.edit')}
                      className="h-7 w-7 p-0!"
                    >
                      <IoCreateOutline className="h-4 w-4 text-primary" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleDelete(record.id)}
                      title={t('common.delete')}
                      className="h-7 w-7 p-0!"
                    >
                      <IoTrashOutline className="h-4 w-4 text-danger" />
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <TargetFormModal
        key={
          editingTarget?.id ??
          (modalOpen ? `create-${selectedYear}-${draftMonth ?? 1}` : 'closed')
        }
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingTarget={editingTarget}
        initialMonth={draftMonth}
        initialYear={selectedYear}
      />
    </div>
  );
}
