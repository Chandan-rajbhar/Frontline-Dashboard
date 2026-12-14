import { cn } from '@/lib/utils';

export interface KpiProps {
  label: string;
  value: string | number;
  delta: string;
  hero?: boolean;
}

export function Kpi({ label, value, delta, hero = false }: KpiProps) {
  return (
    <div
      className={cn(
        'rounded-[10px] px-[16px] py-[14px] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between',
        hero
          ? 'hero-kpi'
          : 'bg-panel border border-line shadow-[0_1px_3px_rgba(11,31,58,0.04)]'
      )}
    >
      <div
        className={cn(
          'text-[12.5px] font-medium leading-snug',
          hero ? 'text-[#aebcd6]' : 'text-mute'
        )}
      >
        {label}
      </div>

      <div
        className={cn(
          'font-head text-[28px] font-bold mt-1.5 leading-tight tabular-nums',
          hero ? 'text-white' : 'text-ink'
        )}
      >
        {value}
      </div>

      <div
        className={cn(
          'text-[12px] mt-1.5 font-normal',
          hero ? 'text-[#aebcd6]' : 'text-mute'
        )}
      >
        {delta}
      </div>
    </div>
  );
}
