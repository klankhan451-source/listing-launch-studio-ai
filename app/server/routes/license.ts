import { Router, type Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../auth.ts';
import { activateCode, claimCode } from '../license.ts';
import { getPlanSummary, setPlanPro } from '../planStore.ts';

export const licenseRouter = Router();

licenseRouter.post('/claim', async (req, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const result = await claimCode(body.email, body.claimKey);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ code: result.code });
});

licenseRouter.get('/plan', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const uid = req.authUser?.uid;
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  res.json({ data: { usage: await getPlanSummary(uid) } });
});

licenseRouter.post('/activate', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const uid = req.authUser?.uid;
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const result = await activateCode(uid, req.authUser?.email ?? '', body.code);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  const usage = await setPlanPro(uid, result.expiresAt);
  res.json({ data: { ok: true, usage } });
});
