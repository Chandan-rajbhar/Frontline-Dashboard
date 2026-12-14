import type { ReactNode } from 'react';
import { UiCard, UiCardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface CardProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({ title, action, children, className }: CardProps) {
  return (
    <UiCard className={cn('min-w-0', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-3">
          {title ? <UiCardTitle>{title}</UiCardTitle> : <span />}
          {action}
        </div>
      )}
      {children}
    </UiCard>
  );
}
