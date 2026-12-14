import { useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';
import frontlineShield from '@/assets/frontline-shield.png';
import { StatusChip } from '@/components/StatusChip';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useDashboard,
  type DatasetKey,
  type DetailModalState,
} from '@/context/DashboardContext';
import { cn } from '@/lib/utils';
import {
  CUSTOM_ORDER_STAGES,
  QUOTE_STATUS_CYCLE,
  WEBSITE_STEP_BY_STAGE,
  type CustomOrder,
  type QuoteRequest,
} from '@/types';

type UpdateFn = (
  dataset: DatasetKey,
  originalRow: object,
  updatedRow: Record<string, unknown>,
  label?: string
) => void;

interface ViewProps {
  detail: DetailModalState;
  updateRecord: UpdateFn;
  showToast: (message: string) => void;
}

function formatMoney(val: number): string {
  return `$${val.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(val) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function NextStepCard({
  title = 'Next step',
  description,
  value,
  options,
  ariaLabel,
  onSelect,
  extraButton,
}: {
  title?: string;
  description: string;
  value: string;
  options: readonly { label: string; value: string }[];
  ariaLabel: string;
  onSelect: (nextValue: string) => void;
  extraButton?: { label: string; onClick: () => void };
}) {
  return (
    <div className="mx-5 my-4 rounded-[8px] border border-dashed border-gold bg-[#fdfaf2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[14px] font-semibold text-ink">{title}</div>
        <p className="text-[13px] text-mute mt-0.5">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Select value={value} onValueChange={onSelect}>
          <SelectTrigger
            aria-label={ariaLabel}
            className="w-auto min-w-[155px] bg-gold text-navy font-semibold border border-gold hover:bg-goldlt shadow-sm [&>svg]:text-navy"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="w-auto min-w-[175px]">
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {extraButton && (
          <Button variant="primary" onClick={extraButton.onClick}>
            {extraButton.label}
          </Button>
        )}
      </div>
    </div>
  );
}

function DetailRowList({
  rows,
}: {
  rows: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="divide-y divide-line px-5 py-1">
      {rows.map((row) => (
        <div
          key={row.label}
          className="py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
        >
          <dt className="text-[13px] font-semibold text-mute shrink-0">{row.label}</dt>
          <dd className="text-[14.5px] text-ink sm:text-right break-words">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function getHeaderStatusBadge(detail: DetailModalState): string | undefined {
  const r = detail.row;
  switch (detail.dataset) {
    case 'quotes':
    case 'products':
    case 'testimonials':
    case 'faqs':
    case 'blogs':
    case 'marketing':
    case 'inbox':
      return typeof r.status === 'string' ? r.status : undefined;
    case 'orders':
      return typeof r.fulfillment === 'string' ? r.fulfillment : undefined;
    case 'customOrders':
      return typeof r.stage === 'string' ? r.stage : undefined;
    case 'customers':
      return typeof r.subscribed === 'string' ? r.subscribed : undefined;
    case 'portfolio':
      return String(r.featured ?? 'No') === 'Yes' ? 'Active' : 'Draft';
    default:
      return typeof r.status === 'string' ? r.status : undefined;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function QuoteDrawerView({ detail, updateRecord, showToast }: ViewProps) {
  const { convertQuoteToCustomOrder } = useDashboard();
  const [dragging, setDragging] = useState(false);
  const r = detail.row;
  const status = String(r.status ?? 'New');
  const contact = String(r.contact ?? '');
  const org = String(r.org ?? '');
  const id = String(r.id ?? '');
  const isFundraising = Boolean(r.fundraising);
  const quoteFileName = typeof r.quoteFileName === 'string' ? r.quoteFileName : '';
  const quoteFileSize = typeof r.quoteFileSize === 'string' ? r.quoteFileSize : '';
  const quoteFileUrl = typeof r.quoteFileUrl === 'string' ? r.quoteFileUrl : '';
  const activeIdx = QUOTE_STATUS_CYCLE.indexOf(status as (typeof QUOTE_STATUS_CYCLE)[number]);

  const attachQuoteFile = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateRecord(
      'quotes',
      detail.originalRow,
      {
        ...r,
        quoteFileName: file.name,
        quoteFileSize: formatFileSize(file.size),
        quoteFileUrl: url,
      },
      `Quote ${id}`
    );
    showToast(`Uploaded ${file.name} for ${id}`);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    attachQuoteFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    attachQuoteFile(e.dataTransfer.files?.[0]);
  };

  const removeQuoteFile = () => {
    const cleaned = { ...r };
    delete cleaned.quoteFileName;
    delete cleaned.quoteFileSize;
    delete cleaned.quoteFileUrl;
    updateRecord('quotes', detail.originalRow, cleaned, `Quote ${id}`);
    showToast(`Removed file from ${id}`);
  };

  const quoteDescription =
    status === 'New' || status === 'Contacted'
      ? `Select the next status for ${contact}'s quote (choose Quote Sent to attach a quote file).`
      : status === 'Quote Sent'
        ? `Update ${org}'s quote status once reviewed or approved.`
        : status === 'Won'
          ? `Quote approved by ${org}. Convert to a Custom Order or adjust status.`
          : `Change status for ${id} to reopen or update.`;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center gap-4">
        <div className="fc-silver-coin px-1">
          <span className="text-[20px] leading-none">{String(r.qty ?? '')}</span>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-head text-[19px] font-semibold text-ink leading-snug">
              {String(r.product ?? '')}
            </div>
            {isFundraising && (
              <span className="rounded-[10px] bg-[var(--chip-info-bg)] text-[var(--chip-info-ink)] px-2 py-0.5 text-[11px] font-semibold">
                Fundraising
              </span>
            )}
          </div>
          <div className="text-[13.5px] text-mute mt-0.5">
            {[r.size, r.shape, r.finish].filter(Boolean).map(String).join(', ')}
          </div>
          <div className="text-[13px] font-medium text-ink mt-1">
            Needed by {String(r.neededBy ?? '—')}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2">
        <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-2">
          Quote pipeline
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {QUOTE_STATUS_CYCLE.map((step, idx) => {
            const isCurrent = step === status;
            const isPassed = activeIdx > idx && status !== 'Lost';
            return (
              <div
                key={step}
                className={cn(
                  'rounded-[6px] border px-2 py-1.5 text-center text-[11.5px] font-medium truncate',
                  isCurrent
                    ? 'border-gold bg-navy text-white'
                    : isPassed
                      ? 'border-line bg-page text-ink'
                      : 'border-line bg-panel text-mute'
                )}
                title={step}
              >
                {step}
              </div>
            );
          })}
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Contact', value: contact },
          { label: 'Organization', value: org },
          { label: 'Customer type', value: String(r.customerType ?? '—') },
          { label: 'Purpose', value: String(r.purpose ?? '—') },
          { label: 'Source', value: String(r.source ?? '—') },
        ]}
      />

      <NextStepCard
        description={quoteDescription}
        value={status}
        ariaLabel={`Change status for quote ${id}`}
        options={QUOTE_STATUS_CYCLE.map((s) => ({ label: s, value: s }))}
        onSelect={(next) =>
          updateRecord('quotes', detail.originalRow, { ...r, status: next }, `Quote ${id}`)
        }
        extraButton={
          status === 'Won'
            ? {
                label: 'Create Custom Order',
                onClick: () => convertQuoteToCustomOrder(r as unknown as QuoteRequest),
              }
            : undefined
        }
      />

      {(status === 'Quote Sent' || quoteFileName !== '') && (
        <div className="mx-5 mb-4 rounded-[8px] border border-line bg-page/60 p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div>
              <div className="text-[14px] font-semibold text-ink">
                Quote file upload
              </div>
              <p className="text-[12.5px] text-mute">
                Attach the quote PDF, pricing sheet, or proof sent to {contact}.
              </p>
            </div>
            {quoteFileName && (
              <span className="rounded-[10px] bg-[var(--chip-good-bg)] text-[var(--chip-good-ink)] px-2.5 py-0.5 text-[11.5px] font-semibold shrink-0">
                Attached
              </span>
            )}
          </div>

          {quoteFileName ? (
            <div className="rounded-[8px] border border-line bg-panel p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-[6px] bg-navy text-goldlt flex items-center justify-center shrink-0">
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
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-ink truncate">
                    {quoteFileName}
                  </div>
                  <div className="text-[12px] text-mute">
                    {quoteFileSize || 'Ready'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {quoteFileUrl && (
                  <a
                    href={quoteFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[6px] border border-line bg-panel px-2.5 py-1 text-[12.5px] font-medium text-ink hover:bg-page"
                  >
                    View
                  </a>
                )}
                <label className="cursor-pointer rounded-[6px] border border-line bg-panel px-2.5 py-1 text-[12.5px] font-medium text-ink hover:bg-page">
                  Replace
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={removeQuoteFile}
                  className="rounded-[6px] border border-[#fbe5e5] bg-panel px-2.5 py-1 text-[12.5px] font-medium text-[#a3262a] hover:bg-[#fbe5e5]"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                'flex flex-col items-center justify-center gap-2 rounded-[8px] border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors',
                dragging
                  ? 'border-gold bg-[#fdfaf2]'
                  : 'border-line bg-panel hover:border-gold/70 hover:bg-[#fdfaf2]/60'
              )}
            >
              <div className="w-10 h-10 rounded-full bg-page border border-line flex items-center justify-center text-navy">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div>
                <div className="text-[13.5px] font-semibold text-ink">
                  Click to upload or drag &amp; drop quote file
                </div>
                <div className="text-[12px] text-mute mt-0.5">
                  PDF, DOCX, PNG, or JPG
                </div>
              </div>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}

function ProductDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const id = String(r.id ?? '');
  const status = String(r.status ?? 'Draft');
  const regularPrice = Number(r.regularPrice ?? 0);
  const salePrice = r.salePrice !== undefined ? Number(r.salePrice) : undefined;
  const activePrice = salePrice ?? regularPrice;
  const discountPct =
    salePrice !== undefined && regularPrice > 0
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-start gap-4">
        <div className="fc-silver-coin px-1">
          <span className="text-[17px] leading-none">{formatMoney(activePrice)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute">
            SKU #{id} · {String(r.catalogType ?? 'Shop')} · {String(r.category ?? '')}
          </div>
          <div className="font-head text-[19px] font-semibold text-ink leading-snug mt-0.5">
            {String(r.title ?? '')}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="font-head text-[20px] font-bold text-ink tabular-nums">
              {formatMoney(activePrice)}
            </span>
            {salePrice !== undefined && (
              <>
                <span className="line-through text-[13.5px] text-mute tabular-nums">
                  {formatMoney(regularPrice)}
                </span>
                <span className="rounded-[10px] bg-[var(--chip-good-bg)] text-[var(--chip-good-ink)] px-2 py-0.5 text-[11.5px] font-semibold">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2 grid grid-cols-2 gap-2.5">
        <div className="rounded-[8px] border border-line bg-page/50 p-3">
          <div className="text-[12px] text-mute">Size</div>
          <div className="font-semibold text-[14.5px] text-ink mt-0.5">
            {String(r.size ?? '—')}
          </div>
        </div>
        <div className="rounded-[8px] border border-line bg-page/50 p-3">
          <div className="text-[12px] text-mute">Finish</div>
          <div className="font-semibold text-[14.5px] text-ink mt-0.5">
            {String(r.finish ?? '—')}
          </div>
        </div>
        <div className="rounded-[8px] border border-line bg-page/50 p-3">
          <div className="text-[12px] text-mute">Category</div>
          <div className="font-semibold text-[14.5px] text-ink mt-0.5">
            {String(r.category ?? '—')}
          </div>
        </div>
        <div className="rounded-[8px] border border-line bg-page/50 p-3">
          <div className="text-[12px] text-mute">Catalog status</div>
          <div className="mt-1">
            <StatusChip status={status} />
          </div>
        </div>
      </div>

      <NextStepCard
        description={
          status === 'Draft'
            ? `Choose Published to list #${id} live on the Frontline shop.`
            : `Switch #${id} between Published and Draft.`
        }
        value={status}
        ariaLabel={`Change status for product ${id}`}
        options={[
          { label: 'Published', value: 'Published' },
          { label: 'Draft', value: 'Draft' },
        ]}
        onSelect={(next) =>
          updateRecord('products', detail.originalRow, { ...r, status: next }, `Product #${id}`)
        }
      />
    </div>
  );
}

function OrderDrawerView({ detail, updateRecord, showToast }: ViewProps) {
  const r = detail.row;
  const orderNo = String(r.orderNo ?? '');
  const fulfillment = String(r.fulfillment ?? 'Processing');
  const payment = String(r.payment ?? 'Paid');
  const tracking = String(r.tracking ?? '—');
  const total = Number(r.total ?? 0);
  const steps = ['Processing', 'Shipped', 'Delivered'] as const;
  const stepIdx = steps.indexOf(fulfillment as (typeof steps)[number]);

  const copyTracking = () => {
    if (navigator.clipboard && tracking !== '—') {
      void navigator.clipboard.writeText(tracking);
    }
    showToast(`Copied tracking: ${tracking}`);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-[12.5px] text-mute">Customer</div>
          <div className="font-head text-[20px] font-semibold text-ink">
            {String(r.customer ?? '')}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <StatusChip status={payment} />
            <span className="text-[13px] text-mute">Ordered {String(r.date ?? '—')}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[12px] uppercase tracking-[0.06em] text-mute font-semibold">
            Order total
          </div>
          <div className="font-head text-[28px] font-bold text-navy leading-tight tabular-nums">
            {formatMoney(total)}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2">
        <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-2">
          Fulfillment progress
        </div>
        {fulfillment === 'Cancelled' ? (
          <div className="rounded-[6px] bg-[var(--chip-bad-bg)] text-[var(--chip-bad-ink)] px-3 py-2 text-[13px] font-medium">
            Order cancelled · Payment {payment.toLowerCase()}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {steps.map((s, idx) => {
              const active = stepIdx >= idx;
              return (
                <div
                  key={s}
                  className={cn(
                    'rounded-[6px] border px-2.5 py-2 text-center text-[12.5px] font-semibold',
                    s === fulfillment
                      ? 'bg-navy text-white border-gold'
                      : active
                        ? 'bg-[var(--chip-good-bg)] text-[var(--chip-good-ink)] border-line'
                        : 'bg-panel text-mute border-line'
                  )}
                >
                  {s}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-5 py-3">
        <div className="rounded-[8px] border border-line bg-page/50 p-3.5">
          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-1">
            Line items
          </div>
          <div className="text-[14px] text-ink leading-relaxed">{String(r.items ?? '—')}</div>
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Ship to', value: String(r.shipTo ?? '—') },
          {
            label: 'Tracking',
            value: (
              <span className="inline-flex items-center gap-2 font-mono text-[13px]">
                <span>{tracking}</span>
                {tracking !== '—' && (
                  <button
                    type="button"
                    onClick={copyTracking}
                    className="font-sans text-[12px] font-medium text-navy underline underline-offset-2 hover:text-gold"
                  >
                    Copy
                  </button>
                )}
              </span>
            ),
          },
        ]}
      />

      <NextStepCard
        description={`Select fulfillment status for ${orderNo}.`}
        value={fulfillment}
        ariaLabel={`Change fulfillment for order ${orderNo}`}
        options={[
          { label: 'Processing', value: 'Processing' },
          { label: 'Shipped', value: 'Shipped' },
          { label: 'Delivered', value: 'Delivered' },
          { label: 'Cancelled', value: 'Cancelled' },
        ]}
        onSelect={(next) =>
          updateRecord('orders', detail.originalRow, { ...r, fulfillment: next }, `Order ${orderNo}`)
        }
        extraButton={{
          label: 'Send receipt',
          onClick: () => showToast(`Receipt sent for ${orderNo}`),
        }}
      />
    </div>
  );
}

function CustomOrderDrawerView({ detail, updateRecord }: ViewProps) {
  const { publishOrderToPortfolio } = useDashboard();
  const r = detail.row;
  const id = String(r.id ?? '');
  const stage = String(r.stage ?? 'Idea Received') as (typeof CUSTOM_ORDER_STAGES)[number];
  const stageIdx = CUSTOM_ORDER_STAGES.indexOf(stage);
  const nextStage =
    stageIdx >= 0 && stageIdx < CUSTOM_ORDER_STAGES.length - 1
      ? CUSTOM_ORDER_STAGES[stageIdx + 1]
      : null;
  const amount = Number(r.amount ?? 0);
  const isRush = Boolean(r.rush);
  const websiteStep = WEBSITE_STEP_BY_STAGE[stage];

  return (
    <div className="flex-1 overflow-y-auto">
      {isRush && (
        <div className="bg-[var(--chip-bad-bg)] text-[var(--chip-bad-ink)] px-5 py-2 text-[13px] font-semibold border-b border-line">
          Rush Priority Job · Due {String(r.neededBy ?? '—')}
        </div>
      )}

      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute">
            {websiteStep} · {String(r.product ?? '')} ×{String(r.qty ?? 0)}
          </div>
          <div className="font-head text-[20px] font-semibold text-ink mt-0.5">
            {String(r.customer ?? '')}
          </div>
          <div className="text-[13px] text-mute mt-0.5">
            Assigned to {String(r.designer ?? '—')} · {String(r.revisions ?? 0)} free revisions
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[12px] text-mute">Job value</div>
          <div className="font-head text-[24px] font-bold text-navy tabular-nums">
            {formatMoney(amount)}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2">
        <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-2">
          Production stages
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {CUSTOM_ORDER_STAGES.map((s, idx) => {
            const isCurrent = s === stage;
            const isDone = idx < stageIdx;
            return (
              <div
                key={s}
                className={cn(
                  'rounded-[6px] border px-2 py-1.5 text-[11.5px] font-medium flex items-center gap-1.5',
                  isCurrent
                    ? 'bg-navy text-white border-gold'
                    : isDone
                      ? 'bg-[var(--chip-good-bg)] text-[var(--chip-good-ink)] border-line'
                      : 'bg-panel text-mute border-line'
                )}
              >
                <span aria-hidden="true">{isDone ? '✓' : isCurrent ? '●' : '○'}</span>
                <span className="truncate">{s}</span>
              </div>
            );
          })}
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Finish', value: String(r.finish ?? '—') },
          { label: 'Due date', value: String(r.neededBy ?? '—') },
          { label: 'Mold fee', value: '$0 (Never charged)' },
          { label: 'Production notes', value: String(r.notes ?? '—') },
        ]}
      />

      <NextStepCard
        description={
          nextStage
            ? `Select production stage for ${id} (${String(r.customer ?? '')}).`
            : `${id} is delivered. Showcase the finished piece in Portfolio.`
        }
        value={stage}
        ariaLabel={`Change stage for custom order ${id}`}
        options={CUSTOM_ORDER_STAGES.map((s) => ({ label: s, value: s }))}
        onSelect={(next) =>
          updateRecord('customOrders', detail.originalRow, { ...r, stage: next }, `Custom Order ${id}`)
        }
        extraButton={
          !nextStage
            ? {
                label: 'Add to Portfolio',
                onClick: () => publishOrderToPortfolio(r as unknown as CustomOrder),
              }
            : undefined
        }
      />
    </div>
  );
}

function PortfolioDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const title = String(r.title ?? '');
  const featured = String(r.featured ?? 'No');

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="m-5 rounded-[10px] bg-gradient-to-br from-navy to-navy3 p-5 text-white border border-gold/50 flex items-center gap-4">
        <img
          src={frontlineShield}
          alt="Frontline showcase badge"
          className="w-12 h-14 object-contain shrink-0"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="rounded-full bg-gold text-navy px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              Slot #{String(r.order ?? 1)}
            </span>
            <span className="text-[12px] text-[#cfd8e8]">
              {featured === 'Yes' ? 'Featured on Homepage' : 'Standard Gallery'}
            </span>
          </div>
          <div className="font-head text-[19px] font-semibold leading-snug">{title}</div>
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Product type', value: String(r.productType ?? '—') },
          { label: 'Customer type', value: String(r.customerType ?? '—') },
          { label: 'Featured status', value: featured },
          { label: 'Display order', value: `#${String(r.order ?? 1)}` },
        ]}
      />

      <NextStepCard
        description="Choose gallery visibility on the Frontline website."
        value={featured}
        ariaLabel={`Change featured status for ${title}`}
        options={[
          { label: 'Featured (Yes)', value: 'Yes' },
          { label: 'Standard (No)', value: 'No' },
        ]}
        onSelect={(next) =>
          updateRecord('portfolio', detail.originalRow, { ...r, featured: next }, title)
        }
      />
    </div>
  );
}

function CustomerDrawerView({ detail, updateRecord, showToast }: ViewProps) {
  const r = detail.row;
  const name = String(r.name ?? '');
  const orders = Number(r.orders ?? 0);
  const ltv = Number(r.lifetimeValue ?? 0);
  const avgOrder = orders > 0 ? ltv / orders : 0;
  const subscribed = String(r.subscribed ?? 'Subscribed');

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-full bg-navy text-goldlt font-head text-[18px] font-bold flex items-center justify-center border-2 border-gold shrink-0">
          {getInitials(name)}
        </div>
        <div className="min-w-0">
          <div className="font-head text-[20px] font-semibold text-ink truncate">{name}</div>
          <div className="text-[13.5px] text-mute">
            {String(r.type ?? '—')} · Acquired via {String(r.source ?? '—')}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2 grid grid-cols-3 gap-2.5">
        <div className="rounded-[8px] border border-line bg-page/50 p-3 text-center">
          <div className="text-[11.5px] text-mute uppercase font-semibold">Orders</div>
          <div className="font-head text-[22px] font-bold text-ink tabular-nums mt-0.5">
            {orders}
          </div>
        </div>
        <div className="rounded-[8px] border border-line bg-page/50 p-3 text-center">
          <div className="text-[11.5px] text-mute uppercase font-semibold">Lifetime</div>
          <div className="font-head text-[22px] font-bold text-navy tabular-nums mt-0.5">
            {formatMoney(ltv)}
          </div>
        </div>
        <div className="rounded-[8px] border border-line bg-page/50 p-3 text-center">
          <div className="text-[11.5px] text-mute uppercase font-semibold">Avg order</div>
          <div className="font-head text-[22px] font-bold text-ink tabular-nums mt-0.5">
            {formatMoney(Math.round(avgOrder))}
          </div>
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Last activity', value: String(r.lastActivity ?? '—') },
          { label: 'Lead source', value: String(r.source ?? '—') },
          { label: 'Newsletter', value: <StatusChip status={subscribed} /> },
        ]}
      />

      <NextStepCard
        description={`Manage newsletter subscription status for ${name}.`}
        value={subscribed}
        ariaLabel={`Change subscription for ${name}`}
        options={[
          { label: 'Subscribed', value: 'Subscribed' },
          { label: 'Unsubscribed', value: 'Unsubscribed' },
        ]}
        onSelect={(next) =>
          updateRecord('customers', detail.originalRow, { ...r, subscribed: next }, name)
        }
        extraButton={{
          label: 'Log outreach',
          onClick: () => showToast(`Outreach logged for ${name}`),
        }}
      />
    </div>
  );
}

function TestimonialDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const customer = String(r.customer ?? '');
  const status = String(r.status ?? 'Pending');
  const featured = String(r.featured ?? 'No');
  const rating = Math.max(1, Math.min(5, Math.round(Number(r.rating ?? 5))));

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-gold text-[22px] leading-none tracking-wider">
            {'★'.repeat(rating)}
            {'☆'.repeat(5 - rating)}
          </div>
          <div className="text-[12.5px] text-mute mt-1">{rating}.0 out of 5.0 stars</div>
        </div>
        <span className="rounded-full border border-line bg-panel px-3 py-1 text-[12px] font-semibold text-ink">
          {featured === 'Yes' ? 'Featured Review' : 'Standard Review'}
        </span>
      </div>

      <div className="p-5">
        <blockquote className="border-l-4 border-gold bg-[#fdfaf2] rounded-r-[8px] p-4 text-[15px] text-ink italic leading-relaxed">
          “{String(r.review ?? '')}”
          <footer className="not-italic text-[13px] font-semibold text-navy mt-2.5">
            — {customer}, {String(r.organization ?? '')}
          </footer>
        </blockquote>
      </div>

      <DetailRowList
        rows={[
          { label: 'Organization', value: String(r.organization ?? '—') },
          { label: 'Approval status', value: <StatusChip status={status} /> },
          { label: 'Featured on site', value: featured },
        ]}
      />

      <NextStepCard
        description={`Select approval status for ${customer}'s testimonial.`}
        value={status}
        ariaLabel={`Change approval status for ${customer}`}
        options={[
          { label: 'Approved', value: 'Approved' },
          { label: 'Pending', value: 'Pending' },
        ]}
        onSelect={(next) =>
          updateRecord('testimonials', detail.originalRow, { ...r, status: next }, customer)
        }
        extraButton={{
          label: featured === 'Yes' ? 'Unfeature' : 'Feature review',
          onClick: () =>
            updateRecord(
              'testimonials',
              detail.originalRow,
              { ...r, featured: featured === 'Yes' ? 'No' : 'Yes' },
              customer
            ),
        }}
      />
    </div>
  );
}

function FaqDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const question = String(r.question ?? '');
  const status = String(r.status ?? 'Published');

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-5">
        <div className="rounded-[8px] border border-line bg-page/60 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-[6px] bg-navy text-white px-2 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide">
              FAQ
            </span>
            <span className="text-[12.5px] font-medium text-mute">
              {String(r.category ?? '')}
            </span>
          </div>
          <h3 className="font-head text-[20px] font-semibold text-ink leading-snug">
            {question}
          </h3>
          {typeof r.answer === 'string' && r.answer.trim() !== '' && (
            <p className="text-[14px] text-ink/90 mt-3 pt-3 border-t border-line leading-relaxed">
              {r.answer}
            </p>
          )}
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Category', value: String(r.category ?? '—') },
          { label: 'Publication state', value: <StatusChip status={status} /> },
        ]}
      />

      <NextStepCard
        description="Choose publication status for this FAQ."
        value={status}
        ariaLabel={`Change status for FAQ: ${question}`}
        options={[
          { label: 'Published', value: 'Published' },
          { label: 'Draft', value: 'Draft' },
        ]}
        onSelect={(next) =>
          updateRecord('faqs', detail.originalRow, { ...r, status: next }, question)
        }
      />
    </div>
  );
}

function BlogDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const title = String(r.title ?? '');
  const status = String(r.status ?? 'Published');
  const url = typeof r.url === 'string' ? r.url : '';
  const contentText = typeof r.content === 'string' ? r.content : '';

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-5">
        <div className="rounded-[8px] border border-line bg-page/60 p-4">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="rounded-[6px] bg-gold text-navy px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wide">
              Blog
            </span>
            <span className="text-[12.5px] font-medium text-mute">
              {String(r.category ?? '')}
            </span>
          </div>
          <h3 className="font-head text-[20px] font-semibold text-ink leading-snug">
            {title}
          </h3>
          <div className="text-[12.5px] text-mute mt-1.5">
            By {String(r.author ?? 'Frontline Coins USA')} · {String(r.publishedDate ?? '—')}
          </div>
          {typeof r.excerpt === 'string' && r.excerpt.trim() !== '' && (
            <p className="text-[14px] font-medium text-ink mt-3 pt-3 border-t border-line leading-relaxed">
              {r.excerpt}
            </p>
          )}
          {contentText.trim() !== '' && (
            <div className="text-[13.5px] text-ink/90 mt-2.5 whitespace-pre-line leading-relaxed">
              {contentText}
            </div>
          )}
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Author', value: String(r.author ?? '—') },
          { label: 'Published', value: String(r.publishedDate ?? '—') },
          { label: 'Category', value: String(r.category ?? '—') },
          {
            label: 'Article URL',
            value: url ? (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="text-navy underline underline-offset-2 hover:text-gold break-all"
              >
                Open on frontlinecoinsusa.com
              </a>
            ) : (
              '—'
            ),
          },
          { label: 'Status', value: <StatusChip status={status} /> },
        ]}
      />

      <NextStepCard
        description="Choose publication status for this blog article."
        value={status}
        ariaLabel={`Change status for blog: ${title}`}
        options={[
          { label: 'Published', value: 'Published' },
          { label: 'Draft', value: 'Draft' },
        ]}
        onSelect={(next) =>
          updateRecord('blogs', detail.originalRow, { ...r, status: next }, title)
        }
      />
    </div>
  );
}

function MarketingDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const item = String(r.item ?? '');
  const status = String(r.status ?? 'Draft');

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={cn(
              'w-2.5 h-2.5 rounded-full',
              status === 'Active'
                ? 'bg-[#1f7a4d]'
                : status === 'Draft'
                  ? 'bg-[#c9a227]'
                  : 'bg-mute'
            )}
          />
          <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute">
            {status} Campaign
          </span>
        </div>
        <div className="font-head text-[20px] font-semibold text-ink leading-snug">
          {item}
        </div>
      </div>

      <div className="p-5">
        <div className="rounded-[8px] border border-line bg-page/50 p-4">
          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-1">
            Offer & audience brief
          </div>
          <p className="text-[14.5px] text-ink leading-relaxed">{String(r.detail ?? '—')}</p>
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Campaign name', value: item },
          { label: 'Current status', value: <StatusChip status={status} /> },
        ]}
      />

      <NextStepCard
        description={`Select campaign status for "${item}".`}
        value={status}
        ariaLabel={`Change status for ${item}`}
        options={[
          { label: 'Active', value: 'Active' },
          { label: 'Draft', value: 'Draft' },
          { label: 'Closed', value: 'Closed' },
        ]}
        onSelect={(next) =>
          updateRecord('marketing', detail.originalRow, { ...r, status: next }, item)
        }
      />
    </div>
  );
}

