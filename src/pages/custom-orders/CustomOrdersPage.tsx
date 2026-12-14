import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDashboard } from '@/context/DashboardContext';
import { nextPrefixedId } from '@/lib/utils';
import { CUSTOM_ORDER_STAGES, WEBSITE_STEP_BY_STAGE, type CustomOrder } from '@/types';

export function CustomOrdersPage() {
  const { customOrders, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();

  const handleAddCustomOrder = () => {
    const id = nextPrefixedId('C-', customOrders, 'id', 218);
    openCreate(`Add custom order ${id}`, 'customOrders', {
      id,
      customer: '',
      product: 'Challenge Coins',
      qty: 100,
      amount: 500,
      neededBy: '',
      rush: false,
      designer: 'Mint Wattanarungsun',
      revisions: 0,
      stage: 'Idea Received',
      finish: 'Antique Silver',
      notes: '',
      fundraising: false,
    });
  };
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customOrders.filter((order) => {
      if (stageFilter !== 'All' && order.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.product.toLowerCase().includes(q) ||
        order.designer.toLowerCase().includes(q) ||
        order.stage.toLowerCase().includes(q)
      );
    });
  }, [customOrders, search, stageFilter]);

  const columns: Column<CustomOrder>[] = [
    { key: 'id', label: 'ID' },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5">
          <span>{row.customer}</span>
          {row.fundraising && (
            <span className="rounded-[10px] bg-[var(--chip-info-bg)] text-[var(--chip-info-ink)] px-[7px] py-[1px] text-[11px] font-medium">
              Fundraising
            </span>
          )}
        </span>
      ),
    },
    { key: 'product', label: 'Product' },
    { key: 'qty', label: 'Qty', align: 'right' },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums font-medium">
          ${row.amount.toLocaleString('en-US')}
        </span>
      ),
    },
    {
      key: 'neededBy',
      label: 'Due',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5">
          <span>{row.neededBy}</span>
          {row.rush && (
            <span className="rounded-[10px] bg-[var(--chip-bad-bg)] text-[var(--chip-bad-ink)] px-[7px] py-[1px] text-[11.5px] font-medium">
              Rush
            </span>
          )}
        </span>
      ),
    },
    { key: 'designer', label: 'Designer' },
    { key: 'revisions', label: 'Revisions', align: 'right' },
    {
      key: 'stage',
      label: 'Stage',
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          <StatusSelect
            value={row.stage}
            options={CUSTOM_ORDER_STAGES}
            ariaLabel={`Change stage for custom order ${row.id}`}
            onChange={(next) =>
              updateRecord('customOrders', row, { ...row, stage: next }, `Custom Order ${row.id}`)
            }
          />
          <span className="text-[11.5px] text-mute">
            {WEBSITE_STEP_BY_STAGE[row.stage]}
          </span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={`custom order ${row.id}`}
          onView={() =>
            openDetail(`Custom Order ${row.id}`, row, {
              dataset: 'customOrders',
              mode: 'view',
            })
          }
          onEdit={() =>
            openDetail(`Custom Order ${row.id}`, row, {
              dataset: 'customOrders',
              mode: 'edit',
            })
          }
          onDelete={() => deleteRecord('customOrders', row, `Custom Order ${row.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px]">
          <Input
            aria-label="Search custom orders"
            placeholder="Search custom orders by ID, customer, product, designer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger
            aria-label="Filter by stage"
            className="w-full sm:w-[210px]"
          >
            <SelectValue placeholder="All stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All stages</SelectItem>
            {CUSTOM_ORDER_STAGES.map((stage) => (
              <SelectItem key={stage} value={stage}>
                {stage}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="gold" onClick={handleAddCustomOrder}>
          Add custom order
        </Button>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.id}
          onRowClick={(row) =>
            openDetail(`Custom Order ${row.id}`, row, { dataset: 'customOrders' })
          }
        />
      </Card>

      <p className="text-[13px] text-mute">
        Revisions are unlimited and free, so the count is information only. Orders never carry a
        mold fee.
      </p>
    </div>
  );
}
