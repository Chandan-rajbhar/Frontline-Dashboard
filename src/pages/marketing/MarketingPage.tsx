import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboard } from '@/context/DashboardContext';
import type { MarketingItem } from '@/types';

export function MarketingPage() {
  const { marketing, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');

  const handleAddCampaign = () => {
    openCreate('Add marketing campaign', 'marketing', {
      item: '',
      detail: '',
      status: 'Draft',
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return marketing;
    return marketing.filter(
      (m) =>
        m.item.toLowerCase().includes(q) ||
        m.detail.toLowerCase().includes(q) ||
        m.status.toLowerCase().includes(q)
    );
  }, [marketing, search]);

  const columns: Column<MarketingItem>[] = [
    { key: 'item', label: 'Item' },
    { key: 'detail', label: 'Detail' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['Active', 'Draft', 'Closed']}
          ariaLabel={`Change status for ${row.item}`}
          onChange={(next) =>
            updateRecord('marketing', row, { ...row, status: next }, row.item)
          }
        />
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={row.item}
          onView={() => openDetail(row.item, row, { dataset: 'marketing', mode: 'view' })}
          onEdit={() => openDetail(row.item, row, { dataset: 'marketing', mode: 'edit' })}
          onDelete={() => deleteRecord('marketing', row, row.item)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            aria-label="Search marketing campaigns"
            placeholder="Search campaigns and promos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="gold" onClick={handleAddCampaign}>
          Add campaign
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.item}
          onRowClick={(row) => openDetail(row.item, row, { dataset: 'marketing' })}
        />
      </Card>
    </div>
  );
}
