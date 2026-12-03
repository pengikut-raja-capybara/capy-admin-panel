import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAlertCircleOutline,
  IoBarChartOutline,
  IoCardOutline,
  IoChevronDown,
  IoCubeOutline,
  IoDocumentTextOutline,
  IoDownloadOutline,
  IoGridOutline,
  IoListOutline,
  IoPeopleOutline,
  IoTrendingUpOutline,
} from 'react-icons/io5';
import { useAppSelector } from '@/app/hooks';
import { BarChartCard } from '@/components/charts/BarChartCard';
import { DoughnutChartCard } from '@/components/charts/DoughnutChartCard';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select, type SelectOption } from '@/components/common/Select';
import { themeConfig } from '@/config/themeConfig';
import {
  formatIdrByUnit,
  formatSignedIdrByUnit,
  getUnitStatementLabel,
  scaleIdrForChart,
} from '@/utils/currency';
import { formatDate } from '@/utils/date';
import {
  exportComprehensivePdfReport,
  exportComprehensiveReport,
} from '@/utils/reportExport';

type ReportPreset = 'monthly' | 'quarterly' | 'semester' | 'annual' | 'custom';
type ReportTab = 'charts' | 'productsCustomers' | 'paymentsVoid' | 'table';

interface ReportRow {
  id: string;
  date: string;
  period: string;
  transactions: number;
  revenue: number;
  target: number;
  growth: string;
}

const REPORT_DATA: ReportRow[] = [
  // 2025 Historical Data
  { id: 'RPT-25-01', date: '2025-01-01', period: 'Jan 2025', transactions: 28, revenue: 52, target: 50, growth: '+2.0%' },
  { id: 'RPT-25-02', date: '2025-02-01', period: 'Feb 2025', transactions: 30, revenue: 55, target: 54, growth: '+5.8%' },
  { id: 'RPT-25-03', date: '2025-03-01', period: 'Mar 2025', transactions: 33, revenue: 60, target: 58, growth: '+9.1%' },
  { id: 'RPT-25-04', date: '2025-04-01', period: 'Apr 2025', transactions: 31, revenue: 57, target: 60, growth: '-5.0%' },
  { id: 'RPT-25-05', date: '2025-05-01', period: 'May 2025', transactions: 35, revenue: 63, target: 62, growth: '+10.5%' },
  { id: 'RPT-25-06', date: '2025-06-01', period: 'Jun 2025', transactions: 36, revenue: 66, target: 64, growth: '+4.8%' },
  { id: 'RPT-25-07', date: '2025-07-01', period: 'Jul 2025', transactions: 34, revenue: 64, target: 65, growth: '-3.0%' },
  { id: 'RPT-25-08', date: '2025-08-01', period: 'Aug 2025', transactions: 39, revenue: 70, target: 68, growth: '+9.4%' },
  { id: 'RPT-25-09', date: '2025-09-01', period: 'Sep 2025', transactions: 40, revenue: 72, target: 70, growth: '+2.9%' },
  { id: 'RPT-25-10', date: '2025-10-01', period: 'Oct 2025', transactions: 42, revenue: 75, target: 72, growth: '+4.2%' },
  { id: 'RPT-25-11', date: '2025-11-01', period: 'Nov 2025', transactions: 44, revenue: 78, target: 75, growth: '+4.0%' },
  { id: 'RPT-25-12', date: '2025-12-01', period: 'Dec 2025', transactions: 48, revenue: 84, target: 80, growth: '+7.7%' },
  // 2026 Data
  { id: 'RPT-26-01', date: '2026-01-01', period: 'Jan 2026', transactions: 38, revenue: 72, target: 70, growth: '+4.0%' },
  { id: 'RPT-26-02', date: '2026-02-01', period: 'Feb 2026', transactions: 41, revenue: 76.5, target: 75, growth: '+6.3%' },
  { id: 'RPT-26-03', date: '2026-03-01', period: 'Mar 2026', transactions: 45, revenue: 82, target: 80, growth: '+7.2%' },
  { id: 'RPT-26-04', date: '2026-04-01', period: 'Apr 2026', transactions: 43, revenue: 79, target: 82, growth: '-3.7%' },
  { id: 'RPT-26-05', date: '2026-05-01', period: 'May 2026', transactions: 49, revenue: 88, target: 85, growth: '+11.4%' },
  { id: 'RPT-26-06', date: '2026-06-01', period: 'Jun 2026', transactions: 51, revenue: 91, target: 88, growth: '+3.4%' },
  { id: 'RPT-26-07', date: '2026-07-01', period: 'Jul 2026', transactions: 54, revenue: 95, target: 90, growth: '+6.2%' },
  { id: 'RPT-26-08', date: '2026-08-01', period: 'Aug 2026', transactions: 62, revenue: 110, target: 100, growth: '+15.8%' },
  { id: 'RPT-26-09', date: '2026-09-01', period: 'Sep 2026', transactions: 58, revenue: 105, target: 110, growth: '-4.5%' },
  { id: 'RPT-26-10', date: '2026-10-01', period: 'Oct 2026', transactions: 74, revenue: 128, target: 115, growth: '+21.9%' },
  { id: 'RPT-26-11', date: '2026-11-01', period: 'Nov 2026', transactions: 80, revenue: 136, target: 125, growth: '+6.3%' },
  { id: 'RPT-26-12', date: '2026-12-01', period: 'Dec 2026', transactions: 86, revenue: 148.5, target: 140, growth: '+9.2%' },
];

