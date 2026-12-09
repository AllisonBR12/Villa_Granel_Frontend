import type { InputHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn.util';

type text_field_props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error_message?: string;
  help_text?: string;
};

export function TextField({
  label,
  error_message,
  help_text,
  className,
  id,
  ...props
}: text_field_props) {
  const input_id = id ?? props.name;
  const message_id = input_id ? `${input_id}-message` : undefined;
  const described_by = error_message || help_text ? message_id : undefined;

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={input_id}
        className="font-sans text-sm font-medium text-[#1B2B22]"
      >
        {label}
      </label>
      <input
        id={input_id}
        aria-invalid={Boolean(error_message)}
        aria-describedby={described_by}
        className={cn(
          'min-h-11 w-full rounded-2xl border bg-white/60 px-4 py-3 font-sans text-base text-[#1B2B22] shadow-sm shadow-[#1B4D3E]/5 backdrop-blur-md placeholder:text-[#1B2B22]/45',
          error_message ? 'border-[#9B3D2E]' : 'border-white/70',
          className,
        )}
        {...props}
      />
      {error_message ? (
        <p id={message_id} className="text-sm text-[#9B3D2E]" role="alert">
          {error_message}
        </p>
      ) : help_text ? (
        <p id={message_id} className="text-sm text-[#1B2B22]/75">
          {help_text}
        </p>
      ) : null}
    </div>
  );
}
