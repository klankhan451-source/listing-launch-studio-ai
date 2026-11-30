import React from 'react';
import {
  Archive,
  ArrowRight,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  CheckSquare,
  FileText,
  FolderKanban,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AppRoute } from '../types/studio';

interface DashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { profile, products, contentItems, launchTasks, activeProduct, setActiveProductId } =
    useAuth();

  const completedTasks = launchTasks.filter((t) => t.completed).length;
  const totalTasks = launchTasks.length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {profile?.brandName || 'Creator Workspace'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {profile?.displayName?.split(' ')[0] || 'Creator'}
          </h2>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Manage Products
          </button>
          <button
            type="button"
            onClick={() => onNavigate('listing-studio')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <span>Open Listing Studio</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4-Column Metric Strip (Tabular Numerals) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Saved Products</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Etsy · TPT · KDP</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Content Library</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {contentItems.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved listings &amp; campaigns</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Launch Checklist</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            {completedTasks}/{totalTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono-tabular">
            {completionPct}% completed
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Active List Price</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900">
            ${activeProduct ? activeProduct.price.toFixed(2) : '0.00'}
          </p>
          <p className="mt-1 text-xs text-slate-500 truncate">
            {activeProduct ? activeProduct.marketplace : 'No product selected'}
          </p>
        </div>
      </div>

      {/* Active Product & Studio Tools Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200/80 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Active Product Brief
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800"
              >
                Switch or Edit
              </button>
            </div>

            {activeProduct ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500">
                    {activeProduct.marketplace} · {activeProduct.category} · $
                    {activeProduct.price.toFixed(2)}
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-slate-900">
                    {activeProduct.name}
                  </p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Audience:</strong> {activeProduct.audience}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Format:</strong> {activeProduct.format}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  <strong className="text-slate-800">Features:</strong> {activeProduct.features}
                </p>
              </div>
            ) : (
              <div className="py-6 text-sm text-slate-500">
                Create a product profile to start generating marketplace assets.
              </div>
            )}
          </div>

          {products.length > 1 && (
            <div className="mt-6 pt-4 border-t border-slate-100">
              <label
                htmlFor="dash-switch-product"
                className="block text-xs font-medium text-slate-500 mb-1.5"
              >
                Quick Switch Product
              </label>
              <select
                id="dash-switch-product"
                value={activeProduct?.id ?? ''}
                onChange={(e) => setActiveProductId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.marketplace})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              route: 'listing-studio' as AppRoute,
              icon: FileText,
              title: 'Listing Studio',
              desc: 'Generate SEO titles, structured descriptions, highlights, and compliant tags.',
            },
            {
              route: 'social-studio' as AppRoute,
              icon: Megaphone,
              title: 'Social Studio',
              desc: 'Create Pinterest pins, Instagram captions, Facebook posts, and promo email copy.',
            },
            {
              route: 'image-planner' as AppRoute,
              icon: Camera,
              title: 'Image Planner',
              desc: 'Plan a 7-slide product gallery shot list with clear on-image headline text.',
            },
            {
              route: 'launch-planner' as AppRoute,
              icon: CalendarCheck2,
              title: 'Launch Planner',
              desc: 'Generate and check off a tailored 7-day marketplace launch sequence.',
            },
            {
              route: 'quality-checker' as AppRoute,
              icon: CheckSquare,
              title: 'Quality Checker',
              desc: 'Paste an existing listing to run a marketplace conversion audit checklist.',
            },
            {
              route: 'content-library' as AppRoute,
              icon: Archive,
              title: 'Content Library',
              desc: 'Review, edit inline, copy, or export saved assets as clean TXT files.',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.route}
                type="button"
                onClick={() => onNavigate(tool.route)}
                className="rounded-xl bg-white border border-slate-200/80 p-5 text-left hover:border-blue-300 hover:bg-blue-50/20 transition-colors flex flex-col justify-between"
              >
                <div>
                  <Icon className="h-5 w-5 text-blue-700 mb-3" />
                  <h4 className="font-display text-sm font-bold text-slate-900">{tool.title}</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                  Open <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Library & Upcoming Launch Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Recent Saved Content
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('content-library')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              View All
            </button>
          </div>
          {contentItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No saved content yet. Generate a listing or social campaign and click Save to Library.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {contentItems.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('content-library')}
                  className="w-full py-3 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {item.marketplace} · {item.type.replace('_', ' ')} · {item.productName}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-white border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Upcoming Launch Tasks
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('launch-planner')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              Open Planner
            </button>
          </div>
          {launchTasks.length === 0 ? (
            <div className="py-4">
              <p className="text-sm text-slate-500">No launch tasks scheduled yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('launch-planner')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                Generate a 7-day launch plan
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {launchTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="py-3 flex items-start gap-3">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      task.completed ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Day {task.day} · {task.channel} · {task.marketplace}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
