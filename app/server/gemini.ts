import { GoogleGenAI, Type } from '@google/genai';
import type { ValidatedProductContext, ValidatedQualityCheckInput } from './validation.ts';

const MODEL_ID = 'gemini-3.5-flash';

async function altGenerate(params: any) { const samba = Boolean(process.env.SAMBANOVA_API_KEY); const key = process.env.SAMBANOVA_API_KEY || process.env.OPENROUTER_API_KEY; const url = samba ? 'https://api.sambanova.ai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions'; const model = samba ? (process.env.SAMBANOVA_MODEL || 'gemma-4-31B-it') : (process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free'); const prompt = typeof params.contents === 'string' ? params.contents : JSON.stringify(params.contents); const schema = params.config?.responseSchema ? JSON.stringify(params.config.responseSchema) : ''; const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages: [{ role: 'system', content: String(params.config?.systemInstruction || '') + ' Return ONLY valid JSON matching this schema: ' + schema }, { role: 'user', content: prompt }], temperature: params.config?.temperature ?? 0.7, response_format: { type: 'json_object' } }) }); if (!r.ok) throw new Error(`AI provider ${r.status}`); const d: any = await r.json(); return { text: d.choices?.[0]?.message?.content || '{}' }; } function getGeminiClient(): GoogleGenAI { if (process.env.SAMBANOVA_API_KEY || process.env.OPENROUTER_API_KEY) return { models: { generateContent: altGenerate } } as any;
  function getGeminiClient(): GoogleGenAI { if (process.env.SAMBANOVA_API_KEY || process.env.OPENROUTER_API_KEY) return { models: { generateContent: altGenerate } } as any; const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to run AI generation.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class GeminiConfigError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

function marketplaceGuidelines(marketplace: ValidatedProductContext['marketplace']): string {
  if (marketplace === 'Etsy') {
    return [
      'Marketplace: Etsy Digital Downloads.',
      '- Titles: 3 distinct SEO title options, each strictly <= 140 characters, front-loading primary buyer search phrases without keyword stuffing.',
      '- Description: Hook paragraph, "What Is Included" section, "How Instant Download Works", "Specifications & Sizes", and "Personal Use Terms". Clean plain text with clear section headers.',
      '- Highlights: 5 concise benefit-first bullet points.',
      '- Tags: Exactly 13 Etsy search tags, each strictly <= 20 characters, multi-word long-tail phrases buyers actually search.',
    ].join('\n');
  }
  if (marketplace === 'TPT') {
    return [
      'Marketplace: Teachers Pay Teachers (TPT).',
      '- Titles: 3 distinct SEO titles, each strictly <= 80 characters, including grade level, subject, and format (e.g., Centers, Worksheets, Google Slides).',
      '- Description: Classroom Hook, "What Is Included" page/resource breakdown, "Skills & Standards Covered", "Prep & Implementation Ideas", and "Perfect For" teacher scenarios.',
      '- Highlights: 5 teacher-focused time-saving and differentiation bullets.',
      '- Tags: 8 TPT search keyword phrases covering grade levels, standards, and seasonal/classroom use cases.',
    ].join('\n');
  }
  return [
    'Marketplace: Amazon KDP (Kindle Direct Publishing).',
    '- Titles: 3 Title + Subtitle pairs optimized for Amazon book search and shopper clarity.',
    '- Description: Compelling Amazon book description with bolded/clear headline hook, emotional & practical reader promise, "Inside This Book" breakdown, and clear call to buy.',
    '- Highlights: 5 crisp reader benefit bullets.',
    '- Tags: Exactly 7 Amazon KDP backend keyword phrases (each <= 50 characters, no comma stuffing, no competitor brand names).',
  ].join('\n');
}

function formatProductPrompt(ctx: ValidatedProductContext): string {
  return [
    `Product Name: ${ctx.name}`,
    `Category: ${ctx.category}`,
    `Target Marketplace: ${ctx.marketplace}`,
    `Target Audience: ${ctx.audience}`,
    `Format & Deliverables: ${ctx.format}`,
    `Key Features & Pages: ${ctx.features}`,
    `Price: $${ctx.price.toFixed(2)} USD`,
    `Preferred Tone: ${ctx.tonePreference}`,
    ctx.extraNotes ? `Additional Context: ${ctx.extraNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function parseJsonResponse<T>(rawText: string | undefined): T {
  if (!rawText) {
    throw new Error('The AI service returned an empty response. Please try again.');
  }
  return JSON.parse(rawText) as T;
}

export async function generateListingCopy(ctx: ValidatedProductContext) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_ID,
    contents: `Create a high-converting marketplace listing for this digital product.\n\n${formatProductPrompt(ctx)}\n\n${marketplaceGuidelines(ctx.marketplace)}`,
    config: {
      systemInstruction:
        'You are a senior digital-product marketplace strategist specializing in Etsy, Teachers Pay Teachers, and Amazon KDP conversion copywriting and organic search optimization. Return only accurate, buyer-focused copy strictly matching the requested schema and marketplace character limits.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 marketplace-optimized title options respecting platform character limits.',
          },
          description: {
            type: Type.STRING,
            description: 'Full structured listing description ready to paste into the marketplace.',
          },
          highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '5 scannable benefit-driven highlight bullets.',
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Platform-compliant search tags or backend keyword phrases.',
          },
          seoNotes: {
            type: Type.STRING,
            description: 'Brief 2-sentence explanation of keyword strategy and buyer intent alignment.',
          },
        },
        required: ['titles', 'description', 'highlights', 'tags', 'seoNotes'],
      },
    },
  });

  return parseJsonResponse(response.text);
}

export async function generateSocialCampaign(ctx: ValidatedProductContext) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_ID,
    contents: `Create a multi-channel social & email launch campaign for this digital product.\n\n${formatProductPrompt(ctx)}`,
    config: {
      systemInstruction:
        'You are a digital-product marketing director. Generate ready-to-publish Pinterest pins (3), Instagram captions (3), Facebook posts (2), and 1 launch promo email tailored specifically to the product audience and marketplace. Keep copy natural, concrete, and free of generic hype.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pinterestPins: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                altText: { type: Type.STRING },
              },
              required: ['title', 'description', 'altText'],
            },
          },
          instagramCaptions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                hook: { type: Type.STRING },
                caption: { type: Type.STRING },
                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['hook', 'caption', 'hashtags'],
            },
          },
          facebookPosts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                angle: { type: Type.STRING },
                post: { type: Type.STRING },
              },
              required: ['angle', 'post'],
            },
          },
          promoEmail: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              previewText: { type: Type.STRING },
              body: { type: Type.STRING },
              ctaText: { type: Type.STRING },
            },
            required: ['subjectLine', 'previewText', 'body', 'ctaText'],
          },
        },
        required: ['pinterestPins', 'instagramCaptions', 'facebookPosts', 'promoEmail'],
      },
    },
  });

  return parseJsonResponse(response.text);
}

export async function generateImageShotList(ctx: ValidatedProductContext) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_ID,
    contents: `Create a 7-slide listing image shot list and on-image headline text plan for this digital product.\n\n${formatProductPrompt(ctx)}`,
    config: {
      systemInstruction:
        'You are an e-commerce conversion art director for Etsy, TPT, and Amazon KDP digital products. Plan 7 high-converting listing gallery images (or A+ content cards for KDP) with clear slide roles, concise headline overlay text (<= 7 words), supporting subheadline text, visual composition guidance, and callout badges/notes.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                slideNumber: { type: Type.INTEGER },
                role: { type: Type.STRING },
                headlineText: { type: Type.STRING },
                subheadlineText: { type: Type.STRING },
                visualComposition: { type: Type.STRING },
                calloutDetails: { type: Type.STRING },
              },
              required: [
                'slideNumber',
                'role',
                'headlineText',
                'subheadlineText',
                'visualComposition',
                'calloutDetails',
              ],
            },
          },
          designNotes: {
            type: Type.STRING,
            description: 'Cohesive typography, aspect ratio, and color consistency advice for the gallery.',
          },
        },
        required: ['slides', 'designNotes'],
      },
    },
  });

  return parseJsonResponse(response.text);
}

export async function generateSevenDayLaunchPlan(ctx: ValidatedProductContext) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_ID,
    contents: `Create a practical, step-by-step 7-day product launch checklist for this digital product.\n\n${formatProductPrompt(ctx)}`,
    config: {
      systemInstruction:
        'You are a digital-product launch coach. Produce 7 to 10 concrete, realistic tasks spread across Day 1 through Day 7 tailored to the target marketplace (Etsy, TPT, or KDP). Every task must specify day (1-7), concise title, channel, and clear step-by-step description.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategySummary: {
            type: Type.STRING,
            description: '2-sentence launch strategy overview tailored to this product and marketplace.',
          },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.INTEGER },
                title: { type: Type.STRING },
                channel: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ['day', 'title', 'channel', 'description'],
            },
          },
        },
        required: ['strategySummary', 'tasks'],
      },
    },
  });

  return parseJsonResponse(response.text);
}

export async function runQualityCheck(input: ValidatedQualityCheckInput) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: MODEL_ID,
    contents: [
      `Audit this ${input.marketplace} digital-product listing and return an actionable improvement checklist.`,
      input.audience ? `Target Audience: ${input.audience}` : '',
      `Title: ${input.title || '(None provided)'}`,
      `Description:\n${input.description || '(None provided)'}`,
      `Tags / Keywords: ${input.tags || '(None provided)'}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    config: {
      systemInstruction:
        'You are a strict marketplace conversion auditor for Etsy, Teachers Pay Teachers, and Amazon KDP. Evaluate the pasted listing against 7 concrete marketplace criteria (Search Keyword Placement, Title Clarity & Character Budget, Opening Hook Strength, Deliverable & Format Clarity, Buyer Outcome & Use Cases, Tag/Keyword Coverage, and Trust & Licensing/Usage Details). For each item set status strictly to "pass", "needs_work", or "missing", state a factual finding, and provide a concrete recommendation. Also write an improvedTitle, improvedOpeningHook, and up to 13 suggestedTags compliant with the selected marketplace.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          checklist: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                criterion: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['pass', 'needs_work', 'missing'] },
                finding: { type: Type.STRING },
                recommendation: { type: Type.STRING },
              },
              required: ['criterion', 'status', 'finding', 'recommendation'],
            },
          },
          improvedTitle: { type: Type.STRING },
          improvedOpeningHook: { type: Type.STRING },
          suggestedTags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'summary',
          'checklist',
          'improvedTitle',
          'improvedOpeningHook',
          'suggestedTags',
        ],
      },
    },
  });

  return parseJsonResponse(response.text);
}

