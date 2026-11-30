import type { ContentType, Marketplace, ProductInput } from '../types/studio';

export const GENERATED_ASSETS = {
  heroWorkspace: '/src/assets/images/hero_creator_workspace_1796041709350.jpg',
  etsyShowcase: '/src/assets/images/showcase_etsy_printable_1796041709451.jpg',
  tptShowcase: '/src/assets/images/showcase_tpt_classroom_1796041710075.jpg',
  kdpShowcase: '/src/assets/images/showcase_kdp_journal_1796041710074.jpg',
} as const;

export const SAMPLE_PRODUCTS: ProductInput[] = [
  {
    name: 'Minimalist Weekly Budget & Meal Planner Printable',
    category: 'Home & Finance Printables',
    marketplace: 'Etsy',
    audience: 'Busy households and young professionals organizing weekly groceries and spending',
    format: 'Instant Download PDF (US Letter + A4) + Editable Canva Link',
    features:
      '12 printable templates: Weekly Meal Grid, Categorized Grocery List, Zero-Based Weekly Budget Tracker, Recurring Bills Calendar, Pantry Inventory Sheet, and Savings Goal Tracker. Ink-friendly black and charcoal typography.',
    price: 8.5,
  },
  {
    name: '2nd Grade Phonics & Fluency Literacy Centers Bundle',
    category: 'Elementary ELA & Reading Centers',
    marketplace: 'TPT',
    audience: '2nd grade classroom teachers, reading interventionists, and homeschool educators',
    format: '68-Page Printable PDF + 24 Interactive Google Slides',
    features:
      'Aligned to Science of Reading vowel teams, r-controlled vowels, and multisyllabic decoding. Includes 8 low-prep literacy station games, decodable partner passages, quick-check exit tickets, teacher answer keys, and black-and-white ink-saver options.',
    price: 12.0,
  },
  {
    name: 'Quiet Mornings: 90-Day Guided Mindfulness & Habit Journal',
    category: 'Self-Care & Guided Journals',
    marketplace: 'KDP',
    audience: 'Adults seeking a calm screen-free morning routine and structured reflection prompts',
    format: '6 x 9 in Paperback & Hardcover Interior (196 Cream Pages)',
    features:
      '90 undated daily spreads with Morning Intention, 3 Gratitude Lines, Top Priority Block, Evening Reflection, plus 12 Weekly Habit Check-ins and Monthly Reset Pages. Clean wide margins and non-intrusive minimal layout.',
    price: 14.99,
  },
];

export interface SampleContentSeed {
  productIndex: number;
  type: ContentType;
  title: string;
  body: string;
  tags: string[];
}

export const SAMPLE_CONTENT_ITEMS: SampleContentSeed[] = [
  {
    productIndex: 0,
    type: 'listing',
    title: 'Etsy Listing Pack — Weekly Budget & Meal Planner',
    body: [
      'TITLE OPTIONS',
      '1. Weekly Meal Planner & Budget Printable PDF, Minimalist Grocery List Template, Household Finance Organizer, Instant Download US Letter A4',
      '2. Minimalist Weekly Budget Tracker & Meal Plan Printable, Canva Editable Household Organizer, Pantry & Bill Planner PDF',
      '',
      'LISTING DESCRIPTION',
      'Bring calm, predictable structure to your week in ten minutes every Sunday. This Minimalist Weekly Budget & Meal Planner pairs your household grocery planning directly with your weekly cash-flow tracker—so dinner plans and spending limits work together on one clean desk sheet.',
      '',
      'WHAT IS INCLUDED',
      '• 12 Print-Ready PDF Pages in both US Letter (8.5 x 11 in) and A4 sizes',
      '• Editable Canva Template Link to customize colors, fonts, and headers',
      '• Weekly Meal Grid + Categorized Grocery Checklist',
      '• Zero-Based Weekly Budget Sheet & Bill Due-Date Calendar',
      '• Pantry & Freezer Inventory + Savings Milestone Tracker',
      '',
      'HIGHLIGHTS',
      '• Ink-friendly minimalist layout designed for home printers',
      '• Undated pages you can reprint every single week forever',
      '• Instant digital download with step-by-step printing guide',
    ].join('\n'),
    tags: [
      'weekly meal planner',
      'budget planner pdf',
      'grocery list print',
      'minimalist planner',
      'household budget',
      'printable organizer',
      'canva meal template',
      'us letter a4 pdf',
    ],
  },
  {
    productIndex: 1,
    type: 'social',
    title: 'TPT Social Campaign — 2nd Grade Phonics Centers',
    body: [
      'PINTEREST PIN 1',
      'Title: 2nd Grade Science of Reading Phonics Centers (Low-Prep Printable + Slides)',
      'Description: Save Sunday prep hours with 8 engaging vowel team and decoding literacy stations for 2nd grade classrooms. Includes decodable partner passages and quick exit tickets.',
      '',
      'INSTAGRAM CAPTION',
      'Need literacy centers that students can run independently while you pull small reading groups? These 8 Science of Reading phonics stations cover vowel teams, r-controlled vowels, and multisyllabic words with zero-fuss prep. Print once, laminate, or assign the included Google Slides.',
      '',
      'PROMO EMAIL',
      'Subject: Ready-to-run 2nd grade phonics centers for Monday morning',
      'Preview: 8 low-prep literacy stations + decodable passages inside.',
    ].join('\n'),
    tags: ['2nd grade phonics', 'science of reading', 'literacy centers', 'tpt ela bundle'],
  },
];

