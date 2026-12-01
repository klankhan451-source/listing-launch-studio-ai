import React, { useEffect, useState } from 'react';
import { Check, LogOut, RotateCcw, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { seedInitialSampleData, updateUserProfile } from '../services/firestoreService';
import { activateLicense, fetchLicensePlan, type LicensePlanUsage } from '../services/studioApi';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { Marketplace } from '../types/studio';

export const AccountSettingsPage: React.FC = () => {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [brandName, setBrandName] = useState(profile?.brandName ?? '');
  const [defaultMarketplace, setDefaultMarketplace] = useState<Marketplace>(
    profile?.defaultMarketplace ?? 'Etsy',
  );
  const [tonePreference, setTonePreference] = useState(
    profile?.tonePreference ?? 'Clear, warm, and benefit-led',
  );
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [planUsage, setPlanUsage] = useState<LicensePlanUsage | null>(null);
  const [licenseCode, setLicenseCode] = useState('');
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [licenseMessage, setLicenseMessage] = useState<string | null>(null);
  const [licenseError, setLicenseError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLicensePlan()
    .then((usage) => {
      if (!cancelled) setPlanUsage(usage);
    })
    .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  
  const handleActivateLicense = async () => {
    const code = licenseCode.trim();
    if (!code) {
      setLicenseError('Please enter your license code.');
      return;
    }
    setLicenseBusy(true);
    setLicenseMessage(null);
    setLicenseError(null);
    try {
      const usage = await activateLicense(code);
      setPlanUsage(usage);
      setLicenseMessage('Pro activated! You now have unlimited AI generations.');
    } catch (err) {
      setLicenseError(err instanceof Error ? err.message : 'License activation failed.');
    } finally {
      setLicenseBusy(false);
    }
  };
      
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setBrandName(profile.brandName);
      setDefaultMarketplace(profile.defaultMarketplace);
      setTonePreference(profile.tonePreference);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSavedOk(false);
    setError(null);
    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim() || 'Creator',
        brandName: brandName.trim(),
        defaultMarketplace,
        tonePreference: tonePreference.trim() || 'Clear, warm, and benefit-led',
      });
      await refreshProfile();
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setSeeding(true);
    setSeedMessage(null);
    setError(null);
    try {
      await seedInitialSampleData(user.uid);
      setSeedMessage('Sample Etsy, TPT, and KDP products added to your workspace.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load sample data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Account &amp; Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your creator profile defaults, desktop/mobile PWA installation, and session.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Creator Profile Form */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-5"
      >
        <div className="pb-4 border-b border-slate-100">
          <h3 className="font-display text-base font-bold text-slate-900">Creator Defaults</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Signed in as <span className="font-medium text-slate-700">{user?.email}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Display Name</label>
            <input
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Shop / Imprint Name
            </label>
            <input
              type="text"
              maxLength={120}
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g., Northbound Print Studio"
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Marketplace
            </label>
            <select
              value={defaultMarketplace}
              onChange={(e) => setDefaultMarketplace(e.target.value as Marketplace)}
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="Etsy">Etsy</option>
              <option value="TPT">Teachers Pay Teachers (TPT)</option>
              <option value="KDP">Amazon KDP</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Copywriting Tone Preference
            </label>
            <input
              type="text"
              maxLength={80}
              value={tonePreference}
              onChange={(e) => setTonePreference(e.target.value)}
              placeholder="e.g., Calm, practical, and classroom-friendly"
              className="w-full rounded-lg border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="text-xs text-emerald-700 font-medium">
            {savedOk && (
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5" />
                Settings saved to Cloud Firestore
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>

      {/* Installable PWA Section */}
      <div className="rounded-xl bg-white border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Desktop &amp; Mobile App (PWA)
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Install Listing Launch Studio AI for standalone window access and offline asset browsing.
          </p>
        </div>
        <div className="shrink-0">
          <PWAInstallButton variant="settings" />
        </div>
      </div>

      {/* Starter Sample Data + Session */}
      <div className="rounded-xl bg-white border border-slate-200/80 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Starter Sample Catalog
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Add another set of sample Etsy, TPT, and KDP product briefs and launch tasks.
            </p>
            {seedMessage && (
              <p className="text-xs font-medium text-emerald-700 mt-1.5">{seedMessage}</p>
            )}
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedSamples()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{seeding ? 'Adding Samples...' : 'Add Sample Products'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
        <div>
            <h3 className="font-display text-base font-bold text-slate-900">Pro License</h3>
            <p className="text-xs text-slate-600 mt-1">
              {planUsage
                  ? planUsage.plan === 'pro'
                  ? 'Your account is on the Pro plan with unlimited AI generations.'
                : `Free plan: ${planUsage.generationsUsed} of ${planUsage.generationLimit} AI generations used. Enter a license code to unlock unlimited Pro access.`
            : 'Enter a license code to unlock unlimited Pro access.'
              }
            </p>
        </div>
          {planUsage?.plan !== 'pro' && (
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={licenseCode}
          onChange={(e) => setLicenseCode(e.target.value)}
          placeholder="LLS-XXXXXX-XXXXXX"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono uppercase placeholder:normal-case"
      />
        <button
          type="button"
          disabled={licenseBusy}
          onClick={() => void handleActivateLicense()}
          className="inline-flex items-center justify-content-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 shrink-0"
      >
        <span>{licenseBusy ? 'Activating...' : 'Activate Pro'}</span>
    </button>
      </div
    )}
          {licenseMessage && (
      <p className="text-xs font-medium text-emerald-700">{licenseMessage}</p>
      )}
          {licenseError && <p className="text-xs font-medium text-red-600">{licenseError}</p>}
        </div>
        
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">Session</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Sign out of your Google account on this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
