import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { User } from '@/models';
import { connectToDatabase } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { hashSecret, validEmail } from '@/lib/lms-core';
import { HttpError, enrolCorporate, rateLimit } from '@/lib/lms-security';
import { issueAccountEmail } from '@/lib/account-mail';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const action = body.action;
    const generic = 'If the account exists, a link will be sent to its email address.';
    if (action === 'request-reset' || action === 'request-verification') {
      if (!validEmail(body.email)) throw new HttpError(400, 'Enter a valid email address.');
      const email = body.email.trim().toLowerCase();
      await rateLimit('account-mail:' + email, 4);
      await rateLimit('account-mail-ip:' + (req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'), 25);
      const user = await User.findOne({ email });
      if (user && (action === 'request-reset' || !user.emailVerifiedAt)) {
        // Suppress account-specific provider errors to avoid account enumeration.
        try { await issueAccountEmail(String(user._id), email, action === 'request-reset' ? 'reset' : 'verify'); }
        catch { console.warn('Account email delivery unavailable.'); }
      }
      return NextResponse.json({ message: generic });
    }
    if (action !== 'verify' && action !== 'reset') throw new HttpError(400, 'Invalid account action.');
    await rateLimit('account-token-ip:' + (req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'), 20);
    if (typeof body.token !== 'string' || !/^[a-f0-9]{64}$/.test(body.token)) throw new HttpError(400, 'Invalid or expired link.');
    const tokenHash = hashSecret(body.token);
    if (action === 'reset') {
      if (typeof body.password !== 'string' || body.password.length < 10 || Buffer.byteLength(body.password) > 72) throw new HttpError(400, 'Use at least 10 characters and at most 72 bytes.');
      const match = await User.findOneAndUpdate({ resetHash: tokenHash, resetExpires: { $gt: new Date() } }, {
        $set: { passwordHash: await bcrypt.hash(body.password, 12) }, $inc: { sessionVersion: 1 }, $unset: { resetHash: 1, resetExpires: 1 },
      });
      if (!match) throw new HttpError(400, 'Invalid or expired link.');
      const res = NextResponse.json({ message: 'Password reset. Sign in with your new password.' });
      res.cookies.delete('token');
      return res;
    }
    const match = await User.findOneAndUpdate({ verifyHash: tokenHash, verifyExpires: { $gt: new Date() } }, {
      $set: { emailVerifiedAt: new Date() }, $unset: { verifyHash: 1, verifyExpires: 1 },
    });
    if (!match) throw new HttpError(400, 'Invalid or expired link.');
    await enrolCorporate(String(match._id), match.email);
    return NextResponse.json({ message: 'Email verified. You can now enrol or redeem an access code.' });
  } catch (error) {
    return NextResponse.json({ error: error instanceof HttpError ? error.message : 'Account request failed.' }, { status: error instanceof HttpError ? error.status : 500 });
  }
}
export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  return NextResponse.json({ email: user?.email || '', verified: !!user?.emailVerified });
}
