import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/context/DashboardContext';
import { nextPrefixedId } from '@/lib/utils';
import { QUOTE_STATUS_CYCLE, type QuoteRequest } from '@/types';

export function QuoteRequestsPage() {
  const { quotes, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();

  const handleAddQuote = () => {
    const id = nextPrefixedId('Q-', quotes, 'id', 441);
    openCreate(`Add quote ${id}`, 'quotes', {
      id,
      contact: '',
      org: '',
      customerType: 'Law Enforcement',
      product: 'Challenge Coins',
      qty: 100,
      neededBy: '',
      status: 'New',
      size: '2 inch',
      shape: 'Round',
      finish: 'Antique Silver',
      purpose: '',
      source: 'Admin Entry',
      fundraising: false,
    });
  };

  const columns: Column<QuoteRequest>[] = [
    { key: 'id', label: 'ID' },
    { key: 'contact', label: 'Contact' },
    { key: 'org', label: 'Org' },
    { key: 'customerType', label: 'Customer Type' },
    { key: 'product', label: 'Product' },
    { key: 'qty', label: 'Qty', align: 'right' },
    { key: 'neededBy', label: 'Needed By' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusSelect
          value={row.status}
          options={QUOTE_STATUS_CYCLE}
          ariaLabel={`Change status for quote ${row.id}`}
          onChange={(next) => {
            const saved = updateRecord(
              'quotes',
              row,
              { ...row, status: next },
              `Quote ${row.id}`
            );
            if (next === 'Quote Sent') {
              openDetail(`Quote ${row.id}`, saved, {
                dataset: 'quotes',
                mode: 'view',
              });
            }
          }}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={`quote ${row.id}`}
          onView={() => openDetail(`Quote ${row.id}`, row, { dataset: 'quotes', mode: 'view' })}
          onEdit={() => openDetail(`Quote ${row.id}`, row, { dataset: 'quotes', mode: 'edit' })}
          onDelete={() => deleteRecord('quotes', row, `Quote ${row.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button variant="gold" onClick={handleAddQuote}>
          Add quote
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={quotes}
          getRowKey={(row) => row.id}
          onRowClick={(row) => openDetail(`Quote ${row.id}`, row, { dataset: 'quotes' })}
        />
      </Card>
    </div>
  );
}
