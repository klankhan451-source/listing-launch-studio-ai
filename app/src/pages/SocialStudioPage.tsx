import React, { useEffect, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Loader2, Megaphone, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { saveContentItem } from '../services/firestoreService';
import { requestSocialGeneration } from '../services/studioApi';
import { ProductSelectorBar } from '../components/ui/ProductSelectorBar';
import { CopyButton } from '../components/ui/CopyButton';
import type { AppRoute, Marketplace, SocialGenerationResult } from '../types/studio';

interface SocialStudioPageProps {
  onNavigate: (route: AppRoute) => void;
}

type SocialChannel = 'all' | 'pinterest' | 'instagram' | 'facebook' | 'email';

export const SocialStudioPage: React.FC<SocialStudioPageProps> = ({ onNavigate }) => {
  const { user, profile, activeProduct } = useAuth();
  const [marketplace, setMarketplace] = useState<Marketplace>(
    activeProduct?.marketplace ?? 'Etsy',
  );
  const [extraNotes, setExtraNotes] = useState('');
  const [channel, setChannel] = useState<SocialChannel>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SocialGenerationResult | null>(null);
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
      const data = await requestSocialGeneration({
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
      setError(err instanceof Error ? err.message : 'Unable to generate social campaign.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!user || !activeProduct || !result) return;
    setSaving(true);
    setError(null);
    try {
      const formatted = [
        'PINTEREST PINS',
        ...result.pinterestPins.map(
          (pin, i) =>
            `Pin ${i + 1}: ${pin.title}\nDescription: ${pin.description}\nAlt Text: ${pin.altText}\n`,
        ),
        'INSTAGRAM CAPTIONS',
        ...result.instagramCaptions.map(
          (ig, i) =>
            `Caption ${i + 1} (${ig.hook}):\n${ig.caption}\nHashtags: ${ig.hashtags.join(' ')}\n`,
        ),
        'FACEBOOK POSTS',
        ...result.facebookPosts.map((fb, i) => `Post ${i + 1} (${fb.angle}):\n${fb.post}\n`),
        'PROMO EMAIL',
        `Subject: ${result.promoEmail.subjectLine}`,
        `Preview: ${result.promoEmail.previewText}`,
        '',
        result.promoEmail.body,
        `CTA: ${result.promoEmail.ctaText}`,
      ].join('\n');

      await saveContentItem(user.uid, {
        productId: activeProduct.id,
        productName: activeProduct.name,
        marketplace,
        type: 'social',
        title: `Social & Email Campaign — ${activeProduct.name}`,
        body: formatted,
        tags: result.instagramCaptions[0]?.hashtags.slice(0, 10) ?? [],
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save campaign.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Social Studio
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Generate Pinterest pins, Instagram captions, Facebook posts, and a launch email.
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
              <span>Generating Campaign...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              <span>{result ? 'Regenerate Campaign' : 'Generate Social Campaign'}</span>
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
        extraNotesPlaceholder="e.g., 20% launch weekend discount, Sunday reset routine, back-to-school prep..."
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
          <div className="h-5 w-44 bg-slate-100 rounded animate-pulse" />
          <div className="h-28 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-28 w-full bg-slate-100 rounded animate-pulse" />
        </div>
      )}

      {!loading && !result && activeProduct && (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <Megaphone className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Ready to build your promotion kit
          </h3>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Generate Pinterest pin copy, Instagram carousel captions, Facebook group posts, and a
            complete launch email for {activeProduct.name}.
          </p>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex flex-wrap rounded-lg bg-[#F3F1EC] p-1">
              {(
                [
                  ['all', 'All Channels'],
                  ['pinterest', 'Pinterest'],
                  ['instagram', 'Instagram'],
                  ['facebook', 'Facebook'],
                  ['email', 'Promo Email'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChannel(key)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    channel === key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={saving || savedNotice}
              onClick={() => void handleSaveToLibrary()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-70 transition-colors self-start sm:self-auto"
            >
              {savedNotice ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Saved to Library</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Campaign to Library'}</span>
                </>
              )}
            </button>
          </div>

          {(channel === 'all' || channel === 'pinterest') && (
            <section className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Pinterest Pins ({result.pinterestPins.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.pinterestPins.map((pin, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <p className="text-xs text-slate-500">Pin {idx + 1}</p>
                      <h4 className="font-display text-sm font-bold text-slate-900">{pin.title}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{pin.description}</p>
                      <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                        <strong className="text-slate-700">Alt text:</strong> {pin.altText}
                      </p>
                    </div>
                    <CopyButton
                      text={`${pin.title}\n\n${pin.description}\n\nAlt text: ${pin.altText}`}
                      label="Copy Pin"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {(channel === 'all' || channel === 'instagram') && (
            <section className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Instagram Captions ({result.instagramCaptions.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.instagramCaptions.map((ig, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <p className="text-xs text-blue-700 font-medium">{ig.hook}</p>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {ig.caption}
                      </p>
                      <p className="text-xs font-mono-tabular text-slate-500 pt-2 border-t border-slate-100">
                        {ig.hashtags.join(' ')}
                      </p>
                    </div>
                    <CopyButton
                      text={`${ig.caption}\n\n${ig.hashtags.join(' ')}`}
                      label="Copy Caption"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {(channel === 'all' || channel === 'facebook') && (
            <section className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Facebook Posts ({result.facebookPosts.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.facebookPosts.map((fb, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-500">{fb.angle}</p>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {fb.post}
                      </p>
                    </div>
                    <CopyButton text={fb.post} label="Copy Post" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {(channel === 'all' || channel === 'email') && (
            <section className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Launch Promo Email
                </h3>
                <CopyButton
                  text={`Subject: ${result.promoEmail.subjectLine}\nPreview: ${result.promoEmail.previewText}\n\n${result.promoEmail.body}\n\n${result.promoEmail.ctaText}`}
                  label="Copy Full Email"
                />
              </div>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="text-xs font-medium text-slate-500 mr-2">Subject:</span>
                  <strong className="text-slate-900">{result.promoEmail.subjectLine}</strong>
                </p>
                <p>
                  <span className="text-xs font-medium text-slate-500 mr-2">Preview text:</span>
                  <span className="text-slate-700">{result.promoEmail.previewText}</span>
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {result.promoEmail.body}
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-blue-700">
                Button CTA: {result.promoEmail.ctaText}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
