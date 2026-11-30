import React, { useEffect, useState } from 'react';
import { CalendarCheck2, CheckSquare, Loader2, Plus, Square, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  createLaunchTasksBatch,
  deleteLaunchTask,
  toggleLaunchTask,
} from '../services/firestoreService';
import { requestLaunchPlanGeneration } from '../services/studioApi';
import { ProductSelectorBar } from '../components/ui/ProductSelectorBar';
import type { AppRoute, Marketplace } from '../types/studio';

interface LaunchPlannerPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const LaunchPlannerPage: React.FC<LaunchPlannerPageProps> = ({ onNavigate }) => {
  const { user, profile, activeProduct, launchTasks } = useAuth();
  const [marketplace, setMarketplace] = useState<Marketplace>(
    activeProduct?.marketplace ?? 'Etsy',
  );
  const [selectedDay, setSelectedDay] = useState<'all' | number>('all');
  const [filterProductOnly, setFilterProductOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [strategySummary, setStrategySummary] = useState<string | null>(null);

  // Manual task addition state
  const [addingTask, setAddingTask] = useState(false);
  const [newDay, setNewDay] = useState(1);
  const [newTitle, setNewTitle] = useState('');
  const [newChannel, setNewChannel] = useState('Pinterest');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    if (activeProduct) {
      setMarketplace(activeProduct.marketplace);
    }
  }, [activeProduct?.id]);

  const handleGeneratePlan = async () => {
    if (!user || !activeProduct) return;
    setLoading(true);
    setError(null);
    try {
      const plan = await requestLaunchPlanGeneration({
        productId: activeProduct.id,
        name: activeProduct.name,
        category: activeProduct.category,
        marketplace,
        audience: activeProduct.audience,
        format: activeProduct.format,
        features: activeProduct.features,
        price: activeProduct.price,
        tonePreference: profile?.tonePreference,
      });
      setStrategySummary(plan.strategySummary);
      await createLaunchTasksBatch(
        user.uid,
        { id: activeProduct.id, name: activeProduct.name, marketplace },
        plan.tasks,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate 7-day launch plan.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddManualTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeProduct || !newTitle.trim()) return;
    setError(null);
    try {
      await createLaunchTasksBatch(
        user.uid,
        { id: activeProduct.id, name: activeProduct.name, marketplace },
        [
          {
            day: newDay,
            title: newTitle.trim(),
            channel: newChannel.trim() || 'Launch',
            description: newDescription.trim() || newTitle.trim(),
          },
        ],
      );
      setNewTitle('');
      setNewDescription('');
      setAddingTask(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add task.');
    }
  };

  const visibleTasks = launchTasks.filter((t) => {
    if (filterProductOnly && activeProduct && t.productId !== activeProduct.id) return false;
    if (selectedDay !== 'all' && t.day !== selectedDay) return false;
    return true;
  });

  const completedCount = visibleTasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            7-Day Launch Planner
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Generate a day-by-day launch schedule and track completion in Cloud Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeProduct && (
            <button
              type="button"
              onClick={() => setAddingTask((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          )}
          <button
            type="button"
            disabled={!activeProduct || loading}
            onClick={() => void handleGeneratePlan()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building 7-Day Plan...</span>
              </>
            ) : (
              <>
                <CalendarCheck2 className="h-4 w-4" />
                <span>Generate 7-Day Plan</span>
              </>
            )}
          </button>
        </div>
      </div>

      <ProductSelectorBar
        marketplace={marketplace}
        onMarketplaceChange={setMarketplace}
        onNavigate={onNavigate}
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {strategySummary && (
        <div className="rounded-xl bg-white border border-slate-200/80 px-5 py-4 text-sm text-slate-700">
          <strong className="text-slate-900">Launch Strategy:</strong> {strategySummary}
        </div>
      )}

      {addingTask && activeProduct && (
        <form
          onSubmit={(e) => void handleAddManualTask(e)}
          className="rounded-xl bg-white border border-slate-200/80 p-5 space-y-4"
        >
          <h3 className="font-display text-sm font-bold text-slate-900">
            Add Custom Launch Task for {activeProduct.name}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Day</label>
              <select
                value={newDay}
                onChange={(e) => setNewDay(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Channel</label>
              <input
                type="text"
                maxLength={60}
                value={newChannel}
                onChange={(e) => setNewChannel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Task Title *</label>
              <input
                type="text"
                required
                maxLength={180}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Schedule 3 vertical Pinterest pins"
                className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Instructions</label>
            <input
              type="text"
              maxLength={1000}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Step-by-step notes..."
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingTask(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Filter & Progress Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap rounded-lg bg-[#F3F1EC] p-1">
          <button
            type="button"
            onClick={() => setSelectedDay('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedDay === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Days
          </button>
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium font-mono-tabular transition-colors ${
                selectedDay === day
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              D{day}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={filterProductOnly}
              onChange={(e) => setFilterProductOnly(e.target.checked)}
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Active product only</span>
          </label>
          <span className="font-mono-tabular font-semibold text-slate-900">
            {completedCount}/{visibleTasks.length} completed
          </span>
        </div>
      </div>

      {/* Tasks List */}
      {visibleTasks.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200/80 p-10 text-center">
          <CalendarCheck2 className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            No launch tasks for this view
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click &ldquo;Generate 7-Day Plan&rdquo; to create a checklist tailored to your active
            product.
          </p>
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100">
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => void toggleLaunchTask(task.id, !task.completed)}
                  aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                  className="mt-0.5 text-slate-400 hover:text-blue-700 shrink-0"
                >
                  {task.completed ? (
                    <CheckSquare className="h-5 w-5 text-blue-700" />
                  ) : (
                    <Square className="h-5 w-5" />
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-blue-700">
                      Day {task.day}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{task.channel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[220px]">{task.productName}</span>
                  </div>
                  <p
                    className={`mt-1 text-sm font-semibold ${
                      task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{task.description}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void deleteLaunchTask(task.id)}
                aria-label="Delete task"
                className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
