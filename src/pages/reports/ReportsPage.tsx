import { useMemo } from 'react';
import { BarList } from '@/components/BarList';
import { Card } from '@/components/Card';
import { RevenueChart } from '@/components/RevenueChart';
import { useDashboard } from '@/context/DashboardContext';

export function ReportsPage() {
  const { customers, quotes, customOrders } = useDashboard();

  const salesByCustomerType = useMemo(() => {
    const totals = new Map<string, number>();
    let grandTotal = 0;

    for (const c of customers) {
      totals.set(c.type, (totals.get(c.type) ?? 0) + c.lifetimeValue);
      grandTotal += c.lifetimeValue;
    }

    return Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => {
        const pct = grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0;
        return {
          label,
          value: pct,
          display: `${pct}%`,
        };
      });
  }, [customers]);

  const pipelineHealth = useMemo(() => {
    const totalQuotes = quotes.length;
    const wonQuotes = quotes.filter((q) => q.status === 'Won').length;
    const quoteToOrderPct = totalQuotes > 0 ? Math.round((wonQuotes / totalQuotes) * 100) : 0;

    const totalCustom = customOrders.length;
    const totalRevisions = customOrders.reduce((sum, o) => sum + o.revisions, 0);
    const avgRevisions = totalCustom > 0 ? totalRevisions / totalCustom : 0;
    const avgRevisionsPct = Math.min(100, Math.round((avgRevisions / 5) * 100));

    const approvedOrFurther = customOrders.filter((o) =>
      ['Design Approved', 'In Production', 'Shipped', 'Delivered'].includes(o.stage)
    ).length;
    const approvedPct = totalCustom > 0 ? Math.round((approvedOrFurther / totalCustom) * 100) : 0;

    const rushCount = customOrders.filter((o) => o.rush).length;
    const rushPct = totalCustom > 0 ? Math.round((rushCount / totalCustom) * 100) : 0;

    const fundraisingCount =
      quotes.filter((q) => q.fundraising).length +
      customOrders.filter((o) => o.fundraising).length;
    const totalPipelineItems = totalQuotes + totalCustom;
    const fundraisingPct =
      totalPipelineItems > 0 ? Math.round((fundraisingCount / totalPipelineItems) * 100) : 0;

    return [
      { label: 'Quote-to-order', value: quoteToOrderPct, display: `${quoteToOrderPct}%` },
      { label: 'Approved+ stage', value: approvedPct, display: `${approvedPct}%` },
      { label: 'Avg revisions', value: avgRevisionsPct, display: avgRevisions.toFixed(1) },
      { label: 'Rush priority', value: rushPct, display: `${rushPct}%` },
      { label: 'Fundraising mix', value: fundraisingPct, display: `${fundraisingPct}%` },
    ];
  }, [quotes, customOrders]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Sales by customer type">
          <BarList items={salesByCustomerType} max={100} />
        </Card>

        <Card title="Pipeline health">
          <BarList items={pipelineHealth} max={100} />
        </Card>
      </div>

      <Card title="Revenue by week">
        <RevenueChart compact />
      </Card>
    </div>
  );
}
