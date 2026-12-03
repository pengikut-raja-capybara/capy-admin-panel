import ExcelJS from 'exceljs';
import i18n from '@/config/i18n';
import { themeConfig } from '@/config/themeConfig';
import { toastError, toastSuccess } from '@/utils/alert';
import { formatDateTime, formatFileTimestamp } from '@/utils/date';

export interface ExcelColumn<T> {
  header: string;
  key: keyof T & string;
  width?: number;
  formatter?: (value: unknown, row: T) => string | number;
}

export interface ExportToExcelParams<T extends Record<string, unknown>> {
  filenamePrefix: string;
  sheetName: string;
  title?: string;
  columns: ExcelColumn<T>[];
  data: T[];
}

export async function exportToExcel<T extends Record<string, unknown>>({
  filenamePrefix,
  sheetName,
  title,
  columns,
  data,
}: ExportToExcelParams<T>): Promise<void> {
  try {
    const filteredColumns = columns.filter((col) => col.key !== 'actions');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    const headerColor = themeConfig.colors.primary.replace('#', '');

    if (title) {
      const titleRow = worksheet.addRow([title]);
      titleRow.font = { bold: true, size: 14 };
      const dateRow = worksheet.addRow([`Exported: ${formatDateTime(new Date())}`]);
      dateRow.font = { italic: true, size: 10, color: { argb: 'FF64748B' } };
      worksheet.addRow([]);
    }

    const headerRow = worksheet.addRow(filteredColumns.map((col) => col.header));
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: `FF${headerColor}` },
      };
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    for (const row of data) {
      const values = filteredColumns.map((col) => {
        const raw = row[col.key];
        if (col.formatter) {
          return col.formatter(raw, row);
        }
        return raw === undefined || raw === null ? '' : String(raw);
      });
      const addedRow = worksheet.addRow(values);
      addedRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        };
      });
    }

    filteredColumns.forEach((col, index) => {
      const colIndex = index + 1;
      const columnObj = worksheet.getColumn(colIndex);
      let maxLength = col.header.length;
      data.forEach((row) => {
        const val = col.formatter ? col.formatter(row[col.key], row) : row[col.key];
        const len = String(val ?? '').length;
        if (len > maxLength) maxLength = len;
      });
      columnObj.width = col.width ?? Math.min(Math.max(maxLength + 4, 12), 45);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenamePrefix}_${formatFileTimestamp()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    await toastSuccess(i18n.t('table.exportSuccess'));
  } catch {
    await toastError(i18n.t('table.exportError'));
  }
}