export function ReportsPage() {
  const { t, i18n } = useTranslation();
  const currencyUnit = useAppSelector((s) => s.ui.currencyUnit);
  const unitLabel = getUnitStatementLabel(currencyUnit, i18n.language);
  const formatCompactRp = (millions: number) =>
    formatIdrByUnit(millions * 1_000_000, currencyUnit, i18n.language);
  const formatCompactSignedRp = (millions: number) =>
    formatSignedIdrByUnit(millions * 1_000_000, currencyUnit, i18n.language);

  const salesItems = useAppSelector((s) => s.sales.items);
  const targetItems = useAppSelector((s) => s.targets.items);
  const catalogProducts = useAppSelector((s) => s.products.items);

  const [activeTab, setActiveTab] = useState<ReportTab>('charts');
  const [preset, setPreset] = useState<ReportPreset>('semester');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedMonth, setSelectedMonth] = useState<string>('12');
  const [selectedQuarter, setSelectedQuarter] = useState<string>('4');
  const [selectedSemester, setSelectedSemester] = useState<string>('2');
  const [customStart, setCustomStart] = useState('2026-07-01');
  const [customEnd, setCustomEnd] = useState('2026-12-31');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [exportMenuOpen]);

  const presetOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'monthly', label: t('reports.presets.monthly') },
      { value: 'quarterly', label: t('reports.presets.quarterly') },
      { value: 'semester', label: t('reports.presets.semester') },
      { value: 'annual', label: t('reports.presets.annual') },
      { value: 'custom', label: t('reports.presets.custom') },
    ],
    [t],
  );

  const yearOptions = useMemo<SelectOption[]>(
    () => [
      { value: '2025', label: '2025' },
      { value: '2026', label: '2026' },
    ],
    [],
  );

  const monthOptions = useMemo<SelectOption[]>(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'id-ID';
    const formatter = new Intl.DateTimeFormat(locale, { month: 'short' });
    return Array.from({ length: 12 }, (_, idx) => ({
      value: String(idx + 1),
      label: formatter.format(new Date(2026, idx, 1)),
    }));
  }, [i18n.language]);

  const quarterOptions = useMemo<SelectOption[]>(
    () => [
      { value: '1', label: 'Q1 (Jan–Mar)' },
      { value: '2', label: 'Q2 (Apr–Jun)' },
      { value: '3', label: 'Q3 (Jul–Sep)' },
      { value: '4', label: 'Q4 (Oct–Dec)' },
    ],
    [],
  );

  const semesterOptions = useMemo<SelectOption[]>(
    () => [
      { value: '1', label: 'S1 (Jan–Jun)' },
      { value: '2', label: 'S2 (Jul–Dec)' },
    ],
    [],
  );

  const { startDate, endDate } = useMemo(() => {
    if (preset === 'custom') {
      return { startDate: customStart, endDate: customEnd };
    }
    const yr = selectedYear;
    if (preset === 'monthly') {
      const mNum = Number(selectedMonth);
      const mStr = String(mNum).padStart(2, '0');
      const lastDay = new Date(Number(yr), mNum, 0).getDate();
      return {
        startDate: `${yr}-${mStr}-01`,
        endDate: `${yr}-${mStr}-${String(lastDay).padStart(2, '0')}`,
      };
    }
    if (preset === 'quarterly') {
      const q = Number(selectedQuarter);
      const startM = (q - 1) * 3 + 1;
      const endM = q * 3;
      const lastDay = new Date(Number(yr), endM, 0).getDate();
      return {
        startDate: `${yr}-${String(startM).padStart(2, '0')}-01`,
        endDate: `${yr}-${String(endM).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
      };
    }
    if (preset === 'semester') {
      return selectedSemester === '1'
        ? { startDate: `${yr}-01-01`, endDate: `${yr}-06-30` }
        : { startDate: `${yr}-07-01`, endDate: `${yr}-12-31` };
    }
    return { startDate: `${yr}-01-01`, endDate: `${yr}-12-31` };
  }, [
    preset,
    selectedYear,
    selectedMonth,
    selectedQuarter,
    selectedSemester,
    customStart,
    customEnd,
  ]);

  const reportRowsWithLiveTargets = useMemo(() => {
    const targetMap = new Map<string, number>();
    for (const tgt of targetItems) {
      const key = `${tgt.year}-${String(tgt.month).padStart(2, '0')}`;
      targetMap.set(key, Number((tgt.targetAmount / 1_000_000).toFixed(2)));
    }
    return REPORT_DATA.map((row) => ({
      ...row,
      target: targetMap.get(row.date.slice(0, 7)) ?? row.target,
    }));
  }, [targetItems]);

  const filteredRows = useMemo(
    () =>
      reportRowsWithLiveTargets.filter((row) => {
        if (startDate && row.date < startDate) return false;
        if (endDate && row.date > endDate) return false;
        return true;
      }),
    [reportRowsWithLiveTargets, startDate, endDate],
  );

  const analystSummary = useMemo(() => {
    const totalRevenue = filteredRows.reduce((s, r) => s + r.revenue, 0);
    const totalTarget = filteredRows.reduce((s, r) => s + r.target, 0);
    const totalTransactions = filteredRows.reduce(
      (s, r) => s + r.transactions,
      0,
    );
    const variance = totalRevenue - totalTarget;
    const attainmentPct =
      totalTarget > 0 ? Math.round((totalRevenue / totalTarget) * 100) : 0;

    const mid = Math.floor(filteredRows.length / 2);
    let momentumPct = 0;
    if (filteredRows.length >= 2) {
      const firstHalf = filteredRows
        .slice(0, mid)
        .reduce((s, r) => s + r.revenue, 0);
      const secondHalf = filteredRows
        .slice(mid)
        .reduce((s, r) => s + r.revenue, 0);
      momentumPct =
        firstHalf > 0
          ? Number((((secondHalf - firstHalf) / firstHalf) * 100).toFixed(1))
          : 0;
    }

    const missedRow =
      filteredRows.find((r) => r.revenue < r.target) ??
      filteredRows.find((r) => r.growth.startsWith('-'));

    const liveVoidItems = salesItems.filter(
      (s) =>
        s.isActive === 'N' &&
        (!startDate || s.saleDate >= startDate) &&
        (!endDate || s.saleDate <= endDate),
    );

    const historicalVoidSamples = [
      {
        id: 'VOID-26-10',
        invoiceNo: 'INV-202610-041',
        customerName: 'PT Sentosa Makmur',
        saleDate: '2026-10-14',
        paymentMethod: 'Transfer' as const,
        notes: 'Revisi spesifikasi unit laptop sebelum pengiriman.',
        totalAmount: 14_500_000,
      },
      {
        id: 'VOID-26-09',
        invoiceNo: 'INV-202609-029',
        customerName: 'CV Anugerah Jaya',
        saleDate: '2026-09-18',
        paymentMethod: 'QRIS' as const,
        notes: 'Double order dari tim pengadaan.',
        totalAmount: 5_500_000,
      },
      {
        id: 'VOID-26-08',
        invoiceNo: 'INV-202608-019',
        customerName: 'Andi Wijaya',
        saleDate: '2026-08-09',
        paymentMethod: 'Card' as const,
        notes: 'Pembeli mengganti metode pembayaran ke Transfer.',
        totalAmount: 3_850_000,
      },
      {
        id: 'VOID-26-07',
        invoiceNo: 'INV-202607-011',
        customerName: 'Kantor Notaris Pratama',
        saleDate: '2026-07-22',
        paymentMethod: 'Transfer' as const,
        notes: 'Jadwal kirim tidak sesuai dengan jam operasional kantor.',
        totalAmount: 1_900_000,
      },
      {
        id: 'VOID-26-04',
        invoiceNo: 'INV-202604-008',
        customerName: 'Studio Ruang Kita',
        saleDate: '2026-04-12',
        paymentMethod: 'Cash' as const,
        notes: 'Pembatalan atas permintaan pelanggan.',
        totalAmount: 2_750_000,
      },
      {
        id: 'VOID-25-11',
        invoiceNo: 'INV-202511-014',
        customerName: 'PT Karya Sejahtera',
        saleDate: '2025-11-19',
        paymentMethod: 'Transfer' as const,
        notes: 'Perubahan anggaran divisi IT.',
        totalAmount: 14_500_000,
      },
    ].filter(
      (v) =>
        (!startDate || v.saleDate >= startDate) &&
        (!endDate || v.saleDate <= endDate),
    );

    const voidItems = [
      ...liveVoidItems.map((s) => ({
        id: s.id,
        invoiceNo: s.invoiceNo,
        customerName: s.customerName,
        saleDate: s.saleDate,
        paymentMethod: s.paymentMethod,
        notes: s.notes,
        totalAmount: s.totalAmount,
      })),
      ...historicalVoidSamples,
    ].sort((a, b) => b.saleDate.localeCompare(a.saleDate));

    const voidCount = voidItems.length;
    const voidValue = voidItems.reduce((s, item) => s + item.totalAmount, 0);
    const voidRatePct =
      totalTransactions > 0
        ? Number(((voidCount / totalTransactions) * 100).toFixed(1))
        : 0;

    return {
      totalRevenue,
      totalTarget,
      totalTransactions,
      variance,
      attainmentPct,
      momentumPct,
      missedRow,
      voidItems,
      voidCount,
      totalSalesCount: totalTransactions,
      voidRatePct,
      voidValue,
    };
  }, [filteredRows, salesItems, startDate, endDate]);

  const productDrivers = useMemo(() => {
    const totalRevRp = Math.round(analystSummary.totalRevenue * 1_000_000);
    const defaultShares = [62, 24, 14];
    const sourceProducts =
      catalogProducts.length > 0
        ? catalogProducts
        : [
            {
              id: 'PRD-001',
              name: 'ProBook Ultra 14"',
              category: 'Electronics',
              price: 14_500_000,
              stock: 18,
            },
            {
              id: 'PRD-002',
              name: 'Mechanical Keyboard TKL',
              category: 'Accessories',
              price: 950_000,
              stock: 42,
            },
            {
              id: 'PRD-003',
              name: 'Ergonomic Mesh Chair',
              category: 'Furniture',
              price: 2_750_000,
              stock: 12,
            },
          ];

    const weights = sourceProducts.map((p, idx) => {
      if (idx < defaultShares.length) return defaultShares[idx];
      return p.price > 0 ? 5 : 2;
    });
    const totalWeight = weights.reduce((s, w) => s + w, 0);

    return sourceProducts
      .map((item, idx) => {
        const sharePct =
          totalWeight > 0 ? Math.round((weights[idx] / totalWeight) * 100) : 0;
        const revenue = Math.round((totalRevRp * weights[idx]) / totalWeight);
        const qty = item.price > 0 ? Math.max(1, Math.round(revenue / item.price)) : 0;
        return {
          id: item.id,
          name: item.name,
          category: item.category,
          price: item.price,
          stock: item.stock,
          sharePct,
          revenue,
          qty,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [analystSummary.totalRevenue, catalogProducts]);

  const topCustomers = useMemo(() => {
    const totalRevRp = Math.round(analystSummary.totalRevenue * 1_000_000);
    const totalTx = Math.max(1, analystSummary.totalTransactions);
    const accounts = [
      { name: 'PT Maju Bersama', revShare: 0.23, txShare: 0.16 },
      { name: 'PT Graha Teknologi', revShare: 0.19, txShare: 0.14 },
      { name: 'PT Nusantara Digital', revShare: 0.15, txShare: 0.12 },
      { name: 'CV Sinar Abadi', revShare: 0.12, txShare: 0.11 },
      { name: 'Klinik Sehat Sentosa', revShare: 0.09, txShare: 0.09 },
      { name: 'Studio Desain Kreasi', revShare: 0.07, txShare: 0.08 },
    ];
    return accounts.map((acc) => ({
      name: acc.name,
      orders: Math.max(1, Math.round(totalTx * acc.txShare)),
      totalSpent: Math.round(totalRevRp * acc.revShare),
    }));
  }, [analystSummary.totalRevenue, analystSummary.totalTransactions]);

  const paymentChartData = useMemo(() => {
    const rev = analystSummary.totalRevenue;
    const splits = [
      { label: 'Transfer', share: 0.48 },
      { label: 'QRIS', share: 0.26 },
      { label: 'Cash', share: 0.11 },
      { label: 'Card', share: 0.15 },
    ];
    return {
      labels: splits.map((s) => s.label),
      datasets: [
        {
          data: splits.map((s) =>
            scaleIdrForChart(rev * 1_000_000 * s.share, currencyUnit),
          ),
          backgroundColor: themeConfig.chartColors.slice(0, 4),
          borderWidth: 0,
        },
      ],
    };
  }, [analystSummary.totalRevenue, currencyUnit]);

  const barData = useMemo(
    () => ({
      labels: filteredRows.map((r) => r.period),
      datasets: [
        {
          label: t('reports.revenue'),
          data: filteredRows.map((r) =>
            scaleIdrForChart(r.revenue * 1_000_000, currencyUnit),
          ),
          backgroundColor: themeConfig.chartColors[0],
          borderRadius: 6,
        },
        {
          label: t('reports.target'),
          data: filteredRows.map((r) =>
            scaleIdrForChart(r.target * 1_000_000, currencyUnit),
          ),
          backgroundColor: themeConfig.chartColors[1],
          borderRadius: 6,
        },
      ],
    }),
    [currencyUnit, filteredRows, t],
  );

  const buildReportPayload = () => {
    const avgAov = Math.round(
      (analystSummary.totalRevenue * 1_000_000) /
        Math.max(1, analystSummary.totalTransactions),
    );
    const paymentMethods = [
      { label: 'Transfer', share: 0.48 },
      { label: 'QRIS', share: 0.26 },
      { label: 'Cash', share: 0.11 },
      { label: 'Card', share: 0.15 },
    ];

    return {
      filenamePrefix: `laporan_analitik_${preset}`,
      title: `${t('reports.title')} (${unitLabel})`,
      periodSummary: [
        {
          label: t('reports.presetLabel'),
          value: `${t(`reports.presets.${preset}`)} (${formatDate(startDate)} – ${formatDate(endDate)})`,
        },
        {
          label: t('settings.currencyUnit'),
          value: unitLabel,
        },
        {
          label: t('reports.revenue'),
          value: formatCompactRp(Number(analystSummary.totalRevenue.toFixed(1))),
        },
        {
          label: t('reports.target'),
          value: formatCompactRp(Number(analystSummary.totalTarget.toFixed(1))),
        },
        {
          label: t('reports.variance'),
          value: formatCompactSignedRp(Number(analystSummary.variance.toFixed(1))),
        },
        {
          label: t('reports.attainment'),
          value: `${analystSummary.attainmentPct}%`,
        },
        {
          label: t('reports.analystMomentum'),
          value: `${analystSummary.momentumPct >= 0 ? '+' : ''}${analystSummary.momentumPct}%`,
        },
        {
          label: t('reports.transactions'),
          value: analystSummary.totalTransactions,
        },
        {
          label: t('reports.aov'),
          value: `Rp ${avgAov.toLocaleString('id-ID')}`,
        },
        {
          label: t('reports.analystAnomaly'),
          value: analystSummary.missedRow
            ? `${analystSummary.missedRow.period} (${analystSummary.missedRow.growth})`
            : t('reports.allHitTarget'),
        },
        {
          label: t('reports.analystVoid'),
          value: `${analystSummary.voidRatePct}% (${analystSummary.voidCount}/${analystSummary.totalSalesCount} faktur · ${formatIdrByUnit(analystSummary.voidValue, currencyUnit, i18n.language)})`,
        },
      ],
      barChartData: barData,
      barChartTitle: `${t('reports.chartTitle')} (${unitLabel})`,
      doughnutChartData: paymentChartData,
      doughnutChartTitle: `${t('reports.paymentChartTitle')} (${unitLabel})`,
      sheets: [
        {
          name: t('reports.sheetPeriod'),
          title: `${t('reports.tableTitle')} (${unitLabel})`,
          headers: [
            t('reports.period'),
            t('activityLogs.createdAt'),
            t('reports.transactions'),
            t('reports.revenue'),
            t('reports.target'),
            t('reports.variance'),
            t('reports.attainment'),
            t('reports.aov'),
            t('reports.growth'),
          ],
          rows: filteredRows.map((r) => {
            const diff = Number((r.revenue - r.target).toFixed(1));
            const pct =
              r.target > 0 ? Math.round((r.revenue / r.target) * 100) : 0;
            const aov =
              r.transactions > 0
                ? Math.round((r.revenue * 1_000_000) / r.transactions)
                : 0;
            return [
              r.period,
              formatDate(r.date),
              r.transactions,
              formatCompactRp(r.revenue),
              formatCompactRp(r.target),
              formatCompactSignedRp(diff),
              `${pct}%`,
              formatIdrByUnit(aov, currencyUnit, i18n.language),
              r.growth,
            ];
          }),
          totalRow: [
            `TOTAL (${filteredRows.length})`,
            '-',
            analystSummary.totalTransactions,
            formatCompactRp(Number(analystSummary.totalRevenue.toFixed(1))),
            formatCompactRp(Number(analystSummary.totalTarget.toFixed(1))),
            formatCompactSignedRp(Number(analystSummary.variance.toFixed(1))),
            `${analystSummary.attainmentPct}%`,
            formatIdrByUnit(avgAov, currencyUnit, i18n.language),
            '-',
          ],
        },
        {
          name: t('reports.sheetProducts'),
          title: `${t('reports.productContributionTitle')} (${unitLabel})`,
          headers: [
            '#',
            t('sales.product'),
            t('products.category'),
            t('products.price'),
            t('products.stock'),
            t('sales.qty'),
            t('reports.revenue'),
            t('reports.contributionPct'),
          ],
          rows: productDrivers.map((p, idx) => [
            idx + 1,
            p.name,
            p.category,
            formatIdrByUnit(p.price, currencyUnit, i18n.language),
            p.stock,
            p.qty,
            formatIdrByUnit(p.revenue, currencyUnit, i18n.language),
            `${p.sharePct}%`,
          ]),
        },
        {
          name: t('reports.sheetCustomers'),
          title: `${t('reports.topCustomersTitle')} (${unitLabel})`,
          headers: [
            '#',
            t('sales.customerName'),
            t('reports.transactions'),
            t('sales.totalAmount'),
          ],
          rows: topCustomers.map((c, idx) => [
            idx + 1,
            c.name,
            c.orders,
            formatIdrByUnit(c.totalSpent, currencyUnit, i18n.language),
          ]),
        },
        {
          name: t('reports.sheetPayments'),
          title: `${t('reports.paymentChartTitle')} (${unitLabel})`,
          headers: [
            t('sales.paymentMethod'),
            t('reports.sharePct'),
            t('reports.revenue'),
          ],
          rows: paymentMethods.map((m) => [
            m.label,
            `${Math.round(m.share * 100)}%`,
            formatIdrByUnit(
              analystSummary.totalRevenue * 1_000_000 * m.share,
              currencyUnit,
              i18n.language,
            ),
          ]),
        },
        {
          name: t('reports.sheetVoid'),
          title: `${t('reports.voidAnalysisTitle')} (${unitLabel})`,
          headers: [
            t('sales.invoiceNo'),
            t('sales.saleDate'),
            t('sales.customerName'),
            t('sales.paymentMethod'),
            t('sales.totalAmount'),
            t('sales.notes'),
          ],
          rows: analystSummary.voidItems.map((v) => [
            v.invoiceNo,
            formatDate(v.saleDate),
            v.customerName,
            v.paymentMethod,
            formatIdrByUnit(v.totalAmount, currencyUnit, i18n.language),
            v.notes || '-',
          ]),
        },
        {
          name: t('reports.sheetLiveSales'),
          title: `${t('sales.title')} (${salesItems.length} ${t('reports.transactionsUnit')})`,
          headers: [
            t('sales.invoiceNo'),
            t('sales.saleDate'),
            t('sales.customerName'),
            t('sales.paymentMethod'),
            t('sales.orderStatus'),
            t('sales.status'),
            t('sales.itemsCount'),
            t('sales.totalAmount'),
            t('sales.notes'),
          ],
          rows: salesItems.map((s) => [
            s.invoiceNo,
            formatDate(s.saleDate),
            s.customerName,
            s.paymentMethod,
            t(`sales.orderStages.${s.orderStatus}`),
            s.isActive === 'Y' ? t('status.active') : t('sales.void'),
            s.items.length,
            formatIdrByUnit(s.totalAmount, currencyUnit, i18n.language),
            s.notes || '-',
          ]),
        },
      ],
    };
  };

  const handleExportExcel = async () => {
    setExportMenuOpen(false);
    setIsExporting(true);
    try {
      await exportComprehensiveReport(buildReportPayload());
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = () => {
    setExportMenuOpen(false);
    setIsExporting(true);
    try {
      exportComprehensivePdfReport(buildReportPayload());
    } finally {
      setIsExporting(false);
    }
  };

  const tabs: { id: ReportTab; label: string; icon: typeof IoBarChartOutline }[] = [
    { id: 'charts', label: t('reports.tabCharts'), icon: IoBarChartOutline },
    {
      id: 'productsCustomers',
      label: t('reports.tabProductsCustomers'),
      icon: IoCubeOutline,
    },
    {
      id: 'paymentsVoid',
      label: t('reports.tabPaymentsVoid'),
      icon: IoCardOutline,
    },
    { id: 'table', label: t('reports.tabTable'), icon: IoGridOutline },
  ];

  return (
    <article className="w-full flex flex-col lg:h-full min-h-0 gap-3 lg:overflow-hidden">
      {/* Header with Business Presets + Historical Sub-Period Pickers */}
      <header className="shrink-0 lg:h-[68px] min-h-[68px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <IoBarChartOutline className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('reports.title')}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#edf1ef] dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {unitLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t('reports.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Select
            options={presetOptions}
            value={preset}
            searchable={false}
            onChange={(val) => setPreset(String(val) as ReportPreset)}
            className="w-36"
          />

          {preset === 'monthly' && (
            <Select
              options={monthOptions}
              value={selectedMonth}
              searchable={false}
              onChange={(val) => setSelectedMonth(String(val))}
              className="w-28"
            />
          )}

          {preset === 'quarterly' && (
            <Select
              options={quarterOptions}
              value={selectedQuarter}
              searchable={false}
              onChange={(val) => setSelectedQuarter(String(val))}
              className="w-36"
            />
          )}

          {preset === 'semester' && (
            <Select
              options={semesterOptions}
              value={selectedSemester}
              searchable={false}
              onChange={(val) => setSelectedSemester(String(val))}
              className="w-36"
            />
          )}

          {preset !== 'custom' && (
            <Select
              options={yearOptions}
              value={selectedYear}
              searchable={false}
              onChange={(val) => setSelectedYear(String(val))}
              className="w-24"
            />
          )}

          {preset === 'custom' && (
            <>
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label={t('reports.startDate')}
                className="w-34! h-9! text-xs!"
              />
              <span className="text-xs text-slate-400 shrink-0">–</span>
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label={t('reports.endDate')}
                className="w-34! h-9! text-xs!"
              />
            </>
          )}

          <div ref={exportMenuRef} className="relative shrink-0">
            <Button
              variant="primary"
              size="sm"
              isLoading={isExporting}
              onClick={() => setExportMenuOpen((prev) => !prev)}
              leftIcon={<IoDownloadOutline className="h-3.5 w-3.5" />}
              rightIcon={
                <IoChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    exportMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              }
            >
              {isExporting ? t('common.exporting') : t('common.exportMenu')}
            </Button>

            {exportMenuOpen && (
              <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-lg border border-[#d2dbd8] dark:border-slate-700 bg-[#f5f7f6] dark:bg-slate-800 shadow-lg py-1 overflow-hidden">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <IoDocumentTextOutline className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{t('common.exportPdf')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportExcel()}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-700 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <IoDownloadOutline className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>{t('common.export')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Executive Analyst Summary Strip */}
      <section className="shrink-0 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-sky-500 bg-[#f5f7f6] dark:bg-slate-900 px-4 py-2.5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 lg:divide-x divide-[#dde4e1] dark:divide-slate-800">
        <div className="lg:pr-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('reports.analystRealization')}
          </p>
          <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
            {formatCompactRp(Number(analystSummary.totalRevenue.toFixed(1)))}{' '}
            <span
              className={`text-xs font-bold ${
                analystSummary.variance >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              ({formatCompactSignedRp(Number(analystSummary.variance.toFixed(1)))})
            </span>
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('reports.target')}{' '}
            {formatCompactRp(Number(analystSummary.totalTarget.toFixed(1)))} ·{' '}
            {analystSummary.attainmentPct}% · {analystSummary.totalTransactions}{' '}
            {t('reports.transactionsUnit')}
          </p>
        </div>

        <div className="pt-2 sm:pt-0 lg:px-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <IoTrendingUpOutline className="h-3.5 w-3.5 text-teal-600" />
            {t('reports.analystMomentum')}
          </p>
          <p className="mt-0.5 text-base font-bold text-teal-700 dark:text-teal-400">
            {analystSummary.momentumPct >= 0 ? '+' : ''}
            {analystSummary.momentumPct}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {filteredRows.length} {t('reports.periodsLabel')} ({formatDate(startDate)} –{' '}
            {formatDate(endDate)})
          </p>
        </div>

        <div className="pt-2 lg:pt-0 lg:px-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <IoAlertCircleOutline className="h-3.5 w-3.5 text-amber-600" />
            {t('reports.analystAnomaly')}
          </p>
          {analystSummary.missedRow ? (
            <>
              <p className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-400">
                {analystSummary.missedRow.period} ({analystSummary.missedRow.growth})
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {formatCompactRp(analystSummary.missedRow.revenue)} /{' '}
                {t('reports.target')}{' '}
                {formatCompactRp(analystSummary.missedRow.target)}
              </p>
            </>
          ) : (
            <>
              <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {t('reports.allHitTarget')}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('reports.stablePerformance')}
              </p>
            </>
          )}
        </div>

        <div className="pt-2 lg:pt-0 lg:pl-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('reports.analystVoid')}
          </p>
          <p className="mt-0.5 text-base font-bold text-rose-600 dark:text-rose-400">
            {analystSummary.voidRatePct}%{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ({analystSummary.voidCount}/{analystSummary.totalSalesCount}{' '}
              {t('reports.invoicesLabel')})
            </span>
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('reports.voidValueLabel')}:{' '}
            {formatIdrByUnit(analystSummary.voidValue, currencyUnit, i18n.language)}
          </p>
        </div>
      </section>

      {/* 4 Analytics Tabs (Full-height container) */}
      <div className="flex-1 min-h-0 flex flex-col gap-3">
        <div className="shrink-0 flex flex-wrap items-center gap-1.5 border-b border-[#d2dbd8] dark:border-slate-800 pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-[#edf1ef] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Performance & Target Variance */}
        {activeTab === 'charts' && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:overflow-hidden">
            <div className="lg:col-span-8 flex flex-col min-h-0 lg:h-full">
              <BarChartCard
                title={`${t('reports.chartTitle')} (${unitLabel})`}
                data={barData}
                heightClass="flex-1 min-h-[260px]"
                className="h-full"
              />
            </div>

            <section className="lg:col-span-4 flex flex-col min-h-0 lg:h-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="shrink-0 px-4 py-3 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
                <IoTrendingUpOutline className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('reports.yoyComparisonTitle')}
                </h3>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#dde4e1] dark:divide-slate-800">
                {filteredRows.map((row) => {
                  const diff = Number((row.revenue - row.target).toFixed(1));
                  const pct =
                    row.target > 0
                      ? Math.round((row.revenue / row.target) * 100)
                      : 0;
                  return (
                    <div
                      key={row.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {row.period}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatCompactRp(row.revenue)} / Target{' '}
                          {formatCompactRp(row.target)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-bold ${
                            diff >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatCompactSignedRp(diff)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {pct}% · {row.growth}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Tab 2: Product Contribution & Top Customers */}
        {activeTab === 'productsCustomers' && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:overflow-hidden">
            <section className="lg:col-span-7 flex flex-col min-h-0 lg:h-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="shrink-0 px-4 py-3 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <IoCubeOutline className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t('reports.productContributionTitle')}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {productDrivers.length} {t('nav.products')}
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
                {/* 100% Stacked Share Bar (Clearly shows revenue split, not target progress) */}
                {productDrivers.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#e2e8e6] dark:bg-slate-800">
                      {productDrivers.map((prod, idx) => (
                        <div
                          key={prod.id}
                          style={{
                            width: `${prod.sharePct}%`,
                            backgroundColor:
                              themeConfig.chartColors[
                                idx % themeConfig.chartColors.length
                              ],
                          }}
                          title={`${prod.name}: ${prod.sharePct}%`}
                          className="h-full transition-all"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {productDrivers.map((prod, idx) => {
                    const color =
                      themeConfig.chartColors[
                        idx % themeConfig.chartColors.length
                      ];
                    return (
                      <div
                        key={prod.id}
                        className="rounded-lg border border-[#dde4e1] dark:border-slate-800 bg-white/60 dark:bg-slate-800/30 p-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                              #{idx + 1} · {prod.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {prod.category} ·{' '}
                              {formatIdrByUnit(
                                prod.price,
                                currencyUnit,
                                i18n.language,
                              )}{' '}
                              · {t('products.stock')}: {prod.stock}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-bold text-teal-700 dark:text-teal-400">
                            {formatIdrByUnit(
                              prod.revenue,
                              currencyUnit,
                              i18n.language,
                            )}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {prod.sharePct}% {t('reports.contributionLabel')} ·{' '}
                            {t('reports.unitsSold', { qty: prod.qty })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="lg:col-span-5 flex flex-col min-h-0 lg:h-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="shrink-0 px-4 py-3 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center gap-2">
                <IoPeopleOutline className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('reports.topCustomersTitle')}
                </h3>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#dde4e1] dark:divide-slate-800">
                {topCustomers.map((cust, idx) => (
                  <div
                    key={cust.name}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-6 w-6 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {cust.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {cust.orders} {t('reports.activeTransactions')}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-teal-700 dark:text-teal-400 shrink-0">
                      {formatIdrByUnit(
                        cust.totalSpent,
                        currencyUnit,
                        i18n.language,
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: Payment Methods & Void Analysis */}
        {activeTab === 'paymentsVoid' && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:overflow-hidden">
            <div className="lg:col-span-5 flex flex-col min-h-0 lg:h-full">
              <DoughnutChartCard
                title={`${t('reports.paymentChartTitle')} (${unitLabel})`}
                data={paymentChartData}
                heightClass="flex-1 min-h-[260px]"
                className="h-full"
              />
            </div>

            <section className="lg:col-span-7 flex flex-col min-h-0 lg:h-full rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-amber-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
              <div className="shrink-0 px-4 py-3 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <IoAlertCircleOutline className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t('reports.voidAnalysisTitle')}
                  </h3>
                </div>
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  {analystSummary.voidRatePct}% (
                  {formatIdrByUnit(
                    analystSummary.voidValue,
                    currencyUnit,
                    i18n.language,
                  )}
                  )
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#dde4e1] dark:divide-slate-800">
                {analystSummary.voidItems.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-400">
                    {t('reports.noVoidTransactions')}
                  </p>
                ) : (
                  analystSummary.voidItems.map((sale) => (
                    <div
                      key={sale.id}
                      className="px-4 py-3 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {sale.invoiceNo} · {sale.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatDate(sale.saleDate)} · {sale.paymentMethod}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          {sale.notes || '-'}
                        </p>
                      </div>
                      <span className="font-bold text-rose-600 dark:text-rose-400 shrink-0">
                        {formatIdrByUnit(
                          sale.totalAmount,
                          currencyUnit,
                          i18n.language,
                        )}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {/* Tab 4: Period Detail Table (Matching Dashboard Clean Table Card) */}
        {activeTab === 'table' && (
          <section className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-teal-600 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 border-b border-[#d2dbd8] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <IoListOutline className="h-3.5 w-3.5" />
                </span>
                <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t('reports.tableTitle')}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {unitLabel}
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full text-xs text-left">
                <thead className="sticky top-0 z-10 bg-[#edf1ef] dark:bg-slate-800 text-[11px] uppercase text-slate-500 dark:text-slate-400 border-b border-[#d2dbd8] dark:border-slate-800">
                  <tr>
                    <th className="px-3.5 py-2">{t('reports.period')}</th>
                    <th className="px-3.5 py-2">{t('activityLogs.createdAt')}</th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.transactions')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.revenue')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.target')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.variance')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.attainment')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.aov')}
                    </th>
                    <th className="px-3.5 py-2 text-right">
                      {t('reports.growth')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d2dbd8] dark:divide-slate-800">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-8 text-center text-slate-400 dark:text-slate-500"
                      >
                        {t('table.noRows')}
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => {
                      const diff = Number((row.revenue - row.target).toFixed(1));
                      const pct =
                        row.target > 0
                          ? Math.round((row.revenue / row.target) * 100)
                          : 0;
                      const aov =
                        row.transactions > 0
                          ? Math.round(
                              (row.revenue * 1_000_000) / row.transactions,
                            )
                          : 0;
                      const isNegGrowth = row.growth.startsWith('-');
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-teal-50/50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-3.5 py-2 font-semibold text-slate-900 dark:text-slate-100">
                            {row.period}
                          </td>
                          <td className="px-3.5 py-2 text-slate-600 dark:text-slate-300">
                            {formatDate(row.date)}
                          </td>
                          <td className="px-3.5 py-2 text-right font-mono text-slate-700 dark:text-slate-300">
                            {row.transactions}
                          </td>
                          <td className="px-3.5 py-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                            {formatCompactRp(row.revenue)}
                          </td>
                          <td className="px-3.5 py-2 text-right text-slate-600 dark:text-slate-300">
                            {formatCompactRp(row.target)}
                          </td>
                          <td
                            className={`px-3.5 py-2 text-right font-semibold ${
                              diff >= 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {formatCompactSignedRp(diff)}
                          </td>
                          <td className="px-3.5 py-2 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                            {pct}%
                          </td>
                          <td className="px-3.5 py-2 text-right text-slate-700 dark:text-slate-300">
                            {formatIdrByUnit(aov, currencyUnit, i18n.language)}
                          </td>
                          <td
                            className={`px-3.5 py-2 text-right font-semibold ${
                              isNegGrowth
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {row.growth}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {filteredRows.length > 0 && (
              <div className="shrink-0 px-4 py-2.5 bg-[#edf1ef] dark:bg-slate-800/60 border-t border-[#d2dbd8] dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <span className="uppercase text-[11px] text-slate-600 dark:text-slate-300">
                  Total ({filteredRows.length} {t('reports.period')})
                </span>
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <span>
                    {t('reports.transactions')}:{' '}
                    <strong className="font-mono">
                      {analystSummary.totalTransactions}
                    </strong>
                  </span>
                  <span>
                    {t('reports.revenue')}:{' '}
                    <strong className="text-teal-700 dark:text-teal-400">
                      {formatCompactRp(
                        Number(analystSummary.totalRevenue.toFixed(1)),
                      )}
                    </strong>
                  </span>
                  <span>
                    {t('reports.target')}:{' '}
                    <strong>
                      {formatCompactRp(
                        Number(analystSummary.totalTarget.toFixed(1)),
                      )}
                    </strong>
                  </span>
                  <span>
                    {t('reports.variance')}:{' '}
                    <strong
                      className={
                        analystSummary.variance >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {formatCompactSignedRp(
                        Number(analystSummary.variance.toFixed(1)),
                      )}
                    </strong>
                  </span>
                  <span>
                    {t('reports.attainment')}:{' '}
                    <strong className="font-mono">
                      {analystSummary.attainmentPct}%
                    </strong>
                  </span>
                  <span>
                    {t('reports.aov')}:{' '}
                    <strong>
                      {formatIdrByUnit(
                        Math.round(
                          (analystSummary.totalRevenue * 1_000_000) /
                            Math.max(1, analystSummary.totalTransactions),
                        ),
                        currencyUnit,
                        i18n.language,
                      )}
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
