import React, { useState } from 'react';
import { Archive, Download, Edit3, Save, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { deleteContentItem, updateContentItem } from '../services/firestoreService';
import { CopyButton } from '../components/ui/CopyButton';
import type { ContentItem, ContentType, Marketplace } from '../types/studio';

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatItemForTxt(item: ContentItem): string {
  return [
    `TITLE: ${item.title}`,
    `PRODUCT: ${item.productName}`,
    `MARKETPLACE: ${item.marketplace}`,
    `TYPE: ${item.type}`,
    item.tags.length > 0 ? `TAGS: ${item.tags.join(', ')}` : '',
    '',
    '------------------------------------------------------------',
    item.body,
    '------------------------------------------------------------',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

export const ContentLibraryPage: React.FC = () => {
  const { contentItems } = useAuth();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ContentType>('all');
  const [marketFilter, setMarketFilter] = useState<'All' | Marketplace>('All');
  const [selectedId, setSelectedId] = useState<string>('');
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editTags, setEditTags] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = contentItems.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (marketFilter !== 'All' && item.marketplace !== marketFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.productName.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q)
    );
  });

  const activeItem =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const startEditing = (item: ContentItem) => {
    setSelectedId(item.id);
    setEditTitle(item.title);
    setEditBody(item.body);
    setEditTags(item.tags.join(', '));
    setError(null);
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!activeItem) return;
    if (!editTitle.trim() || !editBody.trim()) {
      setError('Title and content body cannot be empty.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const parsedTags = editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
      await updateContentItem(activeItem.id, {
        title: editTitle.trim(),
        body: editBody.trim(),
        tags: parsedTags,
        marketplace: activeItem.marketplace,
        productName: activeItem.productName,
      });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContentItem(id);
      if (selectedId === id) {
        setSelectedId('');
        setEditing(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete item.');
    }
  };

  const handleExportAll = () => {
    if (filtered.length === 0) return;
    const bundle = filtered.map(formatItemForTxt).join('\n\n\n');
    downloadTextFile('listing-launch-studio-export.txt', bundle);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Content Library
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Edit saved listings, social campaigns, image shot lists, and export clean TXT files.
          </p>
        </div>

        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={handleExportAll}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-blue-700" />
          <span>Export Filtered TXT ({filtered.length})</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved content..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap rounded-lg bg-[#F3F1EC] p-1">
            {(
              [
                ['all', 'All Types'],
                ['listing', 'Listings'],
                ['social', 'Social'],
                ['image_plan', 'Image Plans'],
                ['quality_check', 'Audits'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg bg-[#F3F1EC] p-1">
            {(['All', 'Etsy', 'TPT', 'KDP'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMarketFilter(m)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  marketFilter === m
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <Archive className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            No saved content matches your filter
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Generate assets in Listing Studio, Social Studio, or Image Planner and save them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Item List */}
          <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100">
            {filtered.map((item) => {
              const selected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setEditing(false);
                    setError(null);
                  }}
                  className={`w-full p-4 text-left transition-colors ${
                    selected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{item.marketplace}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.type.replace('_', ' ')}</span>
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900 line-clamp-1">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 truncate">{item.productName}</p>
                </button>
              );
            })}
          </div>

          {/* Inspector / Editor */}
          {activeItem && (
            <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200/80 p-6 space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </div>
              )}

              {editing ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Edit Saved Content
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
                    <input
                      type="text"
                      maxLength={200}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Body Content
                    </label>
                    <textarea
                      rows={14}
                      maxLength={25000}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] p-3 text-sm text-slate-800 leading-relaxed focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveEdit()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">
                          {activeItem.marketplace}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{activeItem.productName}</span>
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {activeItem.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <CopyButton text={formatItemForTxt(activeItem)} label="Copy" />
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${activeItem.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
                            formatItemForTxt(activeItem),
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" />
                        <span>TXT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(activeItem)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-slate-500" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(activeItem.id)}
                        aria-label="Delete saved content"
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-red-600 hover:border-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {activeItem.tags.length > 0 && (
                    <div className="text-xs text-slate-600">
                      <span className="font-medium text-slate-800 mr-2">Tags:</span>
                      <span className="font-mono-tabular">{activeItem.tags.join(' / ')}</span>
                    </div>
                  )}

                  <div className="rounded-lg bg-[#FAF9F6] border border-slate-200/70 p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap max-h-[520px] overflow-y-auto">
                    {activeItem.body}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
