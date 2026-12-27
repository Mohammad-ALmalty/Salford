import { NextFunction, Request, Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

/**
 * الحماية تُفعَّل من ملف .env:
 *   ADMIN_EMAILS=a@x.com,b@y.com  → عمليات الداشبورد لهذه الحسابات فقط
 *   REQUIRE_AUTH=true             → كل مستخدم يصل لبياناته فقط
 */
const adminEmails = () =>
  (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);

export const isAdminProtected = () => adminEmails().length > 0;
export const isUserProtected = () => process.env.REQUIRE_AUTH === 'true';

type Identity = { uid: string; email?: string; emailVerified: boolean };

export const verifyToken = async (token?: string): Promise<Identity | null> => {
  if (!token) return null;
  try {
    // التحقق من الـ ID token يحتاج projectId فقط ولا يحتاج service account
    if (!getApps().length) {
      initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || 'my-csc-2805' });
    }
    const decoded = await getAuth().verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email?.toLowerCase(),
      emailVerified: decoded.email_verified === true,
    };
  } catch {
    return null;
  }
};

const identify = (req: Request) =>
  verifyToken(req.headers.authorization?.replace(/^Bearer\s+/i, ''));

// البريد يجب أن يكون موثّقاً، وإلا يستطيع أي شخص التسجيل ببريد الأدمن
export const isAdmin = (id: Identity | null) =>
  !!id?.email && id.emailVerified && adminEmails().includes(id.email);

export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!isAdminProtected()) return next();
  if (isAdmin(await identify(req))) return next();
  res.status(403).json({ success: false, error: 'Admin access required' });
};

/** يتأكد أن صاحب الطلب هو نفسه المستخدم المذكور فيه (أو أدمن) */
export const requireSelf =
  (getUid: (req: Request) => unknown) =>
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isUserProtected()) return next();
    const id = await identify(req);
    if (id && (id.uid === (await getUid(req)) || isAdmin(id))) return next();
    res.status(401).json({ success: false, error: 'Unauthorized' });
  };
