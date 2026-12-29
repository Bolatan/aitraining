import { RateBucket, CompanyMember } from '@/models/lms';
import { User } from '@/models';
import { hashSecret } from './lms-core';
import type { TokenPayload } from './auth';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function requireAdmin(user: TokenPayload) {
  if (!user.isAdmin) throw new HttpError(403, 'Administrator access required.');
}
export function requireStaff(user: TokenPayload) {
  if (!user.isAdmin && user.role !== 'tutor') throw new HttpError(403, 'Tutor or administrator access required.');
}
export function requireCourse(user: TokenPayload) {
  if (!user.isAdmin && (!user.isAuthorized || user.verificationRequired && !user.emailVerified)) throw new HttpError(403, 'Verify your email and enrol before accessing course resources.');
}
export async function requireStudentScope(user: TokenPayload, studentId: string) {
  requireStaff(user);
  const student = await User.findOne({ _id: studentId, isAdmin: false, role: { $ne: 'tutor' }, ...(user.isAdmin ? {} : { tutorId: user.userId }) });
  if (!student) throw new HttpError(404, 'Student not found in your assigned roster.');
  return student;
}
export async function rateLimit(key: string, max: number, windowSeconds = 3600) {
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const _id = hashSecret(key + ':' + bucket);
  const expiresAt = new Date((bucket + 2) * windowSeconds * 1000);
  try {
    const record = await RateBucket.findOneAndUpdate({ _id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt } }, { upsert: true, new: true, setDefaultsOnInsert: false });
    if (!record || (record.count ?? 0) > max) throw new HttpError(429, 'Too many attempts. Try again later.');
  } catch (error) {
    if ((error as {code?: number}).code !== 11000) throw error;
    const record = await RateBucket.findOneAndUpdate({ _id }, { $inc: { count: 1 } }, { new: true });
    if (!record || (record.count ?? 0) > max) throw new HttpError(429, 'Too many attempts. Try again later.');
  }
}
export async function enrolCorporate(userId: string, email: string) {
  // Verification proves ownership before a pending corporate invitation grants access.
  const invitations = await CompanyMember.find({ email, enrolledAt: null });
  if (!invitations.length) return;
  await User.updateOne({ _id: userId, isAdmin: false, role: { $ne: 'tutor' } }, { $set: { isAuthorized: true } });
  await CompanyMember.updateMany({ email, enrolledAt: null }, { $set: { userId, enrolledAt: new Date() } });
}
export function appUrl(path: string) {
  const origin = process.env.APP_URL || (process.env.NODE_ENV !== 'production' ? 'http://localhost:3000' : '');
  if (!origin) throw new HttpError(503, 'APP_URL is not configured.');
  const base = new URL(origin);
  if (process.env.NODE_ENV === 'production' && base.protocol !== 'https:') throw new HttpError(503, 'APP_URL must use HTTPS.');
  return new URL(path, base).href;
}
export async function sendEmail(to: string, subject: string, text: string, idempotencyKey?: string) {
  const apiKey = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new HttpError(503, 'Email delivery is not configured.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    body: JSON.stringify({ from, to: [to], subject, text }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new HttpError(502, 'Email delivery failed. Please retry later.');
}
