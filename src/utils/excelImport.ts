import ExcelJS from 'exceljs';
import { themeConfig } from '@/config/themeConfig';

export interface ImportTemplateColumn {
  header: string;
  key: string;
  sample?: string | number;
  width?: number;
  options?: readonly string[];
}

function getExcelColumnLetter(colNumber: number): string {
  let num = colNumber;
  let letter = '';
  while (num > 0) {
    const rem = (num - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    num = Math.floor((num - 1) / 26);
  }
  return letter;
}

export async function downloadImportTemplate(params: {
  filename: string;
  sheetName: string;
  columns: ImportTemplateColumn[];
  validationRows?: number;
}): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(params.sheetName);
  const maxValidationRows = params.validationRows ?? 500;

  const headerColor = themeConfig.colors.primary.replace('#', '');
  const headerRow = worksheet.addRow(params.columns.map((c) => c.header));
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${headerColor}` },
    };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  if (params.columns.some((c) => c.sample !== undefined)) {
    worksheet.addRow(params.columns.map((c) => c.sample ?? ''));
  }

  params.columns.forEach((col, idx) => {
    worksheet.getColumn(idx + 1).width = col.width ?? Math.max(col.header.length + 6, 16);
  });

  const optionColumns = params.columns
    .map((col, idx) => ({ col, colNumber: idx + 1 }))
    .filter((entry) => entry.col.options && entry.col.options.length > 0);

  if (optionColumns.length > 0) {
    const refSheetName = 'Referensi';
    const refSheet = workbook.addWorksheet(refSheetName);

    optionColumns.forEach((entry, refIdx) => {
      const refColNumber = refIdx + 1;
      const refColLetter = getExcelColumnLetter(refColNumber);
      const opts = entry.col.options ?? [];

      const refHeader = refSheet.getCell(1, refColNumber);
      refHeader.value = entry.col.header;
      refHeader.font = { bold: true };
      refSheet.getColumn(refColNumber).width = Math.max(entry.col.header.length + 6, 18);

      opts.forEach((opt, optIdx) => {
        refSheet.getCell(optIdx + 2, refColNumber).value = opt;
      });

      const lastRow = opts.length + 1;
      const formula = `'${refSheetName}'!$${refColLetter}$2:$${refColLetter}$${lastRow}`;

      for (let r = 2; r <= maxValidationRows; r++) {
        worksheet.getCell(r, entry.colNumber).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [formula],
          showErrorMessage: true,
          errorStyle: 'stop',
          errorTitle: entry.col.header,
          error: `Pilih nilai yang tersedia pada sheet ${refSheetName}.`,
        };
      }
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${params.filename}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function normalizeCellValue(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') {
    if ('text' in val && typeof val.text === 'string') return val.text;
    if ('result' in val && val.result !== undefined) return String(val.result);
    if (val instanceof Date) return val.toISOString();
    return '';
  }
  return String(val).trim();
}

export async function parseExcelFile(
  file: File,
  expectedKeys: { header: string; key: string }[],
): Promise<Record<string, string>[]> {
  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet || worksheet.rowCount < 2) {
    return [];
  }

  const headerRow = worksheet.getRow(1);
  const colToKey = new Map<number, string>();

  headerRow.eachCell((cell, colNumber) => {
    const rawHeader = normalizeCellValue(cell.value).toLowerCase();
    const matched = expectedKeys.find(
      (item) =>
        item.header.toLowerCase() === rawHeader ||
        item.key.toLowerCase() === rawHeader,
    );
    if (matched) {
      colToKey.set(colNumber, matched.key);
    } else if (expectedKeys[colNumber - 1]) {
      colToKey.set(colNumber, expectedKeys[colNumber - 1].key);
    }
  });

  const rows: Record<string, string>[] = [];
  for (let r = 2; r <= worksheet.rowCount; r++) {
    const row = worksheet.getRow(r);
    const record: Record<string, string> = {};
    let hasAnyValue = false;

    colToKey.forEach((key, colNumber) => {
      const cellVal = normalizeCellValue(row.getCell(colNumber).value);
      if (cellVal) hasAnyValue = true;
      record[key] = cellVal;
    });

    if (hasAnyValue) {
      rows.push(record);
    }
  }

  return rows;
}
