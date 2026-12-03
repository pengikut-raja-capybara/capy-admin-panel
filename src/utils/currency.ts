import type { CurrencyUnit } from '@/config/themeConfig';

export function formatIdrByUnit(
  amountIdr: number,
  unit: CurrencyUnit,
  lang: string,
): string {
  const isEn = lang === 'en';
  if (unit === 'full') {
    return `Rp ${Math.round(amountIdr).toLocaleString('id-ID')}`;
  }
  if (unit === 'thousand') {
    const val = Number((amountIdr / 1_000).toFixed(1));
    return `Rp ${val.toLocaleString('id-ID')} ${isEn ? 'K' : 'Rb'}`;
  }
  if (unit === 'billion') {
    const val = Number((amountIdr / 1_000_000_000).toFixed(2));
    return `Rp ${val.toLocaleString('id-ID')} ${isEn ? 'B' : 'M'}`;
  }
  const val = Number((amountIdr / 1_000_000).toFixed(1));
  return `Rp ${val.toLocaleString('id-ID')} ${isEn ? 'M' : 'Jt'}`;
}

export function formatSignedIdrByUnit(
  amountIdr: number,
  unit: CurrencyUnit,
  lang: string,
): string {
  const sign = amountIdr >= 0 ? '+' : '-';
  return `${sign}${formatIdrByUnit(Math.abs(amountIdr), unit, lang)}`;
}

export function scaleIdrForChart(
  amountIdr: number,
  unit: CurrencyUnit,
): number {
  if (unit === 'full') return Math.round(amountIdr);
  if (unit === 'thousand') return Number((amountIdr / 1_000).toFixed(1));
  if (unit === 'billion') return Number((amountIdr / 1_000_000_000).toFixed(3));
  return Number((amountIdr / 1_000_000).toFixed(2));
}

export function getUnitStatementLabel(
  unit: CurrencyUnit,
  lang: string,
): string {
  const isEn = lang === 'en';
  switch (unit) {
    case 'full':
      return isEn ? 'In Full IDR' : 'Dalam Rupiah Penuh';
    case 'thousand':
      return isEn ? 'In Thousands IDR' : 'Dalam Ribuan Rupiah';
    case 'billion':
      return isEn ? 'In Billions IDR' : 'Dalam Miliaran Rupiah';
    case 'million':
    default:
      return isEn ? 'In Millions IDR' : 'Dalam Jutaan Rupiah';
  }
}