export interface FormattedGeminiError {
  status: number;
  message: string;
  details: {
    httpStatus: number;
    upstreamStatus?: string;
    upstreamMessage: string;
    model: string;
  };
}

function extractUpstreamError(error: unknown): {
  httpStatus: number;
  upstreamStatus?: string;
  upstreamMessage: string;
} {
  if (error instanceof GeminiConfigError) {
    return {
      httpStatus: error.statusCode,
      upstreamStatus: 'MISSING_API_KEY',
      upstreamMessage: error.message,
    };
  }

  const errObj = error as { status?: unknown; code?: unknown; message?: unknown } | null;
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof errObj?.message === 'string'
        ? errObj.message
        : String(error);

  let httpStatus =
    typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
      ? errObj.status
      : 500;
  let upstreamStatus: string | undefined;
  let upstreamMessage = rawMessage || 'Unknown Gemini API error.';

  // @google/genai ApiError often embeds the JSON error payload inside message
  const jsonStart = rawMessage.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number' && parsed.error.code >= 400) {
          httpStatus = parsed.error.code;
        }
        if (typeof parsed.error.status === 'string') {
          upstreamStatus = parsed.error.status;
        }
        if (typeof parsed.error.message === 'string' && parsed.error.message.trim()) {
          upstreamMessage = parsed.error.message.trim();
        }
      }
    } catch {
      // Keep rawMessage when not JSON
    }
  }

  if (httpStatus === 500) {
    if (upstreamMessage.includes('PERMISSION_DENIED') || upstreamMessage.includes('API_KEY_INVALID')) {
      httpStatus = 403;
      upstreamStatus ??= 'PERMISSION_DENIED';
    } else if (upstreamMessage.includes('RESOURCE_EXHAUSTED') || upstreamMessage.includes('429')) {
      httpStatus = 429;
      upstreamStatus ??= 'RESOURCE_EXHAUSTED';
    } else if (upstreamMessage.includes('NOT_FOUND') || upstreamMessage.includes('404')) {
      httpStatus = 404;
      upstreamStatus ??= 'NOT_FOUND';
    } else if (upstreamMessage.includes('INVALID_ARGUMENT') || upstreamMessage.includes('400')) {
      httpStatus = 400;
      upstreamStatus ??= 'INVALID_ARGUMENT';
    }
  }

  return { httpStatus, upstreamStatus, upstreamMessage };
}

export function formatGeminiError(error: unknown): FormattedGeminiError {
  const { httpStatus, upstreamStatus, upstreamMessage } = extractUpstreamError(error);
  const statusTag = upstreamStatus ? `${httpStatus} ${upstreamStatus}` : `${httpStatus}`;
  const message = `Gemini API error (${statusTag}, model: ${MODEL_ID}): ${upstreamMessage}`;

  return {
    status: httpStatus,
    message,
    details: {
      httpStatus,
      upstreamStatus,
      upstreamMessage,
      model: MODEL_ID,
    },
  };
}
