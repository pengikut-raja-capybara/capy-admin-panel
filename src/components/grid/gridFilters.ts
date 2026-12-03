import type { ColDef } from 'ag-grid-community';
import {
  SelectFloatingFilter,
  type SelectFilterOption,
} from '@/components/grid/SelectFloatingFilter';

export function createDateFilterProps<T>(): Partial<ColDef<T>> {
  return {
    cellDataType: 'date',
    filter: 'agDateColumnFilter',
    filterValueGetter: (params) => {
      const field = params.colDef.field;
      if (!field) return null;
      const raw = (params.data as Record<string, unknown> | undefined)?.[field];
      if (!raw) return null;
      const d = new Date(String(raw));
      if (Number.isNaN(d.getTime())) return null;
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    },
    filterParams: {
      comparator: (filterLocalDateAtMidnight: Date, cellValue: Date | null) => {
        if (!cellValue) return -1;
        const cellTime = new Date(
          cellValue.getFullYear(),
          cellValue.getMonth(),
          cellValue.getDate(),
        ).getTime();
        const filterTime = filterLocalDateAtMidnight.getTime();
        if (cellTime === filterTime) return 0;
        return cellTime < filterTime ? -1 : 1;
      },
    },
  };
}

export function createSelectFilterProps<T>(
  options: SelectFilterOption[],
): Partial<ColDef<T>> {
  return {
    filter: 'agTextColumnFilter',
    floatingFilter: true,
    floatingFilterComponent: SelectFloatingFilter,
    floatingFilterComponentParams: {
      options,
    },
  };
}
