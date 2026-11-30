import React, { useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  CheckSquare,
  Loader2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { saveContentItem } from '../services/firestoreService';
import { requestQualityCheck } from '../services/studioApi';
import { CopyButton } from '../components/ui/CopyButton';
import type { Marketplace, QualityCheckResult } from '../types/studio';

export const QualityCheckerPage: React.FC = () => {
  const { user, activeProduct } = useAuth();
  const [marketplace, setMarketplace] = useState<Marketplace>('Etsy');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [audience, setAudience] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QualityCheckResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const loadSampleListing = () => {
    setMarketplace('Etsy');
    setTitle('Budget Planner Printable PDF');
    setDescription(
      'This is a simple weekly budget planner you can print at home. Instant download PDF. No refunds on digital files.',
    );
    setTags('budget, planner, pdf, printable');
    setAudience('Busy households managing weekly groceries and bills');
    setResult(null);
    setSavedNotice(false);
  };

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !description.trim()) {
      setError('Paste a listing title or description to run the audit.');
      return;
    }
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const data = await requestQualityCheck({
        marketplace,
        title,
        description,
        tags,
        audience,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to audit listing.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAudit = async () => {
    if (!user || !result) return;
    setSaving(true);
    setError(null);
    try {
      const body = [
        'AUDIT SUMMARY',
        result.summary,
        '',
        'IMPROVEMENT CHECKLIST',
        ...result.checklist.map(
          (c) =>
            `[${c.status.toUpperCase()}] ${c.criterion}\nFinding: ${c.finding}\nFix: ${c.recommendation}\n`,
        ),
        'SUGGESTED REWRITES',
        `Improved Title: ${result.improvedTitle}`,
        `Improved Opening Hook: ${result.improvedOpeningHook}`,
      ].join('\n');

      await saveContentItem(user.uid, {
        productId: activeProduct?.id ?? '',
        productName: title.trim().slice(0, 120) || activeProduct?.name || 'Listing Audit',
        marketplace,
        type: 'quality_check',
        title: `Quality Audit — ${(title.trim() || 'Pasted Listing').slice(0, 120)}`,
        body,
        tags: result.suggestedTags,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save audit.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Listing Quality Checker
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Paste any live or draft listing to get a conversion checklist and rewrite suggestions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSampleListing}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors self-start sm:self-auto"
        >
          Paste Sample Draft
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={(e) => void handleAudit(e)}
          className="lg:col-span-5 rounded-xl bg-white border border-slate-200/80 p-6 space-y-4"
        >
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">Marketplace</span>
            <div className="inline-flex w-full rounded-lg bg-[#F3F1EC] p-1">
              {(['Etsy', 'TPT', 'KDP'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMarketplace(m)}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    marketplace === m
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Listing Title
            </label>
            <input
              type="text"
              maxLength={300}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Paste your current marketplace title..."
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Listing Description
            </label>
            <textarea
              rows={7}
              maxLength={15000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste your listing description..."
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Current Tags / Keywords (comma-separated)
            </label>
            <input
              type="text"
              maxLength={1000}
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., budget planner, printable pdf, meal tracker..."
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Target Buyer (Optional)
            </label>
            <input
              type="text"
              maxLength={240}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., Elementary teachers, busy parents..."
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Auditing Listing...</span>
              </>
            ) : (
              <>
                <CheckSquare className="h-4 w-4" />
                <span>Run Quality Audit</span>
              </>
            )}
          </button>
        </form>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {loading && (
            <div className="rounded-xl bg-white border border-slate-200/80 p-8 space-y-4">
              <div className="h-5 w-48 bg-slate-100 rounded animate-pulse" />
              <div className="h-20 w-full bg-slate-100 rounded animate-pulse" />
              <div className="h-20 w-full bg-slate-100 rounded animate-pulse" />
            </div>
          )}

          {!loading && !result && (
            <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
              <CheckSquare className="h-8 w-8 text-slate-400 mx-auto mb-3" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                Paste your listing on the left
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                We evaluate keyword placement, opening hook, deliverable clarity, and tag usage—and
                give you concrete rewrites you can copy immediately.
              </p>
            </div>
          )}

          {!loading && result && (
            <>
              <div className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Audit Summary
                  </h3>
                  <button
                    type="button"
                    disabled={saving || savedNotice}
                    onClick={() => void handleSaveAudit()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-70"
                  >
                    {savedNotice ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Saved to Library</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span>{saving ? 'Saving...' : 'Save Audit'}</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>
              </div>

              {/* Checklist */}
              <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100">
                {result.checklist.map((item, i) => {
                  const statusConfig =
                    item.status === 'pass'
                      ? {
                          icon: CheckCircle2,
                          label: 'Pass',
                          color: 'text-emerald-700',
                        }
                      : item.status === 'needs_work'
                        ? {
                            icon: AlertCircle,
                            label: 'Needs Work',
                            color: 'text-amber-700',
                          }
                        : {
                            icon: XCircle,
                            label: 'Missing',
                            color: 'text-red-700',
                          };
                  const StatusIcon = statusConfig.icon;
                  return (
                    <div key={i} className="p-5 space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          {item.criterion}
                        </h4>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${statusConfig.color}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          <span>{statusConfig.label}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{item.finding}</p>
                      <p className="text-xs text-slate-800 pt-1">
                        <strong>Recommendation:</strong> {item.recommendation}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Rewrites */}
              <div className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Suggested Improved Title
                    </h4>
                    <CopyButton text={result.improvedTitle} label="Copy Title" />
                  </div>
                  <p className="text-sm text-slate-800 rounded-lg bg-[#FAF9F6] border border-slate-200/70 p-3">
                    {result.improvedTitle}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Suggested Opening Hook
                    </h4>
                    <CopyButton text={result.improvedOpeningHook} label="Copy Hook" />
                  </div>
                  <p className="text-sm text-slate-700 rounded-lg bg-[#FAF9F6] border border-slate-200/70 p-3 leading-relaxed">
                    {result.improvedOpeningHook}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Suggested Keywords ({result.suggestedTags.length})
                    </h4>
                    <CopyButton text={result.suggestedTags.join(', ')} label="Copy Tags" />
                  </div>
                  <p className="text-xs font-mono-tabular text-slate-700 leading-relaxed">
                    {result.suggestedTags.join('  /  ')}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
