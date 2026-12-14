import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboard } from '@/context/DashboardContext';
import type { PortfolioItem } from '@/types';

export function PortfolioPage() {
  const { portfolio, openDetail, openCreate, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');

  const handleAddPortfolio = () => {
    const nextOrder = portfolio.reduce((m, p) => Math.max(m, p.order), 0) + 1;
    openCreate('Add portfolio item', 'portfolio', {
      title: '',
      productType: 'Challenge Coins',
      customerType: 'Law Enforcement',
      featured: 'Yes',
      order: nextOrder,
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return portfolio;
    return portfolio.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.productType.toLowerCase().includes(q) ||
        item.customerType.toLowerCase().includes(q)
    );
  }, [portfolio, search]);

  const columns: Column<PortfolioItem>[] = [
    { key: 'title', label: 'Title' },
    { key: 'productType', label: 'Product Type' },
    { key: 'customerType', label: 'Customer Type' },
    { key: 'featured', label: 'Featured' },
    { key: 'order', label: 'Order', align: 'right' },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={row.title}
          onView={() => openDetail(row.title, row, { dataset: 'portfolio', mode: 'view' })}
          onEdit={() => openDetail(row.title, row, { dataset: 'portfolio', mode: 'edit' })}
          onDelete={() => deleteRecord('portfolio', row, row.title)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            aria-label="Search portfolio"
            placeholder="Search portfolio items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="gold" onClick={handleAddPortfolio}>
          Add portfolio
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.title}
          onRowClick={(row) => openDetail(row.title, row, { dataset: 'portfolio' })}
        />
      </Card>
    </div>
  );
}
