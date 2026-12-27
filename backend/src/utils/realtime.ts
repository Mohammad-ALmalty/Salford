import { Request } from 'express';

/** يخبر كل التطبيقات المفتوحة أن محتوى الداشبورد تغيّر حتى تعيد تحميله فوراً */
export const notifyContentChanged = (
  req: Request,
  scope: 'config' | 'courses' | 'categories' | 'users'
): void => {
  req.app.get('io')?.emit('content_updated', { scope });
};
