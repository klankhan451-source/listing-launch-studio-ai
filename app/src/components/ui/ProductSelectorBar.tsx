import React from 'react';
import { FolderKanban } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { AppRoute, Marketplace } from '../../types/studio';

interface ProductSelectorBarProps {
  marketplace: Marketplace;
  onMarketplaceChange: (m: Marketplace) => void;
  onNavigate: (route: AppRoute) => void;
  extraNotes?: string;
  onExtraNotesChange?: (val: string) => void;
  extraNotesPlaceholder?: string;
}

const MARKETPLACES: Marketplace[] = ['Etsy', 'TPT', 'KDP'];

export const ProductSelectorBar: React.FC<ProductSelectorBarProps> = ({
  marketplace,
  onMarketplaceChange,
  onNavigate,
  extraNotes,
  onExtraNotesChange,
  extraNotesPlaceholder = 'Optional angle, seasonal keyword, or specific focus...',
}) => {
  const { products, activeProductId, setActiveProductId, activeProduct } = useAuth();

  if (products.length === 0) {
    return (
      <div className="rounded-xl bg-white border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">No saved product profiles yet</h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Create a product profile first so the studio can tailor titles, tags, and campaigns to your deliverables.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <FolderKanban className="h-4 w-4" />
          Create Product Profile
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white border border-slate-200/80 p-5 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-6">
          <label
            htmlFor="studio-product-select"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Active Product Profile
          </label>
          <select
            id="studio-product-select"
            value={activeProduct?.id ?? activeProductId}
            onChange={(e) => {
              const id = e.target.value;
              setActiveProductId(id);
              const found = products.find((p) => p.id === id);
              if (found) onMarketplaceChange(found.marketplace);
            }}
            className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.marketplace} · ${product.price.toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4">
          <span className="block text-xs font-medium text-slate-600 mb-1.5">
            Target Marketplace
          </span>
          <div className="inline-flex w-full rounded-lg bg-[#F3F1EC] p-1">
            {MARKETPLACES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onMarketplaceChange(m)}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  marketplace === m
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m === 'TPT' ? 'TPT' : m}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="w-full lg:w-auto rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {activeProduct && (
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{activeProduct.category}</span>
          <span aria-hidden="true">·</span>
          <span>{activeProduct.format}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-md">{activeProduct.audience}</span>
        </div>
      )}

      {onExtraNotesChange && (
        <div>
          <label
            htmlFor="studio-extra-notes"
            className="block text-xs font-medium text-slate-600 mb-1.5"
          >
            Generation Focus (Optional)
          </label>
          <input
            id="studio-extra-notes"
            type="text"
            maxLength={600}
            value={extraNotes ?? ''}
            onChange={(e) => onExtraNotesChange(e.target.value)}
            placeholder={extraNotesPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>
      )}
    </div>
  );
};
