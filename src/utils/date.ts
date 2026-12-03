import dayjs, { type ConfigType } from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/id';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);
dayjs.locale('id');

export function setDayjsLocale(lang: 'id' | 'en'): void {
  dayjs.locale(lang);
}

export function formatDate(date: ConfigType, format = 'DD MMM YYYY'): string {
  if (!date) return '-';
  return dayjs(date).format(format);
}

export function formatDateTime(date: ConfigType, format = 'DD MMM YYYY, HH:mm'): string {
  if (!date) return '-';
  return dayjs(date).format(format);
}

export function formatRelativeTime(date: ConfigType): string {
  if (!date) return '-';
  return dayjs(date).fromNow();
}

export function formatForInput(date: ConfigType): string {
  if (!date) return '';
  return dayjs(date).format('YYYY-MM-DD');
}

export function formatFileTimestamp(date: ConfigType = new Date()): string {
  return dayjs(date).format('YYYYMMDD_HHmmss');
}
