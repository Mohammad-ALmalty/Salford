import { Request, Response } from 'express';
import AppConfig from '../models/appConfig.model';
import { APP_CONFIG_DEFAULTS, mergeConfig } from '../config/appConfig.defaults';
import { notifyContentChanged } from '../utils/realtime';

const HEX = /^#[0-9a-f]{6}$/i;

export const getConfig = async (_req: Request, res: Response): Promise<void> => {
  try {
    const doc = await AppConfig.findOne({ key: 'main' }).lean();
    res.json({ success: true, data: mergeConfig(APP_CONFIG_DEFAULTS, doc?.content) });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const content = mergeConfig(APP_CONFIG_DEFAULTS, req.body);

    const badColor = Object.entries(content.colors).find(([, value]) => !HEX.test(value));
    if (badColor) {
      res.status(400).json({ success: false, error: `Invalid color for "${badColor[0]}". Use #RRGGBB.` });
      return;
    }
    if (content.onboarding.length === 0) {
      res.status(400).json({ success: false, error: 'At least one onboarding slide is required.' });
      return;
    }
    if (!content.payment.methods.some(m => m.enabled)) {
      res.status(400).json({ success: false, error: 'Enable at least one payment method.' });
      return;
    }

    await AppConfig.updateOne({ key: 'main' }, { $set: { content } }, { upsert: true });
    notifyContentChanged(req, 'config');
    res.json({ success: true, data: content });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
