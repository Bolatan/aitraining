import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { validSignature } from '@/lib/lms-core';
import { verifyPayment } from '@/lib/lms-payments';
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get('x-paystack-signature') || '', process.env.PAYSTACK_SECRET_KEY || '')) return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  try {
    const event = JSON.parse(raw);
    if (event.event === 'charge.success' && typeof event.data?.reference === 'string' && event.data.reference.startsWith('training-')) {
      await connectToDatabase();
      await verifyPayment(event.data.reference);
    }
    return NextResponse.json({ received: true });
  } catch { return NextResponse.json({ error: 'Payment confirmation failed; retry.' }, { status: 500 }); }
}
