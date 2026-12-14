import * as React from 'react';
import { cn } from '@/lib/utils';

export const UiCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'bg-panel border border-line rounded-[10px] px-[18px] py-[15px] shadow-[0_1px_3px_rgba(11,31,58,0.05),0_1px_2px_rgba(11,31,58,0.03)]',
      className
    )}
    {...props}
  />
));
UiCard.displayName = 'UiCard';

export const UiCardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn('font-head text-[18px] font-semibold text-ink leading-snug', className)}
    {...props}
  />
));
UiCardTitle.displayName = 'UiCardTitle';
