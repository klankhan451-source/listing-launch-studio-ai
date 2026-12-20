import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck2,
  Camera,
  Check,
  FileText,
  FolderKanban,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { GENERATED_ASSETS, LANDING_SAMPLE_PREVIEWS } from '../constants/sampleData';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { AppRoute, Marketplace } from '../types/studio';

interface LandingPageProps {
  isAuthenticated: boolean;
  onNavigate: (route: AppRoute) => void;
}

const MARKETPLACES: Marketplace[] = ['Etsy', 'TPT', 'KDP'];

export const LandingPage: React.FC<LandingPageProps> = ({ isAuthenticated, onNavigate }) => {
  const [previewMarketplace, setPreviewMarketplace] = useState<Marketplace>('Etsy');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const preview = LANDING_SAMPLE_PREVIEWS[previewMarketplace];

  const primaryAction = () => onNavigate(isAuthenticated ? 'dashboard' : 'login');

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Listing Launch Studio AI
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#capabilities"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#marketplaces"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Marketplaces
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <button
              type="button"
              onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'login')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Dashboard' : 'Sign In'}
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={primaryAction}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isAuthenticated ? 'Open Workspace' : 'Open Studio'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="max-w-7xl mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-blue-700 tracking-wide mb-3">
              Etsy · Teachers Pay Teachers · Amazon KDP
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
            >
              Publish marketplace listings and launch campaigns from one product brief.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Save your digital product specs once, then generate platform-compliant SEO titles,
              descriptions, 13-tag sets, social posts, 7-slide image shot lists, and 7-day launch
              checklists tailored to how buyers search on Etsy, TPT, and Amazon KDP.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={primaryAction}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Free with Google'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#preview"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Inspect Sample Output
              </a>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span>Server-side Gemini AI</span>
              <span aria-hidden="true">·</span>
              <span>Cloud Firestore Sync</span>
              <span aria-hidden="true">·</span>
              <span>Installable Desktop &amp; Mobile PWA</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">
              {!imgErrors.hero ? (
                <img
                  src={GENERATED_ASSETS.heroWorkspace}
                  alt="Digital product creator desk with planner sheets and laptop"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, hero: true }))}
                  className="w-full h-full min-h-[300px] lg:min-h-[430px] object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] bg-slate-100 flex flex-col items-center justify-center p-8 text-center">
                  <FileText className="h-10 w-10 text-slate-400 mb-3" />
                  <p className="font-display font-semibold text-slate-800">
                    Listing Launch Studio AI Workspace
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Marketplace Output Preview */}
      <section id="preview" className="border-y border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Built around each marketplace&apos;s exact rules
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Switch marketplaces below to inspect how one product brief adapts to Etsy tag
                limits, TPT classroom terminology, and Amazon KDP reader positioning.
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-[#F3F1EC] p-1 shrink-0 self-start">
              {MARKETPLACES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPreviewMarketplace(m)}
                  className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    previewMarketplace === m
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m === 'TPT' ? 'Teachers Pay Teachers' : m}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-blue-700">{preview.label}</span>
                <span aria-hidden="true">·</span>
                <span>{preview.productTitle}</span>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Generated SEO Title</p>
                <p className="font-display text-lg font-semibold text-slate-900 leading-snug">
                  {preview.seoTitle}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80">
                <p className="text-xs font-medium text-slate-500 mb-2">Listing Highlights</p>
                <ul className="space-y-2 text-sm text-slate-700">
                  {preview.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:pl-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Marketplace Search Tags &amp; Keywords
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs font-mono-tabular text-slate-700">
                  {preview.tags.map((tag, idx) => (
                    <span key={tag}>
                      {tag}
                      {idx < preview.tags.length - 1 && (
                        <span className="text-slate-300 ml-3" aria-hidden="true">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Ready to edit, copy, or export as TXT
                </span>
                <button
                  type="button"
                  onClick={primaryAction}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                >
                  <span>Try in Listing Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Marketplace Showcase Cards */}
      <section id="marketplaces" className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Designed for digital sellers across three storefronts
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Every storefront rewards different structure, formatting, and search terms. Keep all of
            your product lines organized in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <article className="rounded-xl bg-white border border-slate-200/80 overflow-hidden flex flex-col">
            <div className="aspect-4/3 bg-slate-100 overflow-hidden">
              {!imgErrors.etsy ? (
                <img
                  src={GENERATED_ASSETS.etsyShowcase}
                  alt="Etsy printable weekly budget and meal planner flatlay"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((p) => ({ ...p, etsy: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <FileText className="h-8 w-8" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">Etsy · Printables &amp; Canva Templates</p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                140-char Titles &amp; 13 Long-Tail Tags
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Generate front-loaded Etsy search titles, 20-character compliant tags, instant
                download instructions, and 7-slide gallery image shot lists.
              </p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-slate-200/80 overflow-hidden flex flex-col">
            <div className="aspect-4/3 bg-slate-100 overflow-hidden">
              {!imgErrors.tpt ? (
                <img
                  src={GENERATED_ASSETS.tptShowcase}
                  alt="Teachers Pay Teachers elementary phonics literacy cards"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((p) => ({ ...p, tpt: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <FileText className="h-8 w-8" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">Teachers Pay Teachers · Classroom Packs</p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                Standards, Prep Time &amp; Grade Fit
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Highlight grade levels, answer keys, differentiation options, and low-prep classroom
                use cases in scannable teacher-first descriptions.
              </p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-slate-200/80 overflow-hidden flex flex-col">
            <div className="aspect-4/3 bg-slate-100 overflow-hidden">
              {!imgErrors.kdp ? (
                <img
                  src={GENERATED_ASSETS.kdpShowcase}
                  alt="Amazon KDP guided mindfulness journal hardcover"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((p) => ({ ...p, kdp: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <FileText className="h-8 w-8" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-slate-500">Amazon KDP · Journals &amp; Workbooks</p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                Subtitles, Book Blurbs &amp; 7 Backend Keywords
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Craft clear Title + Subtitle pairs, compelling reader descriptions, A+ image card
                headlines, and compliant Amazon KDP backend keyword slots.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Capabilities & Workflow */}
      <section id="capabilities" className="border-t border-slate-200/80 bg-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Six connected studios for every product launch
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Stop re-explaining your product across disconnected prompts. Everything pulls from
              your saved Product Manager profile.
            </p>
          </div>

          <div id="workflow" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                num: '01.',
                icon: FolderKanban,
                title: 'Product Manager',
                desc: 'Store each digital product with its audience, format, features, category, and pricing so every studio stays consistent.',
              },
              {
                num: '02.',
                icon: FileText,
                title: 'Listing Studio',
                desc: 'Generate marketplace-specific titles with live character limits, full descriptions, bullet highlights, and SEO tags.',
              },
              {
                num: '03.',
                icon: Megaphone,
                title: 'Social Studio',
                desc: 'Create ready-to-schedule Pinterest pins, Instagram captions, Facebook group posts, and a launch email in one click.',
              },
              {
                num: '04.',
                icon: Camera,
                title: 'Image Planner',
                desc: 'Map out a 7-slide listing photo sequence with crisp headline overlays, visual composition cues, and feature callouts.',
              },
              {
                num: '05.',
                icon: CalendarCheck2,
                title: '7-Day Launch Planner',
                desc: 'Build and track a day-by-day launch checklist with checkable tasks synced directly to your Firestore workspace.',
              },
              {
                num: '06.',
                icon: ShieldCheck,
                title: 'Quality Checker & Library',
                desc: 'Paste any live listing for an actionable improvement checklist, then edit, copy, or export saved assets as TXT.',
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono-tabular text-xs font-semibold text-blue-700">
                        {cap.num}
                      </span>
                      <Icon className="h-4 w-4 text-slate-500" />
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">{cap.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{cap.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA & Quiet Footer */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="rounded-xl bg-[#0F172A] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to prepare your next digital product launch?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Sign in with Google to open your workspace pre-loaded with sample Etsy, TPT, and KDP
              product briefs you can customize or replace immediately.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={primaryAction}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <span>{isAuthenticated ? 'Open Workspace' : 'Sign In with Google'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-slate-800">
              Listing Launch Studio AI
            </span>
            <span aria-hidden="true">·</span>
            <span>Etsy, TPT &amp; Amazon KDP Publishing Suite</span> <span aria-hidden="true">·</span> <a href="mailto:mdovkhan01@gmail.com" className="font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4">Support: mdovkhan01@gmail.com</a>
          </div>
          <div className="flex items-center gap-4">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={primaryAction}
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              {isAuthenticated ? 'Dashboard' : 'Creator Login'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
