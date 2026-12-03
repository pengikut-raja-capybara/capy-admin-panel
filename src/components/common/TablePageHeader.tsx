import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAdd,
  IoChevronDown,
  IoCloudUploadOutline,
  IoDownloadOutline,
  IoRefresh,
} from 'react-icons/io5';
import { Button } from '@/components/common/Button';
import { Select, type SelectOption } from '@/components/common/Select';
import { themeConfig, type DataLimit } from '@/config/themeConfig';

interface TablePageHeaderProps {
  title: string;
  subtitle: string;
  icon?: ReactNode;
  dataLimit: DataLimit;
  onLimitChange: (limit: DataLimit) => void;
  onImport?: () => void;
  onExport: () => void;
  onRefresh: () => void;
  onAdd?: () => void;
  isLoading?: boolean;
  isExporting?: boolean;
  addLabel?: string;
}

export function TablePageHeader({
  title,
  subtitle,
  icon,
  dataLimit,
  onLimitChange,
  onImport,
  onExport,
  onRefresh,
  onAdd,
  isLoading = false,
  isExporting = false,
  addLabel,
}: TablePageHeaderProps) {
  const { t } = useTranslation();
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [addMenuOpen]);

  const limitOptions: SelectOption[] = themeConfig.paginationLimits.map((lim) => ({
    label: lim === 'ALL' ? t('common.allData') : `${lim} ${t('common.dataUnit')}`,
    value: lim,
  }));

  return (
    <div className="shrink-0 md:h-[68px] min-h-[68px] flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3 rounded-xl border border-[#d2dbd8] dark:border-slate-800 border-l-4 border-l-teal-600 bg-gradient-to-r from-teal-50/70 via-[#f5f7f6] to-sky-50/50 dark:from-teal-950/25 dark:via-slate-900 dark:to-sky-950/15 px-4 py-2.5 shadow-xs">
      <div className="flex items-center gap-3">
        {icon && (
          <div className="h-9 w-9 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
            {icon}
          </div>
        )}
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            {title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onAdd &&
          (onImport ? (
            <div ref={addMenuRef} className="relative">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setAddMenuOpen((prev) => !prev)}
                leftIcon={<IoAdd className="h-3.5 w-3.5" />}
                rightIcon={
                  <IoChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      addMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                }
              >
                {addLabel ?? t('common.add')}
              </Button>

              {addMenuOpen && (
                <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onAdd();
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <IoAdd className="h-4 w-4 text-primary shrink-0" />
                    <span>{t('common.addManual')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMenuOpen(false);
                      onImport();
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <IoCloudUploadOutline className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{t('common.import')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={onAdd}
              leftIcon={<IoAdd className="h-3.5 w-3.5" />}
            >
              {addLabel ?? t('common.add')}
            </Button>
          ))}

        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          leftIcon={
            <IoRefresh className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          }
        >
          {t('common.refresh')}
        </Button>

        <Button
          variant="outline"
          size="sm"
          isLoading={isExporting}
          onClick={onExport}
          leftIcon={<IoDownloadOutline className="h-3.5 w-3.5" />}
        >
          {isExporting ? t('common.exporting') : t('common.export')}
        </Button>

        <div className="w-32">
          <Select
            options={limitOptions}
            value={dataLimit}
            onChange={(val) => onLimitChange(val as DataLimit)}
            searchable={false}
          />
        </div>
      </div>
    </div>
  );
}
