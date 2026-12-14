import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-[6px] px-[13px] py-[7px] text-[14px] font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap shadow-sm',
  {
    variants: {
      variant: {
        default: 'bg-panel border border-line text-ink hover:bg-page hover:border-mute/40',
        primary: 'bg-navy text-white border border-navy hover:bg-navy2',
        gold: 'bg-gold text-navy font-semibold border border-gold hover:bg-goldlt',
      },
      size: {
        default: 'px-[13px] py-[7px] text-[14px]',
        sm: 'px-[10px] py-[5px] text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';
