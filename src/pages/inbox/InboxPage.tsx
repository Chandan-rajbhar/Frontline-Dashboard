import { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDashboard } from '@/context/DashboardContext';
import type { InboxMessage } from '@/types';

export function InboxPage() {
  const { inbox, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();
  const [search, setSearch] = useState('');

  const handleAddMessage = () => {
    openCreate('Add inbox message', 'inbox', {
      name: '',
      email: '',
      subject: '',
      assignee: 'Mint Wattanarungsun',
      status: 'New',
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inbox;
    return inbox.filter(
      (msg) =>
        msg.name.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.assignee.toLowerCase().includes(q)
    );
  }, [inbox, search]);

  const columns: Column<InboxMessage>[] = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Subject' },
    { key: 'assignee', label: 'Assignee' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={['New', 'Replied', 'Closed']}
          ariaLabel={`Change status for message from ${row.name}`}
          onChange={(next) =>
            updateRecord('inbox', row, { ...row, status: next }, row.subject)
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
          label={row.subject}
          onView={() => openDetail(row.subject, row, { dataset: 'inbox', mode: 'view' })}
          onEdit={() => openDetail(row.subject, row, { dataset: 'inbox', mode: 'edit' })}
          onDelete={() => deleteRecord('inbox', row, row.subject)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            aria-label="Search contact inbox"
            placeholder="Search inbox messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="gold" onClick={handleAddMessage}>
          Add message
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={filtered}
          getRowKey={(row) => `${row.email}-${row.subject}`}
          onRowClick={(row) => openDetail(row.subject, row, { dataset: 'inbox' })}
        />
      </Card>
    </div>
  );
}
