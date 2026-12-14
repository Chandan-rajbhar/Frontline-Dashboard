import { useEffect, useState, type FormEvent } from 'react';
import { getHeaderStatusBadge, ModuleDrawerBody } from '@/components/DrawerViews';
import { StatusChip } from '@/components/StatusChip';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PortalContainerProvider } from '@/components/ui/portal-container';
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
import { CATEGORIES, CUSTOM_ORDER_STAGES, QUOTE_STATUS_CYCLE } from '@/types';

function humanizeKey(key: string): string {
  if (key.toLowerCase() === 'id') return 'ID';
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());
}

function getSelectOptions(dataset: DatasetKey | undefined, key: string): readonly string[] | null {
  if (key === 'category' || key === 'product' || key === 'productType') {
    return CATEGORIES;
  }
  if (key === 'catalogType') return ['Shop', 'Custom', 'Swag'];
  if (key === 'stage') return CUSTOM_ORDER_STAGES;
  if (key === 'payment') return ['Paid', 'Pending', 'Refunded'];
  if (key === 'fulfillment') return ['Delivered', 'Shipped', 'Processing', 'Cancelled'];
  if (key === 'subscribed') return ['Subscribed', 'Unsubscribed'];
  if (key === 'featured') return ['Yes', 'No'];
  if (key === 'status') {
    switch (dataset) {
      case 'quotes':
        return QUOTE_STATUS_CYCLE;
      case 'products':
      case 'faqs':
      case 'blogs':
        return ['Published', 'Draft'];
      case 'testimonials':
        return ['Approved', 'Pending'];
      case 'marketing':
        return ['Active', 'Draft', 'Closed'];
      case 'inbox':
        return ['New', 'Replied', 'Closed'];
    }
  }
  return null;
}

const LONG_TEXT_KEYS = new Set([
  'review',
  'notes',
  'detail',
  'items',
  'answer',
  'excerpt',
  'content',
]);
const FULL_WIDTH_KEYS = new Set([
  ...LONG_TEXT_KEYS,
  'title',
  'question',
  'subject',
  'url',
]);
const NUMERIC_KEYS = new Set([
  'regularPrice',
  'salePrice',
  'price',
  'total',
  'qty',
  'amount',
  'revisions',
  'order',
  'orders',
  'lifetimeValue',
  'rating',
]);

