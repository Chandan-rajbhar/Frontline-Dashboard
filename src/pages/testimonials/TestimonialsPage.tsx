import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboard } from '@/context/DashboardContext';
import type { Testimonial } from '@/types';

function renderStars(rating: number): string {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

export function TestimonialsPage() {
  const { testimonials, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');

  const handleAddTestimonial = () => {
    openCreate('Add testimonial', 'testimonials', {
      customer: '',
      organization: '',
      rating: 5,
      review: '',
      status: 'Pending',
      featured: 'No',
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return testimonials;
    return testimonials.filter(
      (t) =>
        t.customer.toLowerCase().includes(q) ||
        t.organization.toLowerCase().includes(q) ||
        t.review.toLowerCase().includes(q)
    );
  }, [testimonials, search]);

  const columns: Column<Testimonial>[] = [
    { key: 'customer', label: 'Customer' },
    { key: 'organization', label: 'Organization' },
    {
      key: 'rating',
      label: 'Rating',
      render: (row) => (
        <span
          className="text-gold tracking-wider text-[15px]"
          aria-label={`${row.rating} out of 5 stars`}
        >
          {renderStars(row.rating)}
        </span>
      ),
    },
    { key: 'review', label: 'Review' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['Approved', 'Pending']}
          ariaLabel={`Change status for testimonial by ${row.customer}`}
          onChange={(next) =>
            updateRecord('testimonials', row, { ...row, status: next }, row.customer)
          }
        />
      ),
    },
    { key: 'featured', label: 'Featured' },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={row.customer}
          onView={() => openDetail(row.customer, row, { dataset: 'testimonials', mode: 'view' })}
          onEdit={() => openDetail(row.customer, row, { dataset: 'testimonials', mode: 'edit' })}
          onDelete={() => deleteRecord('testimonials', row, row.customer)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            aria-label="Search testimonials"
            placeholder="Search testimonials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="gold" onClick={handleAddTestimonial}>
          Add testimonial
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.customer}
          onRowClick={(row) => openDetail(row.customer, row, { dataset: 'testimonials' })}
        />
      </Card>
    </div>
  );
}
