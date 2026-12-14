import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { ProductForm } from '@/pages/products/ProductForm';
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
import { CATEGORIES, type Product } from '@/types';

function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ProductsPage() {
  const { products, openDetail, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [catalogFilter, setCatalogFilter] = useState<string>('All');
  const [formOpen, setFormOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (catalogFilter !== 'All' && (p.catalogType ?? 'Shop') !== catalogFilter) return false;
      if (!q) return true;
      return (
        String(p.id).includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q) ||
        p.size.toLowerCase().includes(q)
      );
    });
  }, [products, search, category, catalogFilter]);

  const columns: Column<Product>[] = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (row) =>
        row.salePrice !== undefined ? (
          <span className="inline-flex items-baseline gap-1.5 tabular-nums">
            <strong className="font-semibold text-ink">{formatMoney(row.salePrice)}</strong>
            <span className="line-through text-mute text-[12.5px]">
              {formatMoney(row.regularPrice)}
            </span>
          </span>
        ) : (
          <strong className="font-semibold text-ink tabular-nums">
            {formatMoney(row.regularPrice)}
          </strong>
        ),
    },
    { key: 'size', label: 'Size' },
    { key: 'finish', label: 'Finish' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['Published', 'Draft']}
          ariaLabel={`Change status for product ${row.id}`}
          onChange={(next) =>
            updateRecord('products', row, { ...row, status: next }, `Product #${row.id}`)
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
          label={`product #${row.id}`}
          onView={() => openDetail(`Product #${row.id}`, row, { dataset: 'products', mode: 'view' })}
          onEdit={() => openDetail(`Product #${row.id}`, row, { dataset: 'products', mode: 'edit' })}
          onDelete={() => deleteRecord('products', row, `Product #${row.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px]">
          <Input
            aria-label="Search products"
            placeholder="Search products by title, ID, finish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={catalogFilter} onValueChange={setCatalogFilter}>
          <SelectTrigger
            aria-label="Filter by catalog line"
            className="w-full sm:w-[155px]"
          >
            <SelectValue placeholder="All lines" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All lines</SelectItem>
            <SelectItem value="Shop">Shop</SelectItem>
            <SelectItem value="Custom">Custom</SelectItem>
            <SelectItem value="Swag">Swag</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger
            aria-label="Filter by category"
            className="w-full sm:w-[220px]"
          >
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="gold" onClick={() => setFormOpen(true)}>
          Add product
        </Button>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.id}
          onRowClick={(row) => openDetail(`Product #${row.id}`, row, { dataset: 'products' })}
        />
      </Card>

      <ProductForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}
