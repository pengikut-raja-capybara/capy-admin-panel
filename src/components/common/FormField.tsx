import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  charCount?: number;
  maxLength?: number;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  required = false,
  helperText,
  error,
  charCount,
  maxLength,
  children,
  className = '',
}: FormFieldProps) {
  const showCounter = typeof charCount === 'number' && typeof maxLength === 'number';

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
        {showCounter && (
          <span
            className={`text-[11px] tabular-nums ${
              charCount > maxLength
                ? 'text-danger font-semibold'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {charCount}/{maxLength}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
}
