import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { connectToDatabase } from './db';
import { User } from '@/models';
import { validId } from './lms-core';

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  isAdmin: boolean;
  isAuthorized: boolean;
  role?: 'admin' | 'tutor' | 'student';
  emailVerified?: boolean;
  verificationRequired?: boolean;
  sessionVersion?: number;
}
function secret() {
  const key = process.env.JWT_SECRET;
  if (key) return key;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be configured.');
  return 'local-development-only-not-for-production';
}
export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, secret(), { expiresIn: '7d', algorithm: 'HS256' });
}
export function verifyToken(token: string): TokenPayload | null {
  try { return jwt.verify(token, secret(), { algorithms: ['HS256'] }) as TokenPayload; }
  catch { return null; }
}
export async function getUserFromRequest(req?: NextRequest): Promise<TokenPayload | null> {
  const token = req
    ? (req.headers.get('authorization')?.startsWith('Bearer ') ? req.headers.get('authorization')!.slice(7) : req.cookies.get('token')?.value)
    : (await cookies()).get('token')?.value;
  if (!token) return null;
  const parsed = verifyToken(token);
  if (!parsed || !validId(parsed.userId)) return null;
  await connectToDatabase();
  const user = await User.findById(parsed.userId).select('name email isAdmin isAuthorized role emailVerifiedAt verificationRequired sessionVersion');
  if (!user || (parsed.sessionVersion ?? 0) !== (user.sessionVersion ?? 0)) return null;
  return {
    userId: String(user._id), email: user.email, name: user.name, isAdmin: user.isAdmin,
    isAuthorized: !!(user.isAuthorized && (!user.verificationRequired || user.emailVerifiedAt)) || user.isAdmin,
    role: user.isAdmin ? 'admin' : user.role === 'tutor' ? 'tutor' : 'student',
    emailVerified: !!user.emailVerifiedAt, verificationRequired: !!user.verificationRequired, sessionVersion: user.sessionVersion ?? 0,
  };
}
