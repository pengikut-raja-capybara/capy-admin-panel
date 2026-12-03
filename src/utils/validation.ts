import i18n from '@/config/i18n';

export const INPUT_LIMITS = {
  NAME: 80,
  EMAIL: 100,
  PASSWORD_MIN: 6,
  PASSWORD_MAX: 64,
  SKU: 30,
  PRODUCT_NAME: 100,
  BRAND: 60,
  SUPPLIER: 100,
  DESCRIPTION: 500,
  PRICE_MAX: 999_999_999,
  STOCK_MAX: 999_999,
  WEIGHT_MAX: 1_000_000,
} as const;

export const INPUT_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  NAME: /^[\p{L}\p{N}\s.'-]+$/u,
  SKU: /^[A-Z0-9_-]+$/,
  SAFE_TEXT: /^[\p{L}\p{N}\s.,'&"()/%+-]+$/u,
  NO_ANGLE_BRACKETS: /^[^<>`]+$/,
} as const;

export function sanitizeSku(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, INPUT_LIMITS.SKU);
}

export function sanitizePlainText(value: string, maxLength: number): string {
  return value.replace(/[<>`]/g, '').slice(0, maxLength);
}

export function sanitizeIntegerInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/^0+(?=\d)/, '');
}

export function validateRequired(value: string): string | undefined {
  if (!value.trim()) {
    return i18n.t('validation.required');
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return i18n.t('validation.required');
  if (trimmed.length > INPUT_LIMITS.EMAIL) {
    return i18n.t('validation.maxLength', { max: INPUT_LIMITS.EMAIL });
  }
  if (!INPUT_PATTERNS.EMAIL.test(trimmed)) {
    return i18n.t('validation.email');
  }
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return i18n.t('validation.required');
  if (value.length < INPUT_LIMITS.PASSWORD_MIN) {
    return i18n.t('validation.minLength', { min: INPUT_LIMITS.PASSWORD_MIN });
  }
  if (value.length > INPUT_LIMITS.PASSWORD_MAX) {
    return i18n.t('validation.maxLength', { max: INPUT_LIMITS.PASSWORD_MAX });
  }
  return undefined;
}

export function validatePersonName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return i18n.t('validation.required');
  if (trimmed.length > INPUT_LIMITS.NAME) {
    return i18n.t('validation.maxLength', { max: INPUT_LIMITS.NAME });
  }
  if (!INPUT_PATTERNS.NAME.test(trimmed)) {
    return i18n.t('validation.invalidName');
  }
  return undefined;
}

export function validateSku(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return i18n.t('validation.required');
  if (trimmed.length > INPUT_LIMITS.SKU) {
    return i18n.t('validation.maxLength', { max: INPUT_LIMITS.SKU });
  }
  if (!INPUT_PATTERNS.SKU.test(trimmed)) {
    return i18n.t('validation.invalidSku');
  }
  return undefined;
}

export function validateSafeText(
  value: string,
  maxLength: number,
  required = true,
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return required ? i18n.t('validation.required') : undefined;
  }
  if (trimmed.length > maxLength) {
    return i18n.t('validation.maxLength', { max: maxLength });
  }
  if (!INPUT_PATTERNS.SAFE_TEXT.test(trimmed)) {
    return i18n.t('validation.invalidChars');
  }
  return undefined;
}

export function validateDescription(value: string): string | undefined {
  if (!value) return undefined;
  if (value.length > INPUT_LIMITS.DESCRIPTION) {
    return i18n.t('validation.maxLength', { max: INPUT_LIMITS.DESCRIPTION });
  }
  if (!INPUT_PATTERNS.NO_ANGLE_BRACKETS.test(value)) {
    return i18n.t('validation.invalidChars');
  }
  return undefined;
}

export function validateNumberRange(
  value: number,
  min: number,
  max: number,
  integerOnly = false,
): string | undefined {
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return i18n.t('validation.required');
  }
  if (integerOnly && !Number.isInteger(value)) {
    return i18n.t('validation.integerOnly');
  }
  if (value < min) {
    return i18n.t('validation.minNumber', { min });
  }
  if (value > max) {
    return i18n.t('validation.maxNumber', { max: max.toLocaleString('id-ID') });
  }
  return undefined;
}

export function validateAllowedOption(
  value: string,
  allowed: readonly string[],
): string | undefined {
  if (!value.trim()) return i18n.t('validation.required');
  if (!allowed.includes(value)) {
    return i18n.t('validation.invalidOption');
  }
  return undefined;
}
