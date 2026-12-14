import type { KeyboardEvent, ReactNode } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: (keyof T & string) | 'actions';
  label: string;
  align?: 'left' | 'right';
  render?: (row: T) => ReactNode;
}

export interface DataTableProps<T extends object> {
  columns: Column<T>[];
  rows: T[];
  onRowClick?: (row: T) => void;
  getRowKey?: (row: T, index: number) => string | number;
  emptyMessage?: string;
}

export function DataTable<T extends object>({
  columns,
  rows,
  onRowClick,
  getRowKey,
  emptyMessage = 'No matching records.',
}: DataTableProps<T>) {
  const { isRefreshing, refreshTick } = useDashboard();

  const handleKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (!onRowClick) return;
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full border-collapse text-[14px]">
        <thead className="bg-page/70">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'text-mute text-[12.5px] uppercase tracking-[0.04em] font-semibold border-b border-line px-[10px] py-[9px] whitespace-nowrap first:rounded-tl-[6px] last:rounded-tr-[6px]',
                  col.align === 'right' ? 'text-right' : 'text-left'
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          key={refreshTick}
          className={cn('transition-opacity duration-200', isRefreshing && 'opacity-50')}
        >
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-[10px] py-6 text-center text-mute border-b border-line"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => {
              const rowKey = getRowKey ? getRowKey(row, idx) : idx;
              return (
                <tr
                  key={rowKey}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (e) => handleKeyDown(e, row) : undefined}
                  className={cn(
                    'transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-[#fdf8ea]'
                  )}
                >
                  {columns.map((col) => {
                    const rawVal = (row as Record<string, unknown>)[col.key];
                    return (
                      <td
                        key={col.key}
                        className={cn(
                          'px-[10px] py-[9px] border-b border-line whitespace-nowrap',
                          col.align === 'right' ? 'text-right' : 'text-left'
                        )}
                      >
                        {col.render ? col.render(row) : String(rawVal ?? '')}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
