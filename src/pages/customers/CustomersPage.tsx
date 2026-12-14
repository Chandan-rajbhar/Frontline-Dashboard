import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboard } from '@/context/DashboardContext';
import type { CustomerLead } from '@/types';

export function CustomersPage() {
  const { customers, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');

  const handleAddCustomer = () => {
    openCreate('Add customer or lead', 'customers', {
      name: '',
      type: 'Law Enforcement',
      orders: 0,
      lifetimeValue: 0,
      lastActivity: 'Today',
      source: 'Direct Contact',
      subscribed: 'Subscribed',
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const columns: Column<CustomerLead>[] = [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type' },
    { key: 'orders', label: 'Orders', align: 'right' },
    {
      key: 'lifetimeValue',
      label: 'Lifetime Value',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums font-medium">
          ${row.lifetimeValue.toLocaleString('en-US')}
        </span>
      ),
    },
    { key: 'lastActivity', label: 'Last Activity' },
    { key: 'source', label: 'Source' },
    {
      key: 'subscribed',
      label: 'Subscribed',
      render: (row) => (
        <StatusSelect
          value={row.subscribed}
          options={['Subscribed', 'Unsubscribed']}
          ariaLabel={`Change subscription status for ${row.name}`}
          onChange={(next) =>
            updateRecord('customers', row, { ...row, subscribed: next }, row.name)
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
          label={row.name}
          onView={() => openDetail(row.name, row, { dataset: 'customers', mode: 'view' })}
          onEdit={() => openDetail(row.name, row, { dataset: 'customers', mode: 'edit' })}
          onDelete={() => deleteRecord('customers', row, row.name)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            aria-label="Search customers and leads"
            placeholder="Search customers or source..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="gold" onClick={handleAddCustomer}>
          Add customer
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.name}
          onRowClick={(row) => openDetail(row.name, row, { dataset: 'customers' })}
        />
      </Card>
    </div>
  );
}
