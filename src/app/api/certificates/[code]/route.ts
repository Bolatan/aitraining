import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Certificate } from '@/models/lms';
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[a-f0-9]{64}$/.test(code)) return NextResponse.json({ error: 'Certificate not found.' }, { status: 404 });
  try {
    await connectToDatabase();
    const cert = await Certificate.findOne({ code }).select('code learnerName courseTitle issuedAt revokedAt').lean();
    if (!cert || cert.revokedAt) return NextResponse.json({ error: cert ? 'Certificate revoked.' : 'Certificate not found.' }, { status: 404 });
    return NextResponse.json({ certificate: cert }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'Verification unavailable.' }, { status: 503 }); }
}