function InboxDrawerView({ detail, updateRecord }: ViewProps) {
  const r = detail.row;
  const name = String(r.name ?? '');
  const email = String(r.email ?? '');
  const subject = String(r.subject ?? '');
  const status = String(r.status ?? 'New');

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="bg-page/70 border-b border-line px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-navy text-white font-head text-[16px] font-bold flex items-center justify-center shrink-0">
            {getInitials(name)}
          </div>
          <div className="min-w-0">
            <div className="font-head text-[18px] font-semibold text-ink truncate">{name}</div>
            <a
              href={`mailto:${email}`}
              className="text-[13px] text-navy underline underline-offset-2 hover:text-gold break-all"
            >
              {email}
            </a>
          </div>
        </div>
        <span className="rounded-[6px] border border-line bg-panel px-2.5 py-1 text-[12px] font-medium text-ink shrink-0">
          {String(r.assignee ?? 'Support Desk')}
        </span>
      </div>

      <div className="p-5">
        <div className="rounded-[8px] border border-line bg-page/50 p-4">
          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-mute mb-1">
            Message subject
          </div>
          <div className="text-[15.5px] font-semibold text-ink leading-snug">{subject}</div>
        </div>
      </div>

      <DetailRowList
        rows={[
          { label: 'Sender', value: name },
          { label: 'Reply email', value: email },
          { label: 'Assignee', value: String(r.assignee ?? '—') },
          { label: 'Ticket status', value: <StatusChip status={status} /> },
        ]}
      />

      <NextStepCard
        description={`Update ticket status for ${name}'s inquiry.`}
        value={status}
        ariaLabel={`Change ticket status for ${subject}`}
        options={[
          { label: 'New', value: 'New' },
          { label: 'Replied', value: 'Replied' },
          { label: 'Closed', value: 'Closed' },
        ]}
        onSelect={(next) =>
          updateRecord('inbox', detail.originalRow, { ...r, status: next }, subject)
        }
      />
    </div>
  );
}

export function ModuleDrawerBody({ detail, updateRecord, showToast }: ViewProps) {
  switch (detail.dataset) {
    case 'quotes':
      return <QuoteDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    case 'products':
      return <ProductDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    case 'orders':
      return <OrderDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    case 'customOrders':
      return (
        <CustomOrderDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />
      );
    case 'portfolio':
      return (
        <PortfolioDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />
      );
    case 'customers':
      return (
        <CustomerDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />
      );
    case 'testimonials':
      return (
        <TestimonialDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />
      );
    case 'faqs':
      return <FaqDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    case 'blogs':
      return <BlogDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    case 'marketing':
      return (
        <MarketingDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />
      );
    case 'inbox':
      return <InboxDrawerView detail={detail} updateRecord={updateRecord} showToast={showToast} />;
    default:
      return (
        <div className="flex-1 overflow-y-auto">
          <DetailRowList
            rows={Object.entries(detail.row).map(([k, v]) => ({
              label: k,
              value: String(v ?? '—'),
            }))}
          />
        </div>
      );
  }
}