export interface SampleLaunchTaskSeed {
  productIndex: number;
  day: number;
  title: string;
  channel: string;
  description: string;
  completed: boolean;
}

export const SAMPLE_LAUNCH_TASKS: SampleLaunchTaskSeed[] = [
  {
    productIndex: 0,
    day: 1,
    title: 'Finalize front-loaded Etsy title and all 13 long-tail tags',
    channel: 'Etsy SEO',
    description:
      'Place the highest-intent buyer phrase in the first 40 characters and verify every tag is under 20 characters with zero duplicate single words.',
    completed: true,
  },
  {
    productIndex: 0,
    day: 2,
    title: 'Export 7-slide listing gallery with clear headline overlays',
    channel: 'Listing Visuals',
    description:
      'Pair the cover mockup with a "What Is Included" flatlay, close-up budget detail shot, US Letter/A4 spec graphic, and instant download instructions.',
    completed: true,
  },
  {
    productIndex: 0,
    day: 3,
    title: 'Publish listing and run live mobile thumbnail check',
    channel: 'Etsy Shop',
    description:
      'Publish the listing at introductory pricing and verify the cover headline reads cleanly at mobile search thumbnail size.',
    completed: false,
  },
  {
    productIndex: 0,
    day: 4,
    title: 'Schedule 3 vertical Pinterest idea & static pins',
    channel: 'Pinterest',
    description:
      'Upload 1000x1500 pins linking directly to the Etsy listing using distinct keyword angles (meal planning, grocery savings, Sunday reset).',
    completed: false,
  },
  {
    productIndex: 0,
    day: 5,
    title: 'Post short desk-reset carousel on Instagram & Facebook',
    channel: 'Instagram',
    description:
      'Show a 4-slide walkthrough of filling out Sunday dinner plans alongside the weekly budget column.',
    completed: false,
  },
  {
    productIndex: 0,
    day: 6,
    title: 'Send launch announcement email to subscriber list',
    channel: 'Email',
    description:
      'Share the launch story, include a screenshot of the weekly spread, and highlight the 48-hour early-bird bundle bonus.',
    completed: false,
  },
  {
    productIndex: 0,
    day: 7,
    title: 'Review Etsy search stats and refresh underperforming tags',
    channel: 'Analytics',
    description:
      'Inspect first-week impressions and click-through rate in Shop Stats; swap any zero-impression tags with adjacent long-tail phrases.',
    completed: false,
  },
];

export const LANDING_SAMPLE_PREVIEWS: Record<
  Marketplace,
  {
    label: string;
    productTitle: string;
    seoTitle: string;
    highlights: string[];
    tags: string[];
  }
> = {
  Etsy: {
    label: 'Etsy Digital Printable',
    productTitle: 'Minimalist Weekly Budget & Meal Planner',
    seoTitle:
      'Weekly Meal Planner & Budget Printable PDF, Minimalist Grocery List Template, Household Finance Organizer, Instant Download US Letter A4',
    highlights: [
      '12 ink-friendly PDF templates in US Letter and A4 plus editable Canva link',
      'Combines weekly meal grid, categorized grocery checklist, and cash-flow tracker',
      'Undated layouts designed for unlimited Sunday planning reprints',
    ],
    tags: [
      'weekly meal planner',
      'budget planner pdf',
      'grocery list print',
      'minimalist planner',
      'household budget',
      'us letter a4 pdf',
    ],
  },
  TPT: {
    label: 'Teachers Pay Teachers',
    productTitle: '2nd Grade Phonics & Fluency Literacy Centers',
    seoTitle: '2nd Grade Science of Reading Phonics Centers | Vowel Teams & Fluency Stations',
    highlights: [
      '68 printable pages plus 24 self-checking Google Slides for hybrid classrooms',
      'Targeted Science of Reading practice for vowel teams and multisyllabic decoding',
      'Includes decodable partner passages, quick-check exit tickets, and answer keys',
    ],
    tags: [
      '2nd grade phonics',
      'science of reading',
      'literacy centers',
      'vowel teams games',
      'fluency passages',
      'google slides ela',
    ],
  },
  KDP: {
    label: 'Amazon KDP Book',
    productTitle: 'Quiet Mornings: 90-Day Guided Mindfulness Journal',
    seoTitle:
      'Quiet Mornings: A 90-Day Guided Mindfulness, Gratitude, and Daily Habit Journal for Calm, Intentional Routines',
    highlights: [
      '90 undated morning and evening spreads on spacious 6 x 9 in cream pages',
      'Guided intention, gratitude, top-priority, and habit check-in prompts',
      'Twelve weekly reflection resets to build consistency without overwhelm',
    ],
    tags: [
      '90 day mindfulness journal',
      'guided morning gratitude book',
      'daily habit tracker paperback',
      'calm morning routine notebook',
      'undated self reflection journal',
    ],
  },
};
