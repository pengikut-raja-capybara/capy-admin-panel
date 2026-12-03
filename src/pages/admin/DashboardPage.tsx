import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAdd,
  IoArrowForward,
  IoBagHandleOutline,
  IoCashOutline,
  IoFlagOutline,
  IoHomeOutline,
  IoListOutline,
  IoStatsChartOutline,
  IoTrendingUp,
} from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { Button } from '@/components/common/Button';
import { themeConfig } from '@/config/themeConfig';
import { SALE_ORDER_FLOW } from '@/features/sales/salesTypes';
import {
  formatIdrByUnit,
  getUnitStatementLabel,
  scaleIdrForChart,
} from '@/utils/currency';
import { formatDate } from '@/utils/date';

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const currencyUnit = useAppSelector((s) => s.ui.currencyUnit);
  const salesItems = useAppSelector((s) => s.sales.items);
  const targets = useAppSelector((s) => s.targets.items);

  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentMonthPrefix = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  const currentMonthLabel = useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'id-ID';
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(now);
  }, [i18n.language, now]);

  const currentMonthSales = useMemo(
    () =>
      salesItems.filter(
        (s) => s.isActive === 'Y' && s.saleDate.startsWith(currentMonthPrefix),
      ),
    [salesItems, currentMonthPrefix],
  );

  const currentMonthTarget = useMemo(
    () =>
      targets.find(
        (item) => item.year === currentYear && item.month === currentMonth,
      ),
    [targets, currentYear, currentMonth],
  );

  const monthlyRevenue = useMemo(
    () => currentMonthSales.reduce((sum, s) => sum + s.totalAmount, 0),
    [currentMonthSales],
  );

  const targetAmount = currentMonthTarget?.targetAmount ?? 0;
  const targetProgressPct =
    targetAmount > 0 ? Math.round((monthlyRevenue / targetAmount) * 100) : 0;
  const remainingTarget = Math.max(0, targetAmount - monthlyRevenue);
  const avgOrderValue =
    currentMonthSales.length > 0
      ? Math.round(monthlyRevenue / currentMonthSales.length)
      : 0;
  const pendingOrdersCount = currentMonthSales.filter(
    (s) => s.orderStatus !== 'completed',
  ).length;

  const kpiCards = [
    {
      label: t('dashboard.kpiOrders'),
      value: String(currentMonthSales.length),
      trend: `${pendingOrdersCount} ${t('dashboard.inProgress')} · ${
        currentMonthSales.length - pendingOrdersCount
      } ${t('sales.orderStages.completed')}`,
      icon: IoBagHandleOutline,
      cardBg:
        'bg-gradient-to-br from-[#f5f7f6] via-[#f5f7f6] to-amber-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/30',
      iconBg:
        'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm shadow-amber-500/20',
      trendClass:
        'bg-amber-100/80 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    },
    {
      label: t('reports.aov'),
      value: formatIdrByUnit(avgOrderValue, currencyUnit, i18n.language),
      trend: currentMonthLabel,
      icon: IoStatsChartOutline,
      cardBg:
        'bg-gradient-to-br from-[#f5f7f6] via-[#f5f7f6] to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30',
      iconBg:
        'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/20',
      trendClass:
        'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    },
  ];

  const unitLabel = getUnitStatementLabel(currencyUnit, i18n.language);

  const dailyBarData = useMemo(() => {
    const dummyRevenuePattern = [
      4.2, 5.8, 3.9, 6.4, 7.1, 8.5, 5.2, 4.8, 6.9, 7.4, 8.1, 9.2, 6.3, 5.7,
      7.8, 8.4, 9.6, 6.1, 5.4, 7.2, 8.9, 9.4, 7.6, 6.8, 8.3, 9.8, 7.1, 6.5,
      8.7, 9.1, 7.9,
    ];

    const labels: string[] = [];
    const revenuePerDay: number[] = [];

    for (let day = 1; day <= daysInMonth; day += 1) {
      labels.push(String(day).padStart(2, '0'));
      const revMillion =
        dummyRevenuePattern[(day - 1) % dummyRevenuePattern.length];
      revenuePerDay.push(scaleIdrForChart(revMillion * 1_000_000, currencyUnit));
    }

    return {
      labels,
      datasets: [
        {
          label: t('reports.revenue'),
          data: revenuePerDay,
          backgroundColor: themeConfig.chartColors[0],
          borderRadius: 4,
          barPercentage: 0.72,
        },
      ],
    };
  }, [currencyUnit, daysInMonth, t]);

  const latestMonthSales = useMemo(
    () =>
      [...currentMonthSales]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [currentMonthSales],
  );

  const stageCounts = useMemo(
    () =>
      SALE_ORDER_FLOW.map((stage) => ({
        stage,
        count: currentMonthSales.filter((s) => s.orderStatus === stage).length,
      })),
    [currentMonthSales],
  );

  return (
    <div className="flex flex-col lg:h-full min-h-0 gap-3 lg:overflow-hidden">
      {/* Standard 68px Tinted Header */}
      <header className="shrink-0 sm:h-[68px] min-h-[68px] rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoHomeOutline className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('dashboard.title')}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                {currentMonthLabel}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#edf1ef] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {unitLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t('dashboard.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/targets')}
            leftIcon={<IoFlagOutline className="h-3.5 w-3.5" />}
          >
            {t('nav.targets')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/sales/create')}
            leftIcon={<IoAdd className="h-4 w-4" />}
          >
            {t('sales.createTitle')}
          </Button>
        </div>
      </header>

      {/* Executive Business KPI Row (Merged Revenue vs Target Progress + Orders + AOV) */}
      <div className="shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Merged Revenue vs Target Progress Card (spans 2 columns) */}
        <div className="md:col-span-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-[#f5f7f6] via-[#f5f7f6] to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 px-4 py-2.5 shadow-xs flex flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('dashboard.kpiRevenue')} vs {t('dashboard.kpiTarget')}
              </p>
              <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatIdrByUnit(monthlyRevenue, currencyUnit, i18n.language)}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  /{' '}
                  {targetAmount > 0
                    ? formatIdrByUnit(targetAmount, currencyUnit, i18n.language)
                    : t('targets.noTarget')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100/80 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                {targetAmount > 0 ? `${targetProgressPct}%` : '-'}
              </span>
              <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/20">
                <IoCashOutline className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-2 w-full rounded-full bg-[#e2e8e6] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all"
                style={{ width: `${Math.min(100, targetProgressPct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                {targetAmount > 0
                  ? `${t('dashboard.remainingTarget')} ${formatIdrByUnit(
                      remainingTarget,
                      currencyUnit,
                      i18n.language,
                    )}`
                  : t('targets.noTarget')}
              </span>
              <span>{currentMonthLabel}</span>
            </div>
          </div>
        </div>

        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`rounded-xl border border-slate-200/80 dark:border-slate-800 ${kpi.cardBg} px-3.5 py-2.5 shadow-xs`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                    {kpi.label}
                  </p>
                  <p className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                    {kpi.value}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${kpi.trendClass}`}
                  >
                    <IoTrendingUp className="h-3 w-3 shrink-0" />
                    {kpi.trend}
                  </span>
                </div>
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${kpi.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prominent Row 2 (Taller): Daily Revenue Timeline + Target & Order Pipeline */}
      <div className="shrink-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-8">
          <BarChartCard
            title={`${t('dashboard.salesTrend')} — ${currentMonthLabel} (${unitLabel})`}
            data={dailyBarData}
            heightClass="h-52"
          />
        </div>

        <section className="lg:col-span-4 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
              {t('sales.orderStatus')}
            </h3>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {currentMonthSales.length} {t('nav.sales')}
            </span>
          </div>

          <div className="p-3.5 h-52 flex flex-col justify-between">
            {/* Single 100% Stacked Stage Distribution Bar */}
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#e2e8e6] dark:bg-slate-800">
              {stageCounts.map(({ stage, count }, idx) => {
                const pct =
                  currentMonthSales.length > 0
                    ? (count / currentMonthSales.length) * 100
                    : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={stage}
                    style={{
                      width: `${pct}%`,
                      backgroundColor:
                        themeConfig.chartColors[
                          idx % themeConfig.chartColors.length
                        ],
                    }}
                    title={`${t(`sales.orderStages.${stage}`)}: ${count}`}
                    className="h-full transition-all"
                  />
                );
              })}
            </div>

            <div className="space-y-1.5">
              {stageCounts.map(({ stage, count }, idx) => {
                const pct =
                  currentMonthSales.length > 0
                    ? Math.round((count / currentMonthSales.length) * 100)
                    : 0;
                const dotColor =
                  themeConfig.chartColors[idx % themeConfig.chartColors.length];
                return (
                  <div
                    key={stage}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                      />
                      {t(`sales.orderStages.${stage}`)}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {count}{' '}
                      <span className="text-[11px] font-normal text-slate-400">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#dde4e1] dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <span>{t('sales.void')}</span>
              <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                {
                  salesItems.filter(
                    (s) =>
                      s.isActive === 'N' &&
                      s.saleDate.startsWith(currentMonthPrefix),
                  ).length
                }
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Compact Row 3 (Fills remaining bottom height): Current Month Transactions */}
      <section className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="shrink-0 px-3.5 py-1.5 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <IoListOutline className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {t('dashboard.recentActivities')} ({currentMonthLabel})
            </h2>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/sales')}
            rightIcon={<IoArrowForward className="h-3.5 w-3.5" />}
            className="h-6! px-2! text-xs!"
          >
            {t('nav.sales')}
          </Button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          <table className="w-full text-xs text-left">
            <thead className="sticky top-0 z-10 bg-[#edf1ef] dark:bg-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400 border-b border-[#d2dbd8] dark:border-slate-800">
              <tr>
                <th className="px-3 py-1.5">{t('sales.invoiceNo')}</th>
                <th className="px-3 py-1.5">{t('sales.saleDate')}</th>
                <th className="px-3 py-1.5">{t('sales.customerName')}</th>
                <th className="px-3 py-1.5">{t('sales.paymentMethod')}</th>
                <th className="px-3 py-1.5 text-right">{t('sales.totalAmount')}</th>
                <th className="px-3 py-1.5">{t('sales.orderStatus')}</th>
              </tr>
            </thead>
              <tbody className="divide-y divide-[#d2dbd8] dark:divide-slate-800">
              {latestMonthSales.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-4 text-center text-slate-400 dark:text-slate-500"
                  >
                    {t('table.noRows')}
                  </td>
                </tr>
              ) : (
                latestMonthSales.map((sale) => (
                  <tr
                    key={sale.id}
                    onClick={() => navigate(`/admin/sales/${sale.id}`)}
                    className="hover:bg-teal-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="px-3 py-1.5 font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {sale.invoiceNo}
                    </td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">
                      {formatDate(sale.saleDate)}
                    </td>
                    <td className="px-3 py-1.5 font-medium text-slate-900 dark:text-slate-100">
                      {sale.customerName}
                    </td>
                    <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">
                      {sale.paymentMethod}
                    </td>
                    <td className="px-3 py-1.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatIdrByUnit(sale.totalAmount, currencyUnit, i18n.language)}
                    </td>
                    <td className="px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200">
                      {t(`sales.orderStages.${sale.orderStatus}`)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
