import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/context/DashboardContext';
import { nextPrefixedId } from '@/lib/utils';
import type { ShopOrder } from '@/types';

export function ShopOrdersPage() {
  const { orders, openDetail, openCreate, updateRecord, deleteRecord } = useDashboard();

  const handleAddOrder = () => {
    const orderNo = nextPrefixedId('FC-', orders, 'orderNo', 8842);
    openCreate(`Add shop order ${orderNo}`, 'orders', {
      orderNo,
      customer: '',
      items: '',
      total: 0,
      payment: 'Paid',
      fulfillment: 'Processing',
      date: 'Today',
      shipTo: '',
      tracking: 'Label created',
    });
  };

  const columns: Column<ShopOrder>[] = [
    { key: 'orderNo', label: 'Order No' },
    { key: 'customer', label: 'Customer' },
    { key: 'items', label: 'Items' },
    {
      key: 'total',
      label: 'Total',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums font-medium">
          ${row.total.toLocaleString('en-US', {
            minimumFractionDigits: Number.isInteger(row.total) ? 0 : 2,
            maximumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      key: 'payment',
      label: 'Payment',
      render: (row) => (
        <StatusSelect
          value={row.payment}
          options={['Paid', 'Pending', 'Refunded']}
          ariaLabel={`Change payment status for order ${row.orderNo}`}
          onChange={(next) =>
            updateRecord('orders', row, { ...row, payment: next }, `Order ${row.orderNo}`)
          }
        />
      ),
    },
    {
      key: 'fulfillment',
      label: 'Fulfillment',
      render: (row) => (
        <StatusSelect
          value={row.fulfillment}
          options={['Delivered', 'Shipped', 'Processing', 'Cancelled']}
          ariaLabel={`Change fulfillment status for order ${row.orderNo}`}
          onChange={(next) =>
            updateRecord('orders', row, { ...row, fulfillment: next }, `Order ${row.orderNo}`)
          }
        />
      ),
    },
    { key: 'date', label: 'Date' },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <RowActions
          label={`order ${row.orderNo}`}
          onView={() => openDetail(`Order ${row.orderNo}`, row, { dataset: 'orders', mode: 'view' })}
          onEdit={() => openDetail(`Order ${row.orderNo}`, row, { dataset: 'orders', mode: 'edit' })}
          onDelete={() => deleteRecord('orders', row, `Order ${row.orderNo}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button variant="gold" onClick={handleAddOrder}>
          Add order
        </Button>
      </div>
      <Card>
        <DataTable
          columns={columns}
          rows={orders}
          getRowKey={(row) => row.orderNo}
          onRowClick={(row) => openDetail(`Order ${row.orderNo}`, row, { dataset: 'orders' })}
        />
      </Card>
    </div>
  );
}
