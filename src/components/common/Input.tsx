import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ hasError = false, className = '', ...rest }, ref) => {
    return (
      <input
        ref={ref}
        className={`w-full h-9 px-3 text-sm rounded-md bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border transition-colors focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
          hasError
            ? 'border-danger focus:border-danger focus:ring-danger/20'
            : 'border-slate-300 dark:border-slate-700 focus:border-primary focus:ring-primary/20'
        } ${className}`}
        {...rest}
      />
    );
  },
);

Input.displayName = 'Input';
