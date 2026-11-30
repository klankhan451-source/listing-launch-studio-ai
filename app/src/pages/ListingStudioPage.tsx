import React, { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, FileText, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { saveContentItem } from '../services/firestoreService';
import { requestListingGeneration } from '../services/studioApi';
import { ProductSelectorBar } from '../components/ui/ProductSelectorBar';
import { CopyButton } from '../components/ui/CopyButton';
import type { AppRoute, ListingGenerationResult, Marketplace } from '../types/studio';

interface ListingStudioPageProps {
  onNavigate: (route: AppRoute) => void;
}

const TITLE_LIMITS: Record<Marketplace, number> = {
  Etsy: 140,
  TPT: 80,
  KDP: 200,
};

const TAG_LIMITS: Record<Marketplace, number> = {
  Etsy: 20,
  TPT: 60,
  KDP: 50,
};

export const ListingStudioPage: React.FC<ListingStudioPageProps> = ({ onNavigate }) => {
  const { user, profile, activeProduct } = useAuth();
  const [marketplace, setMarketplace] = useState<Marketplace>(
    activeProduct?.marketplace ?? 'Etsy',
  );
  const [extraNotes, setExtraNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ListingGenerationResult | null>(null);
  const [selectedTitleIdx, setSelectedTitleIdx] = useState(0);
  const [editableDescription, setEditableDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (activeProduct) {
      setMarketplace(activeProduct.marketplace);
    }
  }, [activeProduct?.id]);

  const handleGenerate = async () => {
    if (!activeProduct) return;
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const data = await requestListingGeneration({
        productId: activeProduct.id,
        name: activeProduct.name,
        category: activeProduct.category,
        marketplace,
        audience: activeProduct.audience,
        format: activeProduct.format,
        features: activeProduct.features,
        price: activeProduct.price,
        tonePreference: profile?.tonePreference,
        extraNotes,
      });
      setResult(data);
      setSelectedTitleIdx(0);
      setEditableDescription(data.description);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate listing.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!user || !activeProduct || !result) return;
    setSaving(true);
    setError(null);
    try {
      const formattedBody = [
        'TITLE OPTIONS',
        ...result.titles.map((t, i) => `${i + 1}. ${t}`),
        '',
        'DESCRIPTION',
        editableDescription,
        '',
        'HIGHLIGHTS',
        ...result.highlights.map((h) => `• ${h}`),
        '',
        'SEO NOTES',
        result.seoNotes,
      ].join('\n');

      await saveContentItem(user.uid, {
        productId: activeProduct.id,
        productName: activeProduct.name,
        marketplace,
        type: 'listing',
        title: `${marketplace} Listing — ${activeProduct.name}`,
        body: formattedBody,
        tags: result.tags,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save to Content Library.');
    } finally {
      setSaving(false);
    }
  };

  const titleMax = TITLE_LIMITS[marketplace];
  const tagMax = TAG_LIMITS[marketplace];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Listing Studio
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Generate marketplace-native titles, descriptions, highlights, and compliant tags.
          </p>
        </div>

        <button
          type="button"
          disabled={!activeProduct || loading}
          onClick={() => void handleGenerate()}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating Listing...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              <span>{result ? 'Regenerate Listing' : 'Generate Listing Pack'}</span>
            </>
          )}
        </button>
      </div>

      <ProductSelectorBar
        marketplace={marketplace}
        onMarketplaceChange={setMarketplace}
        onNavigate={onNavigate}
        extraNotes={extraNotes}
        onExtraNotesChange={setExtraNotes}
        extraNotesPlaceholder="e.g., Emphasize back-to-school prep, Canva editability, or gift angle..."
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl bg-white border border-slate-200/80 p-8 space-y-4">
          <div className="h-5 w-48 bg-slate-100 rounded animate-pulse" />
          <div className="h-14 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-40 w-full bg-slate-100 rounded animate-pulse" />
        </div>
      )}

      {!loading && !result && activeProduct && (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <FileText className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Ready to draft your {marketplace} listing
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Click <strong className="text-slate-900">Generate Listing Pack</strong> above to create
            3 SEO titles, a structured description, 5 highlights, and platform tags for{' '}
            {activeProduct.name}.
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-6">
          {/* Save Action Bar */}
          <div className="rounded-xl bg-white border border-slate-200/80 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              <strong className="text-slate-900">Strategy:</strong> {result.seoNotes}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={saving || savedNotice}
                onClick={() => void handleSaveToLibrary()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-70 transition-colors"
              >
                {savedNotice ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Saved to Library</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>{saving ? 'Saving...' : 'Save to Content Library'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Title Options */}
          <section className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  SEO Title Variations
                </h3>
                <p className="text-xs text-slate-500">
                  Target limit for {marketplace}: {titleMax} characters
                </p>
              </div>
              <CopyButton text={result.titles[selectedTitleIdx] ?? ''} label="Copy Selected" />
            </div>

            <div className="space-y-2.5">
              {result.titles.map((title, idx) => {
                const len = title.length;
                const overLimit = len > titleMax;
                const selected = idx === selectedTitleIdx;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedTitleIdx(idx)}
                    className={`cursor-pointer rounded-lg border p-3.5 transition-colors flex items-start justify-between gap-4 ${
                      selected
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-medium text-slate-900 leading-snug">{title}</p>
                    <span
                      className={`font-mono-tabular text-xs shrink-0 ${
                        overLimit ? 'text-amber-700 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {len}/{titleMax}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Description + Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200/80 p-6 flex flex-col">
              <div className="flex items-center justify-between gap-4 mb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Listing Description (Editable)
                </h3>
                <CopyButton text={editableDescription} label="Copy Description" />
              </div>
              <textarea
                rows={14}
                value={editableDescription}
                onChange={(e) => setEditableDescription(e.target.value)}
                className="w-full flex-1 rounded-lg border border-slate-200 bg-[#FAF9F6] p-3.5 text-sm text-slate-800 leading-relaxed focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </section>

            <div className="lg:col-span-5 space-y-6">
              <section className="rounded-xl bg-white border border-slate-200/80 p-6">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Key Highlights
                  </h3>
                  <CopyButton
                    text={result.highlights.map((h) => `• ${h}`).join('\n')}
                    label="Copy Bullets"
                  />
                </div>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {result.highlights.map((item, i) => (
                    <li key={i} className="pb-2.5 border-b border-slate-100 last:border-none last:pb-0">
                      • {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl bg-white border border-slate-200/80 p-6">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Marketplace Tags ({result.tags.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Max {tagMax} characters per tag
                    </p>
                  </div>
                  <CopyButton text={result.tags.join(', ')} label="Copy All Tags" />
                </div>
                <div className="divide-y divide-slate-100">
                  {result.tags.map((tag, i) => {
                    const over = tag.length > tagMax;
                    return (
                      <div key={i} className="py-1.5 flex items-center justify-between gap-3 text-xs">
                        <span className="text-slate-800 font-medium">{tag}</span>
                        <span
                          className={`font-mono-tabular ${
                            over ? 'text-amber-700 font-semibold' : 'text-slate-400'
                          }`}
                        >
                          {tag.length} ch
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