function DetailEditForm({ detail }: { detail: DetailModalState }) {
  const { setDetailMode, closeDetail, createRecord, updateRecord, showToast } = useDashboard();
  const [draft, setDraft] = useState<Record<string, unknown>>(() => ({ ...detail.row }));
  const isCreate = detail.mode === 'create';

  const editableEntries = Object.entries(detail.row).filter(
    ([key]) =>
      !(detail.dataset === 'products' && key === 'price') &&
      key !== 'quoteFileName' &&
      key !== 'quoteFileSize' &&
      key !== 'quoteFileUrl'
  );

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!detail.dataset) return;

    if (detail.dataset === 'products') {
      const reg = Number(draft.regularPrice);
      if (!String(draft.title ?? '').trim()) {
        showToast('Title cannot be empty.');
        return;
      }
      if (!Number.isFinite(reg) || reg <= 0) {
        showToast('Regular price must be greater than 0.');
        return;
      }
      if (draft.salePrice !== undefined && draft.salePrice !== '') {
        const sale = Number(draft.salePrice);
        if (!Number.isFinite(sale) || sale <= 0 || sale > reg) {
          showToast('Sale price must be greater than 0 and not exceed regular price.');
          return;
        }
      }
    } else if (isCreate) {
      const requiredByDataset: Partial<Record<DatasetKey, { key: string; label: string }>> = {
        quotes: { key: 'contact', label: 'contact name' },
        customOrders: { key: 'customer', label: 'customer' },
        orders: { key: 'customer', label: 'customer' },
        portfolio: { key: 'title', label: 'title' },
        customers: { key: 'name', label: 'name' },
        testimonials: { key: 'customer', label: 'customer' },
        faqs: { key: 'question', label: 'question' },
        blogs: { key: 'title', label: 'title' },
        marketing: { key: 'item', label: 'campaign name' },
        inbox: { key: 'subject', label: 'subject' },
      };
      const req = requiredByDataset[detail.dataset];
      if (req && !String(draft[req.key] ?? '').trim()) {
        showToast(`Please enter a ${req.label}.`);
        return;
      }
    }

    const coerced: Record<string, unknown> = { ...draft };
    for (const [k, v] of Object.entries(coerced)) {
      if (NUMERIC_KEYS.has(k)) {
        if (k === 'salePrice' && (v === '' || v === undefined || v === null)) {
          delete coerced.salePrice;
        } else {
          const num = Number(v);
          coerced[k] = Number.isFinite(num) ? num : 0;
        }
      }
    }

    if (isCreate) {
      const labelCandidate =
        coerced.id ??
        coerced.orderNo ??
        coerced.title ??
        coerced.name ??
        coerced.customer ??
        coerced.item ??
        coerced.subject;
      createRecord(
        detail.dataset,
        coerced,
        labelCandidate ? String(labelCandidate) : undefined
      );
      return;
    }

    updateRecord(detail.dataset, detail.originalRow, coerced, detail.title);
  };

  return (
    <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
        {editableEntries.map(([key]) => {
          const isReadOnlyId = key === 'id' || key === 'orderNo';
          const currentVal = draft[key];
          const options = getSelectOptions(detail.dataset, key);
          const inputId = `drawer-field-${key}`;
          const isFullWidth = FULL_WIDTH_KEYS.has(key);

          return (
            <div key={key} className={isFullWidth ? 'sm:col-span-2' : undefined}>
              <label
                htmlFor={inputId}
                className="block text-[13px] font-semibold text-mute mb-1"
              >
                {humanizeKey(key)}
              </label>

              {isReadOnlyId ? (
                <Input
                  id={inputId}
                  value={String(currentVal ?? '')}
                  disabled
                  className="bg-page text-mute cursor-not-allowed"
                />
              ) : typeof currentVal === 'boolean' ? (
                <Select
                  value={currentVal ? 'true' : 'false'}
                  onValueChange={(val) =>
                    setDraft((prev) => ({
                      ...prev,
                      [key]: val === 'true',
                    }))
                  }
                >
                  <SelectTrigger id={inputId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Yes</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                  </SelectContent>
                </Select>
              ) : options ? (
                <Select
                  value={String(currentVal ?? options[0])}
                  onValueChange={(val) =>
                    setDraft((prev) => ({ ...prev, [key]: val }))
                  }
                >
                  <SelectTrigger id={inputId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : LONG_TEXT_KEYS.has(key) ? (
                <textarea
                  id={inputId}
                  rows={3}
                  value={String(currentVal ?? '')}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  className="w-full rounded-[6px] border border-line bg-panel px-3 py-[7px] text-[14px] text-ink placeholder:text-mute"
                />
              ) : NUMERIC_KEYS.has(key) ? (
                <Input
                  id={inputId}
                  type="number"
                  step={
                    key === 'rating' ||
                    key === 'qty' ||
                    key === 'orders' ||
                    key === 'order' ||
                    key === 'revisions'
                      ? '1'
                      : '0.01'
                  }
                  min={key === 'rating' ? 1 : 0}
                  max={key === 'rating' ? 5 : undefined}
                  value={
                    currentVal === undefined || currentVal === null
                      ? ''
                      : String(currentVal)
                  }
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                />
              ) : (
                <Input
                  id={inputId}
                  value={String(currentVal ?? '')}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="px-5 py-3.5 border-t border-line flex items-center justify-end gap-2 shrink-0 bg-panel">
        <Button
          variant="default"
          onClick={() => (isCreate ? closeDetail() : setDetailMode('view'))}
        >
          Cancel
        </Button>
        <Button type="submit" variant="gold">
          {isCreate ? 'Add record' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

export function DetailDialog() {
  const { detail, closeDetail, setDetailMode, updateRecord, deleteRecord, showToast } =
    useDashboard();
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!dialogEl) return;

    if (detail) {
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    } else if (dialogEl.open) {
      dialogEl.close();
    }
  }, [detail, dialogEl]);

  const statusBadge = detail ? getHeaderStatusBadge(detail) : undefined;

  return (
    <dialog
      ref={setDialogEl}
      className="fc-drawer"
      aria-labelledby="detail-drawer-title"
      onCancel={(e) => {
        e.preventDefault();
        closeDetail();
      }}
      onClick={(e) => {
        if (e.target === dialogEl) {
          closeDetail();
        }
      }}
    >
      <PortalContainerProvider value={dialogEl}>
        {detail && (
          <div className="h-full w-full bg-panel border-l border-line shadow-2xl flex flex-col text-ink">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line bg-navy text-white shrink-0">
              <div className="min-w-0">
                <div className="text-[11.5px] uppercase tracking-[0.08em] text-[#8fa3c4] font-semibold">
                  {detail.mode === 'create'
                    ? 'New record'
                    : detail.mode === 'edit'
                      ? 'Edit record'
                      : 'Record details'}
                </div>
                <h2
                  id="detail-drawer-title"
                  className="font-head text-[20px] font-semibold truncate"
                >
                  {detail.title}
                </h2>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {detail.mode !== 'create' && statusBadge && (
                  <StatusChip status={statusBadge} />
                )}
                <button
                  type="button"
                  onClick={closeDetail}
                  aria-label="Close right sidebar"
                  className="text-[#cfd8e8] hover:text-white text-[22px] leading-none px-2 py-1 rounded-[6px]"
                >
                  ×
                </button>
              </div>
            </div>

            {detail.mode === 'view' ? (
              <>
                <ModuleDrawerBody
                  detail={detail}
                  updateRecord={updateRecord}
                  showToast={showToast}
                />

                <div className="px-5 py-3.5 border-t border-line flex items-center justify-between gap-2 shrink-0 bg-panel">
                  <div>
                    {detail.dataset && (
                      <Button
                        variant="default"
                        onClick={() =>
                          deleteRecord(detail.dataset!, detail.originalRow, detail.title)
                        }
                        className="text-[#a3262a] border-[#fbe5e5] hover:bg-[#fbe5e5]"
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {detail.dataset && (
                      <Button variant="gold" onClick={() => setDetailMode('edit')}>
                        Edit
                      </Button>
                    )}
                    <Button variant="primary" onClick={closeDetail}>
                      Close
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <DetailEditForm
                key={`${detail.mode}-${detail.title}-${detail.dataset ?? ''}`}
                detail={detail}
              />
            )}
          </div>
        )}
      </PortalContainerProvider>
    </dialog>
  );
}
