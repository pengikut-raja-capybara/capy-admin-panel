import type { ReactNode } from 'react';

interface TooltipProps {
  content: string;
  position?: 'top' | 'bottom';
  align?: 'center' | 'left' | 'right';
  children: ReactNode;
}

export function Tooltip({
  content,
  position = 'bottom',
  align = 'center',
  children,
}: TooltipProps) {
  const verticalClasses =
    position === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5';

  const alignClasses =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div className="relative inline-flex group/tooltip">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-50 ${verticalClasses} ${alignClasses} px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-800 dark:bg-slate-700 text-white shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible group-focus-within/tooltip:opacity-100 group-focus-within/tooltip:visible transition-opacity duration-150`}
      >
        {content}
      </span>
    </div>
  );
}
