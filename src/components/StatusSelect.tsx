import { StatusChip } from '@/components/StatusChip';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';

export interface StatusSelectProps {
  value: string;
  options: readonly string[];
  ariaLabel: string;
  onChange: (nextValue: string) => void;
}

export function StatusSelect({ value, options, ariaLabel, onChange }: StatusSelectProps) {
  return (
    <div
      className="inline-block"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          aria-label={ariaLabel}
          className="h-auto w-auto rounded-full border border-transparent bg-transparent p-0.5 pr-1.5 shadow-none hover:border-line hover:bg-page/70 gap-1 [&>svg]:w-3 [&>svg]:h-3 [&>svg]:text-mute"
        >
          <StatusChip status={value} />
        </SelectTrigger>
        <SelectContent className="w-auto min-w-[160px]">
          {options.map((opt) => (
            <SelectItem key={opt} value={opt} textValue={opt}>
              <StatusChip status={opt} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
