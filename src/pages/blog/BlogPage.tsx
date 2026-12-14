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
import type { BlogPost } from '@/types';

export function BlogPage() {
  const { blogs, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((post) => {
      if (statusFilter !== 'All' && post.status !== statusFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q)
      );
    });
  }, [blogs, search, statusFilter]);

  const handleAddBlog = () => {
    const nextId = blogs.reduce((max, b) => Math.max(max, b.id), 2500) + 1;
    openCreate('Add blog post', 'blogs', {
      id: nextId,
      title: '',
      category: 'Challenge Coins',
      author: 'Eljan Dela Cerna',
      publishedDate: 'Dec 14, 2026',
      excerpt: '',
      content: '',
      url: 'https://www.frontlinecoinsusa.com/blog/',
      status: 'Draft',
    });
  };

  const columns: Column<BlogPost>[] = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'author', label: 'Author' },
    { key: 'publishedDate', label: 'Published' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['Published', 'Draft']}
          ariaLabel={`Change status for blog: ${row.title}`}
          onChange={(next) =>
            updateRecord('blogs', row, { ...row, status: next }, row.title)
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
          label={row.title}
          onView={() => openDetail('Blog Article', row, { dataset: 'blogs', mode: 'view' })}
          onEdit={() => openDetail('Blog Article', row, { dataset: 'blogs', mode: 'edit' })}
          onDelete={() => deleteRecord('blogs', row, row.title)}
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
              aria-label="Search blog posts"
              placeholder="Search blog articles, author, topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger aria-label="Filter blogs by status" className="w-full sm:w-[165px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All posts ({blogs.length})</SelectItem>
              <SelectItem value="Published">Published</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="gold" onClick={handleAddBlog}>
          Add blog post
        </Button>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => row.id}
          onRowClick={(row) => openDetail('Blog Article', row, { dataset: 'blogs' })}
        />
      </Card>
    </div>
  );
}
