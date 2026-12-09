import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn.util';

type button_variant = 'primary' | 'secondary' | 'ghost';

type button_props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: button_variant;
  full_width?: boolean;
};

const VARIANT_STYLES: Record<button_variant, string> = {
  primary:
    'border-[#DBCBB1] bg-[#1B4D3E] text-[#FDF5E6] shadow-lg shadow-[#1B4D3E]/20 hover:opacity-90',
  secondary:
    'border-white/70 bg-white/55 text-[#1B4D3E] shadow-md shadow-[#1B4D3E]/10 backdrop-blur-md hover:bg-white/70',
  ghost:
    'border-transparent bg-transparent text-[#1B4D3E] hover:bg-[#1B4D3E]/10',
};

export function Button({
  children,
  variant = 'primary',
  full_width = false,
  className,
  type = 'button',
  ...props
}: button_props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-6 py-3 font-sans text-base font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_STYLES[variant],
        full_width && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
