import Swal, { type SweetAlertOptions } from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import i18n from '@/config/i18n';
import { themeConfig } from '@/config/themeConfig';

export const ReactSwal = withReactContent(Swal);

function isDarkMode(): boolean {
  return document.documentElement.classList.contains('dark');
}

function getBaseSwalOptions(): SweetAlertOptions {
  const dark = isDarkMode();
  return {
    background: dark ? themeConfig.colors.dark.surface : themeConfig.colors.light.surface,
    color: dark ? themeConfig.colors.dark.textMain : themeConfig.colors.light.textMain,
    buttonsStyling: false,
    customClass: {
      popup:
        'rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 font-sans',
      title: 'text-lg font-bold text-slate-900 dark:text-slate-100',
      htmlContainer: 'text-sm text-slate-600 dark:text-slate-300',
      actions: 'gap-2 mt-4',
      confirmButton:
        'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 transition-colors cursor-pointer',
      cancelButton:
        'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer',
      closeButton:
        'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none',
    },
  };
}

function getToastMixin() {
  const dark = isDarkMode();
  return Swal.mixin({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    showCloseButton: true,
    timer: 3000,
    timerProgressBar: true,
    background: dark ? themeConfig.colors.dark.surface : themeConfig.colors.light.surface,
    color: dark ? themeConfig.colors.dark.textMain : themeConfig.colors.light.textMain,
    customClass: {
      popup:
        'rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg text-sm',
      closeButton:
        'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 focus:outline-none',
    },
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });
}

export function toastSuccess(message: string): Promise<unknown> {
  return getToastMixin().fire({
    icon: 'success',
    title: message,
  });
}

export function toastError(message: string): Promise<unknown> {
  return getToastMixin().fire({
    icon: 'error',
    title: message,
  });
}

export function toastInfo(message: string): Promise<unknown> {
  return getToastMixin().fire({
    icon: 'info',
    title: message,
  });
}

export function alertSuccess(title: string, text?: string): Promise<unknown> {
  return ReactSwal.fire({
    ...getBaseSwalOptions(),
    icon: 'success',
    title,
    text,
    confirmButtonText: 'OK',
  });
}

export function alertError(title: string, text?: string): Promise<unknown> {
  return ReactSwal.fire({
    ...getBaseSwalOptions(),
    icon: 'error',
    title,
    text,
    confirmButtonText: 'OK',
  });
}

export async function confirmAction(options: {
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}): Promise<boolean> {
  const base = getBaseSwalOptions();
  const baseCustomClass = (base.customClass ?? {}) as Record<string, string>;

  const result = await ReactSwal.fire({
    ...base,
    icon: 'warning',
    title: options.title,
    text: options.text,
    showCancelButton: true,
    confirmButtonText: options.confirmText ?? i18n.t('common.confirm'),
    cancelButtonText: options.cancelText ?? i18n.t('common.cancel'),
    customClass: {
      ...baseCustomClass,
      confirmButton: options.isDanger
        ? 'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white bg-danger hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40 transition-colors cursor-pointer'
        : baseCustomClass.confirmButton,
    },
  });

  return result.isConfirmed;
}

export function confirmDelete(
  title = i18n.t('table.deleteConfirmTitle'),
  text = i18n.t('table.deleteConfirmText'),
): Promise<boolean> {
  return confirmAction({
    title,
    text,
    confirmText: i18n.t('common.delete'),
    isDanger: true,
  });
}
