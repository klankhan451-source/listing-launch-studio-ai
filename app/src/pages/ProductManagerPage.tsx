import React, { useState } from 'react';
import { ArrowRight, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createProduct, deleteProduct, updateProduct } from '../services/firestoreService';
import type { AppRoute, Marketplace, ProductInput, ProductProfile } from '../types/studio';

interface ProductManagerPageProps {
  onNavigate: (route: AppRoute) => void;
}

const EMPTY_FORM: ProductInput = {
  name: '',
  category: '',
  marketplace: 'Etsy',
  audience: '',
  format: '',
  features: '',
  price: 9.0,
};

export const ProductManagerPage: React.FC<ProductManagerPageProps> = ({ onNavigate }) => {
  const { user, products, activeProductId, setActiveProductId } = useAuth();
  const [search, setSearch] = useState('');
  const [filterMarketplace, setFilterMarketplace] = useState<'All' | Marketplace>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductProfile | null>(null);
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredProducts = products.filter((p) => {
    const matchesMarket = filterMarketplace === 'All' || p.marketplace === filterMarketplace;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.audience.toLowerCase().includes(q);
    return matchesMarket && matchesQuery;
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: ProductProfile) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      marketplace: product.marketplace,
      audience: product.audience,
      format: product.format,
      features: product.features,
      price: product.price,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.name.trim() || !form.category.trim() || !form.audience.trim() || !form.format.trim() || !form.features.trim()) {
      setError('Please complete all required product fields.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, form);
      } else {
        const newId = await createProduct(user.uid, form);
        setActiveProductId(newId);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Product Manager
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Create and save digital product profiles to power every AI generator across your studio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Product Profile</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, category, or audience..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-lg bg-[#F3F1EC] p-1 self-start">
          {(['All', 'Etsy', 'TPT', 'KDP'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFilterMarketplace(m)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterMarketplace === m
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <h3 className="font-display text-base font-semibold text-slate-900">
            No matching products found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Add a product profile or clear your current search filter.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProducts.map((product) => {
            const isActive = product.id === activeProductId;
            return (
              <article
                key={product.id}
                className={`rounded-xl bg-white border p-6 flex flex-col justify-between transition-colors ${
                  isActive ? 'border-blue-600/60' : 'border-slate-200/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">{product.marketplace}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{product.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-slate-800">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>
                    {isActive && (
                      <span className="text-xs font-semibold text-blue-700 shrink-0">
                        Active
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {product.name}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p>
                      <strong className="text-slate-800">Audience:</strong> {product.audience}
                    </p>
                    <p>
                      <strong className="text-slate-800">Format:</strong> {product.format}
                    </p>
                    <p className="line-clamp-3 leading-relaxed">
                      <strong className="text-slate-800">Features:</strong> {product.features}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDelete(product.id)}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveProductId(product.id);
                      onNavigate('listing-studio');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <span>Open in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Product Profile' : 'Create Product Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Minimalist Weekly Budget & Meal Planner"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Primary Marketplace *
                  </label>
                  <select
                    value={form.marketplace}
                    onChange={(e) =>
                      setForm({ ...form, marketplace: e.target.value as Marketplace })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  >
                    <option value="Etsy">Etsy</option>
                    <option value="TPT">Teachers Pay Teachers (TPT)</option>
                    <option value="KDP">Amazon KDP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100000}
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm font-mono-tabular text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category / Niche *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g., Finance Printables, 2nd Grade ELA"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Format &amp; Specs *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value })}
                    placeholder="e.g., US Letter + A4 PDF + Canva Link"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Target Audience *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={240}
                    value={form.audience}
                    onChange={(e) => setForm({ ...form, audience: e.target.value })}
                    placeholder="Who is buying this product and what problem does it solve?"
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Key Features &amp; Deliverables *
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={2500}
                    value={form.features}
                    onChange={(e) => setForm({ ...form, features: e.target.value })}
                    placeholder="List included pages, templates, answer keys, trim size, or interactive slides..."
                    className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
