import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement>;

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[10px] px-[9px] py-[2px] text-[12.5px] font-medium whitespace-nowrap',
        className
      )}
      {...props}
    />
  );
}
