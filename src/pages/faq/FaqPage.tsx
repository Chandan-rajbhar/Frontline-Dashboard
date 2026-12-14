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
import type { FaqItem } from '@/types';

export function FaqPage() {
  const { faqs, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category))),
    [faqs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [faqs, search, categoryFilter]);

  const handleAddFaq = () => {
    openCreate('Add FAQ', 'faqs', {
      question: '',
      category: 'Getting Started',
      answer: '',
      status: 'Published',
    });
  };

  const columns: Column<FaqItem>[] = [
    { key: 'question', label: 'Question' },
    { key: 'category', label: 'Category' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['Published', 'Draft']}
          ariaLabel={`Change status for FAQ: ${row.question}`}
          onChange={(next) =>
            updateRecord('faqs', row, { ...row, status: next }, row.question)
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
          label={row.question}
          onView={() => openDetail('FAQ Entry', row, { dataset: 'faqs', mode: 'view' })}
          onEdit={() => openDetail('FAQ Entry', row, { dataset: 'faqs', mode: 'edit' })}
          onDelete={() => deleteRecord('faqs', row, row.question)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[200px]">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <Input
              aria-label="Search FAQs"
              placeholder="Search all 20 FAQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger aria-label="Filter FAQs by category" className="w-full sm:w-[210px]">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All categories ({faqs.length})</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-mute">
            Showing {filtered.length} of {faqs.length} FAQs
          </span>
          <Button variant="gold" onClick={handleAddFaq}>
            Add FAQ
          </Button>
        </div>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.question}
          onRowClick={(row) => openDetail('FAQ Entry', row, { dataset: 'faqs' })}
        />
      </Card>
    </div>
  );
}
