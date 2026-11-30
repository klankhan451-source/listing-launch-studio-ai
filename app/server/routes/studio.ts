import { Router } from 'express';
import type { Response } from 'express';
import { requireAuth, rateLimitByUser, type AuthenticatedRequest } from '../auth.ts';
import { validateProductContext, validateQualityCheckInput } from '../validation.ts';
import {
  generateListingCopy,
  generateSocialCampaign,
  generateImageShotList,
  generateSevenDayLaunchPlan,
  runQualityCheck,
  formatGeminiError,
} from '../gemini.ts';

export const studioRouter = Router();

studioRouter.use(requireAuth);
studioRouter.use(rateLimitByUser(30, 60_000));

function sendValidationOrApiError(res: Response, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unexpected server error.';
  if (
    message.includes('required') ||
    message.includes('Marketplace') ||
    message.includes('Price') ||
    message.includes('Invalid request') ||
    message.includes('paste a listing')
  ) {
    res.status(400).json({ error: message });
    return;
  }
  const formatted = formatGeminiError(error);
  res.status(formatted.status).json({
    error: formatted.message,
    details: formatted.details,
  });
}

studioRouter.post('/listing', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const context = validateProductContext(req.body);
    const result = await generateListingCopy(context);
    res.json({
      ownerUid: req.authUser?.uid,
      marketplace: context.marketplace,
      data: result,
    });
  } catch (error) {
    sendValidationOrApiError(res, error);
  }
});

studioRouter.post('/social', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const context = validateProductContext(req.body);
    const result = await generateSocialCampaign(context);
    res.json({
      ownerUid: req.authUser?.uid,
      marketplace: context.marketplace,
      data: result,
    });
  } catch (error) {
    sendValidationOrApiError(res, error);
  }
});

studioRouter.post('/image-plan', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const context = validateProductContext(req.body);
    const result = await generateImageShotList(context);
    res.json({
      ownerUid: req.authUser?.uid,
      marketplace: context.marketplace,
      data: result,
    });
  } catch (error) {
    sendValidationOrApiError(res, error);
  }
});

studioRouter.post('/launch-plan', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const context = validateProductContext(req.body);
    const result = await generateSevenDayLaunchPlan(context);
    res.json({
      ownerUid: req.authUser?.uid,
      marketplace: context.marketplace,
      data: result,
    });
  } catch (error) {
    sendValidationOrApiError(res, error);
  }
});

studioRouter.post('/quality-check', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const input = validateQualityCheckInput(req.body);
    const result = await runQualityCheck(input);
    res.json({
      ownerUid: req.authUser?.uid,
      marketplace: input.marketplace,
      data: result,
    });
  } catch (error) {
    sendValidationOrApiError(res, error);
  }
});
