import fs from 'node:fs';
import path from 'node:path';

export const FREE_GENERATION_LIMIT = 5;

export interface PlanRecord {
  generationsUsed: number;
  plan: 'free' | 'pro';
  proExpiresAt?: string; updatedAt: string;
}

export interface PlanSummary {
  generationsUsed: number;
  generationLimit: number;
  remaining: number; proExpiresAt?: string;
  plan: 'free' | 'pro';
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const PLAN_FILE = path.join(DATA_DIR, 'studio-plans.json');

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(fn: () => T): Promise<T> {
  const next = writeQueue.then(() => fn());
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function ensureStore(): Record<string, PlanRecord> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PLAN_FILE)) {
    fs.writeFileSync(PLAN_FILE, JSON.stringify({}, null, 2), 'utf-8');
    return {};
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(PLAN_FILE, 'utf-8')) as Record<string, PlanRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(data: Record<string, PlanRecord>): void {
  const tmpFile = `${PLAN_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, PLAN_FILE);
}

function toSummary(record?: PlanRecord): PlanSummary {
  const generationsUsed = record?.generationsUsed ?? 0;
  const proExpired = record?.plan === 'pro' && !!record.proExpiresAt && Date.parse(record.proExpiresAt) <= Date.now(); const plan = proExpired ? 'free' : record?.plan ?? 'free';
  return {
    generationsUsed,
    generationLimit: FREE_GENERATION_LIMIT,
    remaining: Math.max(0, FREE_GENERATION_LIMIT - generationsUsed), proExpiresAt: record?.proExpiresAt,
    plan,
  };
}

export async function getPlanSummary(uid: string): Promise<PlanSummary> {
  return enqueue(() => toSummary(ensureStore()[uid]));
}

export async function checkCanGenerate(
  uid: string
): Promise<{ allowed: boolean; usage: PlanSummary }> {
  return enqueue(() => {
    const summary = toSummary(ensureStore()[uid]);
    const allowed = summary.plan === 'pro' || summary.generationsUsed < FREE_GENERATION_LIMIT;
    return { allowed, usage: summary };
  });
}

export async function incrementGenerations(uid: string): Promise<PlanSummary> {
  return enqueue(() => {
    const store = ensureStore();
    const existing = store[uid] ?? {
      generationsUsed: 0,
      plan: 'free' as const,
      updatedAt: new Date().toISOString(),
    };
    const updated: PlanRecord = {
      generationsUsed: existing.generationsUsed + 1,
      plan: existing.plan, proExpiresAt: existing.proExpiresAt,
      updatedAt: new Date().toISOString(),
    };
    store[uid] = updated;
    writeStore(store);
    return toSummary(updated);
  });
}

export async function setPlanPro(uid: string, proExpiresAt?: string): Promise<PlanSummary> {
  return enqueue(() => {
    const store = ensureStore();
    const existing = store[uid] ?? {
      generationsUsed: 0,
      plan: 'free' as const,
      updatedAt: new Date().toISOString(),
    };
    const updated: PlanRecord = {
      generationsUsed: existing.generationsUsed,
      plan: 'pro', proExpiresAt,
      updatedAt: new Date().toISOString(),
    };
    store[uid] = updated;
    writeStore(store);
    return toSummary(updated);
  });
}
