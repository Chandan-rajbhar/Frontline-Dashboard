import { useEffect, useState, type FormEvent } from 'react';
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
import { useDashboard } from '@/context/DashboardContext';
import { CATEGORIES, type CatalogType, type ProductCategory } from '@/types';

export interface ProductFormProps {
  open: boolean;
  onClose: () => void;
}

export function ProductForm({ open, onClose }: ProductFormProps) {
  const { addProduct, showToast } = useDashboard();
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Challenge Coins');
  const [catalogType, setCatalogType] = useState<CatalogType>('Shop');
  const [size, setSize] = useState('2 inch');
  const [regularPrice, setRegularPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [finish, setFinish] = useState('Antique Silver');

  useEffect(() => {
    if (!dialogEl) return;

    if (open) {
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    } else if (dialogEl.open) {
      dialogEl.close();
    }
  }, [open, dialogEl]);

  const resetForm = () => {
    setTitle('');
    setCategory('Challenge Coins');
    setCatalogType('Shop');
    setSize('2 inch');
    setRegularPrice('');
    setSalePrice('');
    setFinish('Antique Silver');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      showToast('Please enter a product title.');
      return;
    }

    const reg = Number.parseFloat(regularPrice);
    if (!Number.isFinite(reg) || reg <= 0) {
      showToast('Please enter a valid regular price greater than 0.');
      return;
    }

    let parsedSale: number | undefined;
    if (salePrice.trim() !== '') {
      const s = Number.parseFloat(salePrice);
      if (!Number.isFinite(s) || s <= 0 || s > reg) {
        showToast('Sale price must be greater than 0 and not exceed regular price.');
        return;
      }
      parsedSale = s;
    }

    addProduct({
      title: trimmedTitle,
      category,
      catalogType,
      size: size.trim() || '2 inch',
      regularPrice: reg,
      salePrice: parsedSale,
      finish: finish.trim() || 'Antique Silver',
    });

    resetForm();
    onClose();
  };

  return (
    <dialog
      ref={setDialogEl}
      className="fc-drawer"
      aria-labelledby="product-form-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogEl) {
          handleClose();
        }
      }}
    >
      <PortalContainerProvider value={dialogEl}>
        {open && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="h-full w-full bg-panel border-l border-line shadow-2xl flex flex-col text-ink"
        >
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line bg-navy text-white shrink-0">
            <div className="min-w-0">
              <div className="text-[11.5px] uppercase tracking-[0.08em] text-[#8fa3c4] font-semibold">
                Catalog · New item
              </div>
              <h2 id="product-form-title" className="font-head text-[20px] font-semibold truncate">
                Add product
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close add product sidebar"
              className="text-[#cfd8e8] hover:text-white text-[22px] leading-none px-2 py-1 rounded-[6px]"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 grid gap-4 content-start">
            <div>
              <label htmlFor="pf-title" className="block text-[13px] font-semibold text-mute mb-1">
                Title
              </label>
              <Input
                id="pf-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Baltimore K9 Unit 2 inch challenge coin"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pf-category"
                  className="block text-[13px] font-semibold text-mute mb-1"
                >
                  Category
                </label>
                <Select
                  value={category}
                  onValueChange={(val) => setCategory(val as ProductCategory)}
                >
                  <SelectTrigger id="pf-category" className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="pf-size" className="block text-[13px] font-semibold text-mute mb-1">
                  Size
                </label>
                <Input
                  id="pf-size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="2 inch"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pf-regular"
                  className="block text-[13px] font-semibold text-mute mb-1"
                >
                  Regular price ($)
                </label>
                <Input
                  id="pf-regular"
                  type="number"
                  step="0.01"
                  min="0"
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(e.target.value)}
                  placeholder="20.00"
                />
              </div>

              <div>
                <label htmlFor="pf-sale" className="block text-[13px] font-semibold text-mute mb-1">
                  Sale price ($, optional)
                </label>
                <Input
                  id="pf-sale"
                  type="number"
                  step="0.01"
                  min="0"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  placeholder="10.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pf-catalog-type"
                  className="block text-[13px] font-semibold text-mute mb-1"
                >
                  Catalog line
                </label>
                <Select
                  value={catalogType}
                  onValueChange={(val) => setCatalogType(val as CatalogType)}
                >
                  <SelectTrigger id="pf-catalog-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Shop">Shop (Ready-to-Ship)</SelectItem>
                    <SelectItem value="Custom">Custom Services</SelectItem>
                    <SelectItem value="Swag">Swag &amp; Merch</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="pf-finish" className="block text-[13px] font-semibold text-mute mb-1">
                  Finish
                </label>
                <Input
                  id="pf-finish"
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  placeholder="Antique Silver"
                />
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-line flex justify-end gap-2 shrink-0 bg-panel">
            <Button variant="default" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Save draft
            </Button>
          </div>
        </form>
      )}
      </PortalContainerProvider>
    </dialog>
  );
}
