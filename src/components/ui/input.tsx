import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'w-full rounded-[6px] border border-line bg-panel px-3 py-[7px] text-[14px] text-ink placeholder:text-mute transition-colors',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
