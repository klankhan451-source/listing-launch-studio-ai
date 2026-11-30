export type Marketplace = 'Etsy' | 'TPT' | 'KDP';

export interface ValidatedProductContext {
  productId: string;
  name: string;
  category: string;
  marketplace: Marketplace;
  audience: string;
  format: string;
  features: string;
  price: number;
  tonePreference: string;
  extraNotes: string;
}

const VALID_MARKETPLACES = new Set<Marketplace>(['Etsy', 'TPT', 'KDP']);

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

export function validateMarketplace(value: unknown): Marketplace {
  if (typeof value === 'string' && VALID_MARKETPLACES.has(value as Marketplace)) {
    return value as Marketplace;
  }
  throw new Error('Marketplace must be Etsy, TPT, or KDP.');
}

export function validateProductContext(body: unknown): ValidatedProductContext {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Invalid request payload.');
  }
  const data = body as Record<string, unknown>;
  const productId = cleanString(data.productId, 128);
  const name = cleanString(data.name, 160);
  const category = cleanString(data.category, 100);
  const marketplace = validateMarketplace(data.marketplace);
  const audience = cleanString(data.audience, 240);
  const format = cleanString(data.format, 160);
  const features = cleanString(data.features, 2500);
  const tonePreference = cleanString(data.tonePreference, 80) || 'Clear, warm, and benefit-led';
  const extraNotes = cleanString(data.extraNotes, 600);

  const rawPrice = Number(data.price ?? 0);
  if (!Number.isFinite(rawPrice) || rawPrice < 0 || rawPrice > 100000) {
    throw new Error('Price must be between 0 and 100,000.');
  }

  if (!name || !category || !audience || !format || !features) {
    throw new Error('Product name, category, audience, format, and features are required.');
  }

  return {
    productId,
    name,
    category,
    marketplace,
    audience,
    format,
    features,
    price: Math.round(rawPrice * 100) / 100,
    tonePreference,
    extraNotes,
  };
}

export interface ValidatedQualityCheckInput {
  marketplace: Marketplace;
  title: string;
  description: string;
  tags: string;
  audience: string;
}

export function validateQualityCheckInput(body: unknown): ValidatedQualityCheckInput {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Invalid request payload.');
  }
  const data = body as Record<string, unknown>;
  const marketplace = validateMarketplace(data.marketplace);
  const title = cleanString(data.title, 300);
  const description = cleanString(data.description, 15000);
  const tags = cleanString(data.tags, 1000);
  const audience = cleanString(data.audience, 240);

  if (!title && !description) {
    throw new Error('Please paste a listing title or description to run the quality check.');
  }

  return {
    marketplace,
    title,
    description,
    tags,
    audience,
  };
}
