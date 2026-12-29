import { createHash, randomBytes, createHmac, timingSafeEqual } from 'node:crypto';

export const COURSE_TITLE = 'From Zero to Deployed: Computing and AI for Absolute Beginners';
export const activeModules = { archived: { $ne: true } };
export const requiredModules = { ...activeModules, isToolkit: { $ne: true } };
export const hashSecret = (value: string) => createHash('sha256').update(value).digest('hex');
export const newSecret = () => randomBytes(32).toString('hex');
export const validEmail = (s: unknown): s is string => typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const validId = (s: unknown): s is string => typeof s === 'string' && /^[a-f0-9]{24}$/i.test(s);
export const textValue = (s: unknown, max = 1000) => typeof s === 'string' ? s.trim().slice(0, max) : '';
export function httpsUrl(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
export function paymentMatches(p: {reference: string; amount: number; currency: string}, data: Record<string, unknown>) {
  return data.status === 'success' && data.reference === p.reference && data.amount === p.amount && data.currency === p.currency;
}
export function validSignature(body: string, signature: string, secret: string) {
  if (!/^[a-f0-9]{128}$/i.test(signature) || !secret) return false;
  const expected = createHmac('sha512', secret).update(body).digest();
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}
export function csvCell(value: unknown) {
  let s = String(value ?? '');
  if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function progressSummary(ids: string[], records: {moduleId: unknown; completed?: boolean; quizPassed?: boolean; quizScore?: number | null}[]) {
  const required = new Set(ids);
  const relevant = records.filter(r => required.has(String(r.moduleId)));
  const completed = new Set(relevant.filter(r => r.completed).map(r => String(r.moduleId))).size;
  const passed = new Set(relevant.filter(r => r.quizPassed).map(r => String(r.moduleId))).size;
  const percent = ids.length ? Math.round(completed / ids.length * 100) : 0;
  const points = completed * 100 + passed * 25;
  const badges = [passed > 0 && 'Quiz achiever', completed > 0 && 'First milestone', percent >= 50 && 'Halfway there', percent === 100 && 'Course champion'].filter(Boolean) as string[];
  return { completed, passed, percent, points, badges };
}
