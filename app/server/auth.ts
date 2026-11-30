import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response, NextFunction } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface AuthenticatedUser {
  uid: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUser;
}

interface FirebaseAppletConfig {
  projectId: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error('firebase-applet-config.json not found on server.');
  }
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as FirebaseAppletConfig;
  if (!parsed.projectId || parsed.projectId === 'remixed-project-id') {
    throw new Error('Firebase projectId is missing or unconfigured.');
  }
  return parsed.projectId;
}

function getFirebaseAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }
  const projectId = loadFirebaseProjectId();
  return initializeApp({ projectId });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token || token.length > 8192) {
      res.status(401).json({ error: 'Invalid authentication token.' });
      return;
    }

    const adminApp = getFirebaseAdminApp();
    const decoded = await getAuth(adminApp).verifyIdToken(token);

    if (decoded.email_verified === false) {
      res.status(403).json({ error: 'Verified email address is required to access Studio AI.' });
      return;
    }

    req.authUser = {
      uid: decoded.uid,
      email: decoded.email ?? '',
    };
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Token verification failed.';
    res.status(401).json({ error: `Session expired or invalid: ${message}` });
  }
}

const rateWindows = new Map<string, number[]>();

export function rateLimitByUser(maxRequests = 30, windowMs = 60_000) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const uid = req.authUser?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    const now = Date.now();
    const cutoff = now - windowMs;
    const history = (rateWindows.get(uid) ?? []).filter((ts) => ts > cutoff);
    if (history.length >= maxRequests) {
      res.status(429).json({
        error: 'Rate limit reached for AI generation. Please wait a moment and try again.',
      });
      return;
    }
    history.push(now);
    rateWindows.set(uid, history);
    next();
  };
}
