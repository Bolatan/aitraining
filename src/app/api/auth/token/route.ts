import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { AccessGrant } from '@/models/lms';
import { User } from '@/models';
import { hashSecret } from '@/lib/lms-core';
import { HttpError, rateLimit } from '@/lib/lms-security';

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) throw new HttpError(401, 'Sign in first.');
    if (user.verificationRequired && !user.emailVerified) throw new HttpError(403, 'Verify your email first.');
    if (user.isAuthorized) return NextResponse.json({ message: 'Account is already authorized.' });
    await rateLimit('redeem:' + user.userId, 10);
    const { token } = await req.json();
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token.trim())) throw new HttpError(400, 'Invalid or expired access code.');
    const grant = await AccessGrant.findOneAndUpdate({
      hash: hashSecret(token.trim().toLowerCase()), expiresAt: { $gt: new Date() }, revokedAt: null,
      $and: [{ $or: [{ email: null }, { email: user.email }] }, { redeemedBy: null }],
    }, { $set: { redeemedBy: user.userId, redeemedAt: new Date() } }, { new: true });
    if (!grant) throw new HttpError(400, 'Invalid or expired access code.');
    await User.updateOne({ _id: user.userId }, { $set: { isAuthorized: true } });
    return NextResponse.json({ message: 'Access code accepted. Course content unlocked.' });
  } catch (error) {
    return NextResponse.json({ error: error instanceof HttpError ? error.message : 'Access code redemption failed.' }, { status: error instanceof HttpError ? error.status : 500 });
  }
}
