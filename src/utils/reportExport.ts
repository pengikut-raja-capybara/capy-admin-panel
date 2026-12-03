import { Chart, type ChartData } from 'chart.js';
import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import '@/config/chartSetup';
import i18n from '@/config/i18n';
import { themeConfig } from '@/config/themeConfig';
import { toastError, toastSuccess } from '@/utils/alert';
import { formatDateTime, formatFileTimestamp } from '@/utils/date';

export interface ReportSheetTable {
  name: string;
  title?: string;
  headers: string[];
  rows: (string | number)[][];
  totalRow?: (string | number)[];
  colWidths?: number[];
}

export interface ExportComprehensiveReportParams {
  filenamePrefix: string;
  title: string;
  periodSummary: { label: string; value: string | number }[];
  barChartData: ChartData<'bar'>;
  barChartTitle: string;
  doughnutChartData: ChartData<'doughnut'>;
  doughnutChartTitle: string;
  sheets: ReportSheetTable[];
}

function renderChartToPngBase64(
  type: 'bar' | 'doughnut',
  data: ChartData<'bar'> | ChartData<'doughnut'>,
  title: string,
  width: number,
  height: number,
): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const whiteBackgroundPlugin = {
      id: 'excelWhiteBg',
      beforeDraw: (chart: Chart) => {
        const c = chart.ctx;
        c.save();
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, chart.width, chart.height);
        c.restore();
      },
    };

    const chart = new Chart(ctx, {
      type,
      data: data as ChartData,
      plugins: [whiteBackgroundPlugin],
      options: {
        responsive: false,
        animation: false,
        plugins: {
          title: {
            display: true,
            text: title,
            color: '#0f172a',
            font: { size: 14, weight: 'bold' },
          },
          legend: {
            display: true,
            position: 'bottom',
            labels: { color: '#334155', boxWidth: 12 },
          },
        },
        ...(type === 'bar'
          ? {
              scales: {
                x: { ticks: { color: '#475569' }, grid: { display: false } },
                y: {
                  ticks: { color: '#475569' },
                  grid: { color: '#e2e8f0' },
                },
              },
            }
          : {}),
      },
    });

    const dataUrl = canvas.toDataURL('image/png', 1.0);
    chart.destroy();
    return dataUrl;
  } catch {
    return null;
  }
}

