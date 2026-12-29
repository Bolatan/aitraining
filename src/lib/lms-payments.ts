import { Payment, CourseSettings } from '@/models/lms';
import { User } from '@/models';
import { appUrl, HttpError } from './lms-security';
import { COURSE_TITLE, newSecret, paymentMatches } from './lms-core';
import type { TokenPayload } from './auth';

export async function courseSettings() {
  const config = await CourseSettings.findById('primary').lean();
  return { title: config?.title || COURSE_TITLE, description: config?.description || '', priceKobo: config?.priceKobo || 0 };
}
async function paystack(path: string, body?: object) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new HttpError(503, 'Online payments are not configured.');
  const response = await fetch('https://api.paystack.co' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000), cache: 'no-store',
  });
  const result = await response.json();
  if (!response.ok || result.status !== true || !result.data) throw new HttpError(502, 'Payment provider request failed.');
  return result.data as Record<string, unknown>;
}
export async function startPayment(user: TokenPayload) {
  if (user.verificationRequired && !user.emailVerified) throw new HttpError(403, 'Verify your email before paying.');
  if (user.isAuthorized || user.isAdmin) throw new HttpError(409, 'You already have course access.');
  const { priceKobo } = await courseSettings();
  if (!Number.isSafeInteger(priceKobo) || priceKobo <= 0) throw new HttpError(503, 'Course pricing has not been configured.');
  const reference = 'training-' + newSecret();
  await Payment.create({ reference, userId: user.userId, amount: priceKobo, currency: 'NGN' });
  try {
    const data = await paystack('/transaction/initialize', {
      email: user.email, amount: priceKobo, reference, currency: 'NGN', callback_url: appUrl('/learning?payment=return'),
    });
    const url = new URL(String(data.authorization_url));
    if (url.protocol !== 'https:' || url.hostname !== 'checkout.paystack.com') throw new HttpError(502, 'Invalid payment checkout URL.');
    return { checkoutUrl: url.href, reference };
  } catch (error) {
    await Payment.updateOne({ reference, status: 'pending' }, { $set: { status: 'failed' } });
    throw error;
  }
}
export async function verifyPayment(reference: string, userId?: string) {
  if (!/^training-[a-f0-9]{64}$/.test(reference)) throw new HttpError(400, 'Invalid payment reference.');
  const payment = await Payment.findOne({ reference, ...(userId ? { userId } : {}) });
  if (!payment) throw new HttpError(404, 'Payment not found.');
  // Verify with the provider, even for webhook events; never rely on browser parameters.
  const data = await paystack('/transaction/verify/' + encodeURIComponent(reference));
  if (!paymentMatches({ reference: payment.reference, amount: payment.amount, currency: payment.currency || 'NGN' }, data)) throw new HttpError(409, 'Payment not yet confirmed or details do not match.');
  // Do not re-grant an administrator-revoked entitlement on every repeated verification.
  // Record paid first; if the enrolment update fails, retries resume until paidAt is set.
  const claimed = await Payment.findOneAndUpdate({ reference, paidAt: null }, { $set: { status: 'paid' } }, { new: true });
  if (claimed) {
    await User.updateOne({ _id: payment.userId, enrolledPaymentRefs: { $ne: reference } }, { $set: { isAuthorized: true }, $addToSet: { enrolledPaymentRefs: reference } });
    await Payment.updateOne({ reference, paidAt: null }, { $set: { paidAt: new Date() } });
  }
  return { message: 'Payment verified. Course enrolment confirmed.' };
}
