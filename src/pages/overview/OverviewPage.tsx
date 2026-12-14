import { useMemo, useState } from 'react';
import frontlineShield from '@/assets/frontline-shield.png';
import { Card } from '@/components/Card';
import { DataTable, type Column } from '@/components/DataTable';
import { RowActions } from '@/components/RowActions';
import { StatusSelect } from '@/components/StatusSelect';
import { useDashboard } from '@/context/DashboardContext';
import { ORDERS_BY_CATEGORY, WEEKLY_REVENUE_K } from '@/data/seed';
import { cn, nextPrefixedId } from '@/lib/utils';
import { CUSTOM_ORDER_STAGES, QUOTE_STATUS_CYCLE, type QuoteRequest } from '@/types';

const STAGE_PILLS = [
  { short: 'Idea', stage: 'Idea Received' },
  { short: 'Design', stage: 'Design in Progress' },
  { short: 'Rev', stage: 'Revision Requested' },
  { short: 'Appr', stage: 'Design Approved' },
  { short: 'Prod', stage: 'In Production' },
  { short: 'Ship', stage: 'Shipped' },
] as const;

export function OverviewPage() {
  const {
    quotes,
    customOrders,
    blogs,
    openQuotesCount,
    inProductionCount,
    setActiveNav,
    openDetail,
    openCreate,
    updateRecord,
    deleteRecord,
  } = useDashboard();

  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(6);
  const [selectedStage, setSelectedStage] = useState<string>('In Production');

  const recentQuotes = useMemo(() => quotes.slice(0, 5), [quotes]);
  const featuredBlog = blogs[0];
  const recentWeeks = useMemo(() => WEEKLY_REVENUE_K.slice(-7), []);
  const activeWeek = recentWeeks[selectedWeekIdx] ?? recentWeeks[recentWeeks.length - 1];

  const scheduleOrders = useMemo(() => {
    const matching = customOrders.filter((o) => o.stage === selectedStage);
    if (matching.length >= 2) return matching.slice(0, 2);
    const active = customOrders.filter((o) => o.stage !== 'Delivered');
    return active.slice(0, 2);
  }, [customOrders, selectedStage]);

  const handleAddNewQuote = () => {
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

  const quoteColumns: Column<QuoteRequest>[] = [
    { key: 'id', label: 'ID' },
    { key: 'contact', label: 'Contact' },
    { key: 'org', label: 'Organization' },
    { key: 'product', label: 'Product' },
    { key: 'qty', label: 'Qty', align: 'right' },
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

  const firstOrder = scheduleOrders[0];
  const secondOrder = scheduleOrders[1];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
      {/* Left Column: Stacked Revenue Sparkline + 3 KPIs + Spotlight Topic */}
      <div className="flex flex-col gap-3.5">
        <div className="bg-panel border border-line rounded-[12px] p-4 shadow-[0_1px_3px_rgba(11,31,58,0.05)]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#fbf0d6] border border-gold/50 text-navy flex items-center justify-center font-head text-[17px] font-bold shrink-0">
                $
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] text-mute font-medium">Revenue 30 days</div>
                <div className="font-head text-[24px] font-bold text-ink leading-tight tabular-nums">
                  $24,860
                </div>
              </div>
            </div>
            <span className="rounded-full border border-line bg-page px-2.5 py-1 text-[11px] font-semibold text-mute shrink-0">
              +12% vs last mo
            </span>
          </div>

          <div
            className="mt-4 h-[74px] flex items-end justify-between gap-1.5"
            role="img"
            aria-label="12-week revenue trend sparkline"
          >
            {WEEKLY_REVENUE_K.map((pt, idx) => {
              const isLast = idx === WEEKLY_REVENUE_K.length - 1;
              const pct = Math.max(18, Math.round((pt.value / 8) * 100));
              return (
                <div
                  key={pt.label}
                  title={`${pt.label}: $${pt.value}k`}
                  className={cn(
                    'flex-1 rounded-full transition-all',
                    isLast ? 'bg-gold' : 'bg-navy'
                  )}
                  style={{ height: `${pct}%` }}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav('Shop orders')}
          className="text-left bg-panel border border-line rounded-[12px] p-3.5 shadow-[0_1px_3px_rgba(11,31,58,0.04)] hover:border-gold/60 transition-colors flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#fbf0d6] border border-gold/40 text-navy flex items-center justify-center shrink-0">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] text-mute font-medium">Shop orders</div>
              <div className="font-head text-[22px] font-bold text-ink leading-tight tabular-nums">
                38
              </div>
            </div>
          </div>
          <span className="rounded-full border border-line bg-page px-2.5 py-1 text-[11px] font-semibold text-mute shrink-0">
            Avg $64 · +5/wk
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('Quote requests')}
          className="text-left bg-panel border border-line rounded-[12px] p-3.5 shadow-[0_1px_3px_rgba(11,31,58,0.04)] hover:border-gold/60 transition-colors flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#fbf0d6] border border-gold/40 text-navy flex items-center justify-center shrink-0">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] text-mute font-medium">Open quote requests</div>
              <div className="font-head text-[22px] font-bold text-ink leading-tight tabular-nums">
                {openQuotesCount}
              </div>
            </div>
          </div>
          <span className="rounded-full border border-line bg-page px-2.5 py-1 text-[11px] font-semibold text-mute shrink-0">
            New, Contacted &amp; Sent
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('Custom orders')}
          className="text-left bg-panel border border-line rounded-[12px] p-3.5 shadow-[0_1px_3px_rgba(11,31,58,0.04)] hover:border-gold/60 transition-colors flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#fbf0d6] border border-gold/40 text-navy flex items-center justify-center shrink-0">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="5" height="16" rx="1" />
                <rect x="10" y="4" width="5" height="11" rx="1" />
                <rect x="17" y="4" width="4" height="14" rx="1" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] text-mute font-medium">In production</div>
              <div className="font-head text-[22px] font-bold text-ink leading-tight tabular-nums">
                {inProductionCount}
              </div>
            </div>
          </div>
          <span className="rounded-full border border-line bg-page px-2.5 py-1 text-[11px] font-semibold text-mute shrink-0">
            41 subscribers
          </span>
        </button>

        {featuredBlog && (
          <button
            type="button"
            onClick={() => openDetail('Blog Article', featuredBlog, { dataset: 'blogs' })}
            className="text-left relative overflow-hidden rounded-[12px] p-4 text-white shadow-md transition-transform hover:-translate-y-0.5"
            style={{
              background:
                'linear-gradient(135deg, #0b1f3a 0%, #153461 55%, #1d4a7a 100%)',
            }}
          >
            <div
              className="pointer-events-none absolute -right-6 -bottom-6 w-32 h-32 rounded-full opacity-35"
              style={{
                background: 'radial-gradient(circle, #f1d77a 0%, #c9a227 55%, transparent 72%)',
              }}
              aria-hidden="true"
            />
            <img
              src={frontlineShield}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 w-16 h-18 object-contain opacity-25"
            />
            <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-goldlt">
              Today&apos;s Guide
            </span>
            <div className="relative z-10 font-head text-[17.5px] font-semibold leading-snug mt-4 pr-8">
              {featuredBlog.title}
            </div>
            <div className="relative z-10 text-[12px] text-[#aebcd6] mt-1.5">
              {ORDERS_BY_CATEGORY[0].label} {ORDERS_BY_CATEGORY[0].display} · Read article →
            </div>
          </button>
        )}
      </div>

      {/* Right Main Area: Top Row (Revenue Statistic + Upcoming Deadlines) & Bottom Table */}
      <div className="min-w-0 flex flex-col gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
          {/* Revenue Statistic Capsule Chart */}
          <Card
            title="Revenue Statistic"
            action={
              <button
                type="button"
                onClick={() => setActiveNav('Reports')}
                title="Open Reports"
                aria-label="Open Reports"
                className="w-7 h-7 rounded-full border border-line bg-panel text-mute hover:text-ink hover:bg-page inline-flex items-center justify-center transition-colors text-[14px]"
              >
                ↗
              </button>
            }
          >
            <div className="w-full overflow-x-auto pt-1">
              <svg
                viewBox="0 0 430 225"
                className="w-full h-auto min-w-[290px] block"
                role="img"
                aria-label="Weekly revenue statistic from W6 to W12"
              >
                {[0, 2, 4, 6, 8].map((tick) => {
                  const y = 30 + 160 - (tick / 8) * 160;
                  return (
                    <g key={tick}>
                      <line
                        x1="36"
                        y1={y}
                        x2="420"
                        y2={y}
                        stroke="var(--line)"
                        strokeWidth="1"
                        strokeDasharray={tick === 0 ? undefined : '3 3'}
                      />
                      <text
                        x="28"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10.5"
                        fill="var(--mute)"
                      >
                        ${tick}k
                      </text>
                    </g>
                  );
                })}

                {recentWeeks.map((pt, idx) => {
                  const slot = (420 - 44) / recentWeeks.length;
                  const barW = 30;
                  const x = 44 + idx * slot + (slot - barW) / 2;
                  const barH = (pt.value / 8) * 160;
                  const y = 30 + 160 - barH;
                  const isActive = idx === selectedWeekIdx;

                  return (
                    <g
                      key={pt.label}
                      className="cursor-pointer"
                      onClick={() => setSelectedWeekIdx(idx)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx={15}
                        fill={isActive ? '#c9a227' : '#e4ecf7'}
                        className="transition-colors duration-150"
                      >
                        <title>{`${pt.label}: $${pt.value}k`}</title>
                      </rect>
                      {isActive && (
                        <g>
                          <rect
                            x={x + barW / 2 - 22}
                            y={Math.max(4, y - 24)}
                            width="44"
                            height="18"
                            rx="9"
                            fill="#0b1f3a"
                          />
                          <text
                            x={x + barW / 2}
                            y={Math.max(16, y - 12)}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="#f1d77a"
                          >
                            ${activeWeek.value}k
                          </text>
                        </g>
                      )}
                      <text
                        x={x + barW / 2}
                        y="210"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isActive ? '700' : '500'}
                        fill={isActive ? '#0b1f3a' : 'var(--mute)'}
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </Card>

          {/* Upcoming Deadlines & Pipeline Schedule */}
          <Card
            title="Upcoming Deadlines"
            action={
              <button
                type="button"
                onClick={() => setActiveNav('Custom orders')}
                title="Open Custom orders"
                aria-label="Open Custom orders"
                className="w-7 h-7 rounded-full border border-line bg-panel text-mute hover:text-ink hover:bg-page inline-flex items-center justify-center transition-colors text-[14px]"
              >
                ↗
              </button>
            }
          >
            <div className="grid grid-cols-6 gap-1 mb-3.5 text-center">
              {STAGE_PILLS.map((pill) => {
                const count = customOrders.filter((o) => o.stage === pill.stage).length;
                const isSelected = selectedStage === pill.stage;
                return (
                  <button
                    key={pill.stage}
                    type="button"
                    onClick={() => setSelectedStage(pill.stage)}
                    title={`${pill.stage} (${count})`}
                    className={cn(
                      'rounded-[10px] py-1.5 px-1 transition-colors flex flex-col items-center',
                      isSelected
                        ? 'bg-navy text-white'
                        : 'bg-page/60 text-mute hover:bg-page hover:text-ink'
                    )}
                  >
                    <span className="text-[12.5px] font-bold leading-none tabular-nums">
                      {count}
                    </span>
                    <span className="text-[10.5px] mt-1 leading-none">{pill.short}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5">
              {firstOrder && (
                <button
                  type="button"
                  onClick={() =>
                    openDetail(`Custom Order ${firstOrder.id}`, firstOrder, {
                      dataset: 'customOrders',
                    })
                  }
                  className="w-full text-left rounded-full bg-[#f4dc8a] hover:bg-[#efd069] transition-colors px-3 py-2 flex items-center gap-2.5"
                >
                  <span className="w-8 h-8 rounded-full bg-navy text-goldlt font-head text-[12px] font-bold flex items-center justify-center shrink-0">
                    {firstOrder.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-navy truncate">
                      {firstOrder.customer}
                    </div>
                    <div className="text-[11.5px] text-navy/80 truncate">
                      {firstOrder.product} ×{firstOrder.qty} · due {firstOrder.neededBy}
                    </div>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={handleAddNewQuote}
                className="w-full rounded-full border border-dashed border-line bg-page/70 hover:bg-page hover:border-gold py-2 px-3 text-[13px] font-semibold text-ink transition-colors"
              >
                + Add New Quote
              </button>

              {secondOrder && (
                <button
                  type="button"
                  onClick={() =>
                    openDetail(`Custom Order ${secondOrder.id}`, secondOrder, {
                      dataset: 'customOrders',
                    })
                  }
                  className="w-full text-left rounded-full bg-[#dce9f7] hover:bg-[#cddff3] transition-colors px-3 py-2 flex items-center gap-2.5"
                >
                  <span className="w-8 h-8 rounded-full bg-navy text-white font-head text-[12px] font-bold flex items-center justify-center shrink-0">
                    {secondOrder.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-navy truncate">
                      {secondOrder.customer}
                    </div>
                    <div className="text-[11.5px] text-navy/80 truncate">
                      {secondOrder.product} ×{secondOrder.qty} · due {secondOrder.neededBy}
                    </div>
                  </div>
                </button>
              )}
            </div>

            <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between text-[11.5px] text-mute">
              <span>{CUSTOM_ORDER_STAGES.length} production stages</span>
              <span>{customOrders.length} active custom jobs</span>
            </div>
          </Card>
        </div>

        {/* Bottom Wide Table: Recent Quote Requests */}
        <Card
          title="Recent quote requests"
          action={
            <button
              type="button"
              onClick={() => setActiveNav('Quote requests')}
              title="Open all Quote requests"
              aria-label="Open all Quote requests"
              className="w-7 h-7 rounded-full border border-line bg-panel text-mute hover:text-ink hover:bg-page inline-flex items-center justify-center transition-colors text-[14px]"
            >
              ↗
            </button>
          }
        >
          <DataTable
            columns={quoteColumns}
            rows={recentQuotes}
            getRowKey={(row) => row.id}
            onRowClick={(row) => openDetail(`Quote ${row.id}`, row, { dataset: 'quotes' })}
          />
        </Card>
      </div>
    </div>
  );
}
