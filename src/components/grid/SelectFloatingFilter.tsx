import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CustomFloatingFilterProps } from 'ag-grid-react';

export interface SelectFilterOption {
  label: string;
  value: string;
}

interface SelectFloatingFilterParams extends CustomFloatingFilterProps {
  options?: SelectFilterOption[];
}

export function SelectFloatingFilter({
  model,
  onModelChange,
  options = [],
}: SelectFloatingFilterParams) {
  const { t } = useTranslation();
  const currentValue =
    (model as { filter?: string } | null | undefined)?.filter ?? '';

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      onModelChange(null);
    } else {
      onModelChange({
        filterType: 'text',
        type: 'equals',
        filter: val,
      });
    }
  };

  return (
    <div className="w-full h-full flex items-center">
      <select
        value={currentValue}
        onChange={handleChange}
        style={{ height: 'var(--ag-input-height, 24px)' }}
        className="w-full px-1.5 text-xs rounded-[var(--ag-input-border-radius,3px)] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-primary cursor-pointer"
      >
        <option value="">{t('common.all')}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
