export type Marketplace = 'Etsy' | 'TPT' | 'KDP';

export type ContentType = 'listing' | 'social' | 'image_plan' | 'quality_check';

export type AppRoute =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'products'
  | 'listing-studio'
  | 'social-studio'
  | 'image-planner'
  | 'launch-planner'
  | 'quality-checker'
  | 'content-library'
  | 'settings';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  brandName: string;
  defaultMarketplace: Marketplace;
  tonePreference: string;
  seededSampleData: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductProfile {
  id: string;
  userId: string;
  name: string;
  category: string;
  marketplace: Marketplace;
  audience: string;
  format: string;
  features: string;
  price: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProductInput = Omit<ProductProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;

export interface ContentItem {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  marketplace: Marketplace;
  type: ContentType;
  title: string;
  body: string;
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LaunchTask {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  marketplace: Marketplace;
  day: number;
  title: string;
  channel: string;
  description: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ListingGenerationResult {
  titles: string[];
  description: string;
  highlights: string[];
  tags: string[];
  seoNotes: string;
}

export interface SocialGenerationResult {
  pinterestPins: Array<{
    title: string;
    description: string;
    altText: string;
  }>;
  instagramCaptions: Array<{
    hook: string;
    caption: string;
    hashtags: string[];
  }>;
  facebookPosts: Array<{
    angle: string;
    post: string;
  }>;
  promoEmail: {
    subjectLine: string;
    previewText: string;
    body: string;
    ctaText: string;
  };
}

export interface ImageShotSlide {
  slideNumber: number;
  role: string;
  headlineText: string;
  subheadlineText: string;
  visualComposition: string;
  calloutDetails: string;
}

export interface ImagePlanResult {
  slides: ImageShotSlide[];
  designNotes: string;
}

export interface GeneratedLaunchTask {
  day: number;
  title: string;
  channel: string;
  description: string;
}

export interface LaunchPlanResult {
  strategySummary: string;
  tasks: GeneratedLaunchTask[];
}

export interface QualityChecklistItem {
  criterion: string;
  status: 'pass' | 'needs_work' | 'missing';
  finding: string;
  recommendation: string;
}

export interface QualityCheckResult {
  summary: string;
  checklist: QualityChecklistItem[];
  improvedTitle: string;
  improvedOpeningHook: string;
  suggestedTags: string[];
}
