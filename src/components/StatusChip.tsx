import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { StatusValue } from '@/types';

type Tone = 'good' | 'warn' | 'info' | 'bad' | 'gray';

const STATUS_TONE_MAP: Record<string, Tone> = {
  // good
  Won: 'good',
  Delivered: 'good',
  Approved: 'good',
  Published: 'good',
  Paid: 'good',
  Subscribed: 'good',
  Active: 'good',
  Replied: 'good',
  // warn
  Processing: 'warn',
  'Quote Sent': 'warn',
  'In Production': 'warn',
  Pending: 'warn',
  'Design in Progress': 'warn',
  Draft: 'warn',
  // info
  New: 'info',
  Contacted: 'info',
  'Idea Received': 'info',
  Shipped: 'info',
  'Design Approved': 'info',
  // bad
  Lost: 'bad',
  Cancelled: 'bad',
  Refunded: 'bad',
  'Revision Requested': 'bad',
  // gray
  Unsubscribed: 'gray',
  Closed: 'gray',
};

const TONE_CLASS: Record<Tone, string> = {
  good: 'bg-[var(--chip-good-bg)] text-[var(--chip-good-ink)]',
  warn: 'bg-[var(--chip-warn-bg)] text-[var(--chip-warn-ink)]',
  info: 'bg-[var(--chip-info-bg)] text-[var(--chip-info-ink)]',
  bad: 'bg-[var(--chip-bad-bg)] text-[var(--chip-bad-ink)]',
  gray: 'bg-[var(--chip-gray-bg)] text-[var(--chip-gray-ink)]',
};

export interface StatusChipProps {
  status: StatusValue | string;
  className?: string;
}

export function StatusChip({ status, className }: StatusChipProps) {
  const tone = STATUS_TONE_MAP[status] ?? 'gray';
  return <Badge className={cn(TONE_CLASS[tone], className)}>{status}</Badge>;
}
