import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { learnerData } from '@/lib/lms-data';
import { learnerAction } from '@/lib/lms-actions';
import { HttpError } from '@/lib/lms-security';
function errorResponse(error: unknown) { return NextResponse.json({ error: error instanceof HttpError ? error.message : 'Learning request failed.' }, { status: error instanceof HttpError ? error.status : (error as { code?: number })?.code === 11000 ? 409 : 500 }); }
export async function GET(req: NextRequest) {
  try { const user = await getUserFromRequest(req); if (!user) throw new HttpError(401, 'Sign in first.'); return NextResponse.json(await learnerData(user), { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch (error) { return errorResponse(error); }
}
export async function POST(req: NextRequest) {
  try { const user = await getUserFromRequest(req); if (!user) throw new HttpError(401, 'Sign in first.'); return NextResponse.json(await learnerAction(user, await req.json())); }
  catch (error) { return errorResponse(error); }
}
