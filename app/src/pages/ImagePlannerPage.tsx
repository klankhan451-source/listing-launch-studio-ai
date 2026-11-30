import React, { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Camera, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { saveContentItem } from '../services/firestoreService';
import { requestImagePlanGeneration } from '../services/studioApi';
import { ProductSelectorBar } from '../components/ui/ProductSelectorBar';
import { CopyButton } from '../components/ui/CopyButton';
import type { AppRoute, ImagePlanResult, Marketplace } from '../types/studio';

interface ImagePlannerPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ImagePlannerPage: React.FC<ImagePlannerPageProps> = ({ onNavigate }) => {
  const { user, profile, activeProduct } = useAuth();
  const [marketplace, setMarketplace] = useState<Marketplace>(
    activeProduct?.marketplace ?? 'Etsy',
  );
  const [extraNotes, setExtraNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImagePlanResult | null>(null);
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
      const data = await requestImagePlanGeneration({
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate image shot list.');
    } finally {
      setLoading(false);
    }
  };

  const fullTextPlan = result
    ? [
        ...result.slides.map(
          (s) =>
            `Slide ${s.slideNumber} — ${s.role}\nHeadline Text: ${s.headlineText}\nSubheadline: ${s.subheadlineText}\nVisual Composition: ${s.visualComposition}\nCallouts: ${s.calloutDetails}\n`,
        ),
        `Design System Notes: ${result.designNotes}`,
      ].join('\n')
    : '';

  const handleSaveToLibrary = async () => {
    if (!user || !activeProduct || !result) return;
    setSaving(true);
    setError(null);
    try {
      await saveContentItem(user.uid, {
        productId: activeProduct.id,
        productName: activeProduct.name,
        marketplace,
        type: 'image_plan',
        title: `7-Slide Image Shot List — ${activeProduct.name}`,
        body: fullTextPlan,
        tags: [`${marketplace.toLowerCase()} gallery`, 'listing photos', 'shot list'],
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save shot list.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Image Planner
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Plan your 7-slide listing gallery shot list with clear on-image headline overlays.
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
              <span>Planning Shots...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              <span>{result ? 'Regenerate Shot List' : 'Generate 7-Slide Shot List'}</span>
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
        extraNotesPlaceholder="e.g., Warm minimalist linen desk mockups, highlight tablet + print compatibility..."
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-3">
              <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
              <div className="h-6 w-3/4 bg-slate-100 rounded animate-pulse" />
              <div className="h-16 w-full bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {!loading && !result && activeProduct && (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <Camera className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Ready to map your product gallery
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Generate a structured 7-slide image sequence with crisp headline overlays and visual
            mockup instructions for {activeProduct.name}.
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-6">
          <div className="rounded-xl bg-white border border-slate-200/80 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-600 max-w-2xl">
              <strong className="text-slate-900">Visual Direction:</strong> {result.designNotes}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <CopyButton text={fullTextPlan} label="Copy All Slides" />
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
                    <span>{saving ? 'Saving...' : 'Save Shot List'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.slides.map((slide) => (
              <article
                key={slide.slideNumber}
                className="rounded-xl bg-white border border-slate-200/80 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tabular text-xs font-semibold text-blue-700">
                      Slide {String(slide.slideNumber).padStart(2, '0')} · {slide.role}
                    </span>
                    <CopyButton
                      text={`${slide.headlineText}\n${slide.subheadlineText}`}
                      label="Copy Text"
                    />
                  </div>

                  <div className="rounded-lg bg-[#FAF9F6] border border-slate-200/70 p-4">
                    <p className="text-[11px] font-medium text-slate-500">On-Image Headline</p>
                    <p className="mt-1 font-display text-base font-bold text-slate-900">
                      {slide.headlineText}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{slide.subheadlineText}</p>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                    <p>
                      <strong className="text-slate-800">Shot Composition:</strong>{' '}
                      {slide.visualComposition}
                    </p>
                    <p>
                      <strong className="text-slate-800">Callout Elements:</strong>{' '}
                      {slide.calloutDetails}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
