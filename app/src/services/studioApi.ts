import { auth } from '../lib/firebase';
import type {
  ImagePlanResult,
  LaunchPlanResult,
  ListingGenerationResult,
  Marketplace,
  QualityCheckResult,
  SocialGenerationResult,
} from '../types/studio';

export interface ProductStudioPayload {
  productId?: string;
  name: string;
  category: string;
  marketplace: Marketplace;
  audience: string;
  format: string;
  features: string;
  price: number;
  tonePreference?: string;
  extraNotes?: string;
}

async function postAuthenticated<T>(endpoint: string, payload: unknown): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to generate content.');
  }
  const token = await user.getIdToken();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const rawText = await response.text();
  let json: {
    data?: T;
    error?: string;
    details?: {
      httpStatus?: number;
      upstreamStatus?: string;
      upstreamMessage?: string;
      model?: string;
    };
  } = {};

  if (rawText) {
    try {
      json = JSON.parse(rawText) as typeof json;
    } catch {
      // Non-JSON response body (e.g. proxy or gateway error)
    }
  }

  if (!response.ok) {
    if (json.error) {
      throw new Error(json.error);
    }
    if (json.details?.upstreamMessage) {
      const code = json.details.upstreamStatus
        ? `${response.status} ${json.details.upstreamStatus}`
        : `${response.status}`;
      throw new Error(`Gemini API error (${code}): ${json.details.upstreamMessage}`);
    }
    const snippet = rawText.trim().slice(0, 300);
    throw new Error(
      snippet
        ? `Request failed (HTTP ${response.status}): ${snippet}`
        : `Request failed with HTTP ${response.status}.`,
    );
  }
  if (!json.data) {
    throw new Error('Unexpected empty response from server.');
  }
  return json.data;
}
async function getAuthenticated<T>(endpoint: string): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to continue.');
  }
  const token = await user.getIdToken();
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = (await response.json().catch(() => ({}))) as {
    data?: T;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(json.error || `Request failed with HTTP ${response.status}.`);
  }
  if (!json.data) {
    throw new Error('Unexpected empty response from server.');
  }
  return json.data;
}

export function requestListingGeneration(payload: ProductStudioPayload) {
  return postAuthenticated<ListingGenerationResult>('/api/studio/listing', payload);
}

export function requestSocialGeneration(payload: ProductStudioPayload) {
  return postAuthenticated<SocialGenerationResult>('/api/studio/social', payload);
}

export function requestImagePlanGeneration(payload: ProductStudioPayload) {
  return postAuthenticated<ImagePlanResult>('/api/studio/image-plan', payload);
}

export function requestLaunchPlanGeneration(payload: ProductStudioPayload) {
  return postAuthenticated<LaunchPlanResult>('/api/studio/launch-plan', payload);
}

export function requestQualityCheck(payload: {
  marketplace: Marketplace;
  title: string;
  description: string;
  tags: string;
  audience: string;
}) {
  return postAuthenticated<QualityCheckResult>('/api/studio/quality-check', payload);
}

export interface LicensePlanUsage {
  generationsUsed: number;
  generationLimit: number;
  remaining: number;
  plan: 'free' | 'pro';
}
export async function activateLicense(code: string): Promise<LicensePlanUsage> {

const data = await postAuthenticated<{ ok: boolean; usage: LicensePlanUsage }>(
  '/api/license/activate',
  { code }
  );
  return data.usage;
}
export async function fetchLicensePlan(): Promise<LicensePlanUsage> {

const data = await getAuthenticated<{ usage: LicensePlanUsage }>('/api/license/plan');
  return data.usage;
}
