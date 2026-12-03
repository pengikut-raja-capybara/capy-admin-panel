import type { ChartData } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useAppSelector } from '@/app/hooks';
import { getDoughnutChartOptions } from '@/config/chartSetup';

interface DoughnutChartCardProps {
  title: string;
  data: ChartData<'doughnut'>;
  heightClass?: string;
  className?: string;
}

export function DoughnutChartCard({
  title,
  data,
  heightClass = 'h-52',
  className = '',
}: DoughnutChartCardProps) {
  const themeMode = useAppSelector((s) => s.ui.themeMode);

  return (
    <div
      className={`flex flex-col rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-t-2 border-t-sky-500 bg-[#f5f7f6] dark:bg-slate-900 shadow-xs overflow-hidden ${className}`}
    >
      <div className="shrink-0 px-4 py-3 border-b border-[#dde4e1] dark:border-slate-800 bg-[#edf1ef] dark:bg-slate-800/30">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </h3>
      </div>
      <div className={`relative p-4 ${heightClass}`}>
        <Doughnut data={data} options={getDoughnutChartOptions(themeMode)} />
      </div>
    </div>
  );
}
