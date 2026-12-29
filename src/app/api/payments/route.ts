import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { HttpError, rateLimit } from '@/lib/lms-security';
import { startPayment, verifyPayment } from '@/lib/lms-payments';
export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) throw new HttpError(401, 'Sign in first.');
    await rateLimit('payments:' + user.userId, 20);
    const body = await req.json();
    if (body.action === 'start') return NextResponse.json(await startPayment(user));
    if (body.action === 'verify' && typeof body.reference === 'string') return NextResponse.json(await verifyPayment(body.reference, user.userId));
    throw new HttpError(400, 'Invalid payment action.');
  } catch (error) {
    return NextResponse.json({ error: error instanceof HttpError ? error.message : 'Payment request failed.' }, { status: error instanceof HttpError ? error.status : 500 });
  }
}
