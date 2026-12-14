import { cn } from '@/lib/utils';

export interface BarListItem {
  label: string;
  value: number;
  display?: string;
}

export interface BarListProps {
  items: BarListItem[];
  max?: number;
  showTrack?: boolean;
}

export function BarList({ items, max, showTrack = true }: BarListProps) {
  const computedMax = max ?? Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, idx) => {
        const pct = Math.max(0, Math.min(100, (item.value / computedMax) * 100));
        return (
          <div
            key={item.label}
            className="flex items-center gap-3 min-w-0 rounded-[6px] px-1.5 py-0.5 -mx-1.5 hover:bg-page/70 transition-colors"
          >
            <span
              className="w-[130px] shrink-0 text-[13.5px] font-medium text-ink truncate"
              title={item.label}
            >
              {item.label}
            </span>
            <div
              className={cn(
                'flex-1 h-[9px] rounded-full overflow-hidden',
                showTrack && 'bg-line/70'
              )}
            >
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  idx === 0
                    ? showTrack
                      ? 'bg-gradient-to-r from-[#c9a227] to-[#f1d77a]'
                      : 'bg-gold'
                    : showTrack
                      ? 'bg-gradient-to-r from-[#0b1f3a] to-[#1e4278]'
                      : 'bg-navy'
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[13.5px] font-medium text-mute tabular-nums shrink-0 min-w-[44px] text-right">
              {item.display ?? item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