function styleHeaderRow(row: ExcelJS.Row, headerColorHex: string): void {
  row.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${headerColorHex}` },
    };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
}

function styleDataRow(row: ExcelJS.Row, isTotal = false): void {
  row.eachCell((cell) => {
    if (isTotal) {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFEDF1EF' },
      };
      cell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
    } else {
      cell.font = { size: 10, color: { argb: 'FF1E293B' } };
    }
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    };
  });
}

export async function exportComprehensiveReport({
  filenamePrefix,
  title,
  periodSummary,
  barChartData,
  barChartTitle,
  doughnutChartData,
  doughnutChartTitle,
  sheets,
}: ExportComprehensiveReportParams): Promise<void> {
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = themeConfig.appName;
    workbook.created = new Date();

    const headerColor = themeConfig.colors.primary.replace('#', '');

    // Sheet 1: Executive Summary & Embedded Charts
    const summarySheet = workbook.addWorksheet(
      i18n.t('reports.exportSummarySheet').slice(0, 31),
    );
    const titleRow = summarySheet.addRow([title]);
    titleRow.font = { bold: true, size: 15, color: { argb: 'FF0F766E' } };
    const dateRow = summarySheet.addRow([
      `${i18n.t('reports.exportedAt')}: ${formatDateTime(new Date())}`,
    ]);
    dateRow.font = { italic: true, size: 10, color: { argb: 'FF64748B' } };
    summarySheet.addRow([]);

    const sumHeader = summarySheet.addRow([
      i18n.t('reports.exportMetric'),
      i18n.t('reports.exportValue'),
    ]);
    styleHeaderRow(sumHeader, headerColor);

    for (const item of periodSummary) {
      const r = summarySheet.addRow([item.label, String(item.value)]);
      styleDataRow(r);
      r.getCell(1).font = { bold: true, size: 10, color: { argb: 'FF334155' } };
    }

    summarySheet.getColumn(1).width = 32;
    summarySheet.getColumn(2).width = 48;

    const barBase64 = renderChartToPngBase64(
      'bar',
      barChartData,
      barChartTitle,
      760,
      360,
    );
    const doughnutBase64 = renderChartToPngBase64(
      'doughnut',
      doughnutChartData,
      doughnutChartTitle,
      460,
      360,
    );

    const chartStartRow = periodSummary.length + 6;
    if (barBase64) {
      const barImgId = workbook.addImage({
        base64: barBase64,
        extension: 'png',
      });
      summarySheet.addImage(barImgId, {
        tl: { col: 0, row: chartStartRow },
        ext: { width: 640, height: 300 },
      });
    }
    if (doughnutBase64) {
      const doughnutImgId = workbook.addImage({
        base64: doughnutBase64,
        extension: 'png',
      });
      summarySheet.addImage(doughnutImgId, {
        tl: { col: 3, row: chartStartRow },
        ext: { width: 380, height: 300 },
      });
    }

    // Additional Detail Sheets
    for (const sheetDef of sheets) {
      const ws = workbook.addWorksheet(sheetDef.name.slice(0, 31));
      if (sheetDef.title) {
        const sTitle = ws.addRow([sheetDef.title]);
        sTitle.font = { bold: true, size: 13, color: { argb: 'FF0F766E' } };
        ws.addRow([]);
      }

      const hRow = ws.addRow(sheetDef.headers);
      styleHeaderRow(hRow, headerColor);

      for (const rowValues of sheetDef.rows) {
        const added = ws.addRow(rowValues);
        styleDataRow(added);
      }

      if (sheetDef.totalRow) {
        const tot = ws.addRow(sheetDef.totalRow);
        styleDataRow(tot, true);
      }

      sheetDef.headers.forEach((h, idx) => {
        const col = ws.getColumn(idx + 1);
        if (sheetDef.colWidths?.[idx]) {
          col.width = sheetDef.colWidths[idx];
          return;
        }
        let maxLen = h.length;
        for (const r of sheetDef.rows) {
          const len = String(r[idx] ?? '').length;
          if (len > maxLen) maxLen = len;
        }
        col.width = Math.min(Math.max(maxLen + 4, 14), 48);
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenamePrefix}_${formatFileTimestamp(new Date())}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    void toastSuccess(i18n.t('table.exportSuccess'));
  } catch {
    void toastError(i18n.t('table.exportError'));
  }
}

export function exportComprehensivePdfReport({
  filenamePrefix,
  title,
  periodSummary,
  barChartData,
  barChartTitle,
  doughnutChartData,
  doughnutChartTitle,
  sheets,
}: ExportComprehensiveReportParams): void {
  try {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 14;

    // Header Banner
    doc.setFillColor(15, 118, 110);
    doc.rect(marginX, 12, pageWidth - marginX * 2, 16, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(title, marginX + 5, 20);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `${themeConfig.appName}  |  ${i18n.t('reports.exportedAt')}: ${formatDateTime(new Date())}`,
      marginX + 5,
      25,
    );

    // Executive Summary Table
    const summaryPairs: (string | number)[][] = [];
    for (let i = 0; i < periodSummary.length; i += 2) {
      const left = periodSummary[i];
      const right = periodSummary[i + 1];
      summaryPairs.push([
        left.label,
        String(left.value),
        right ? right.label : '',
        right ? String(right.value) : '',
      ]);
    }

    const metricCol = i18n.t('reports.exportMetric');
    const valueCol = i18n.t('reports.exportValueShort');

    autoTable(doc, {
      startY: 32,
      head: [[metricCol, valueCol, metricCol, valueCol]],
      body: summaryPairs,
      theme: 'grid',
      headStyles: {
        fillColor: [15, 118, 110],
        textColor: 255,
        fontSize: 8.5,
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.2,
        textColor: [30, 41, 59],
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 42 },
        1: { cellWidth: 92 },
        2: { fontStyle: 'bold', cellWidth: 42 },
        3: { cellWidth: 93 },
      },
      margin: { left: marginX, right: marginX },
    });

    let cursorY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? 82;
    cursorY += 6;

    // Embedded Charts
    const barBase64 = renderChartToPngBase64(
      'bar',
      barChartData,
      barChartTitle,
      760,
      340,
    );
    const doughnutBase64 = renderChartToPngBase64(
      'doughnut',
      doughnutChartData,
      doughnutChartTitle,
      440,
      340,
    );

    if (cursorY + 78 > pageHeight - 12) {
      doc.addPage();
      cursorY = 14;
    }

    if (barBase64) {
      doc.addImage(barBase64, 'PNG', marginX, cursorY, 166, 74);
    }
    if (doughnutBase64) {
      doc.addImage(doughnutBase64, 'PNG', marginX + 172, cursorY, 97, 74);
    }
    if (barBase64 || doughnutBase64) {
      cursorY += 82;
    }

    // Detail Tables
    for (const sheet of sheets) {
      if (cursorY > pageHeight - 38) {
        doc.addPage();
        cursorY = 14;
      }

      doc.setTextColor(15, 118, 110);
      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'bold');
      doc.text(sheet.title ?? sheet.name, marginX, cursorY);

      autoTable(doc, {
        startY: cursorY + 2.5,
        head: [sheet.headers],
        body:
          sheet.rows.length > 0
            ? sheet.rows.map((r) => r.map((c) => String(c ?? '')))
            : [[...sheet.headers.map((_, idx) => (idx === 0 ? '-' : ''))]],
        foot: sheet.totalRow
          ? [sheet.totalRow.map((c) => String(c ?? ''))]
          : undefined,
        theme: 'grid',
        headStyles: {
          fillColor: [15, 118, 110],
          textColor: 255,
          fontSize: 8,
          fontStyle: 'bold',
        },
        footStyles: {
          fillColor: [237, 241, 239],
          textColor: [15, 23, 42],
          fontSize: 8,
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 7.5,
          cellPadding: 2,
          textColor: [30, 41, 59],
        },
        margin: { left: marginX, right: marginX },
      });

      cursorY =
        ((doc as unknown as { lastAutoTable?: { finalY: number } })
          .lastAutoTable?.finalY ?? cursorY + 24) + 8;
    }

    doc.save(`${filenamePrefix}_${formatFileTimestamp(new Date())}.pdf`);
    void toastSuccess(i18n.t('table.exportPdfSuccess'));
  } catch {
    void toastError(i18n.t('table.exportPdfError'));
  }
}
