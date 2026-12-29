import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { staffData } from '@/lib/lms-data';
import { staffAction } from '@/lib/lms-actions';
import { HttpError, requireStaff } from '@/lib/lms-security';
import { csvCell } from '@/lib/lms-core';
function errorResponse(error: unknown) { const conflict = (error as { code?: number })?.code === 11000; return NextResponse.json({ error: error instanceof HttpError ? error.message : conflict ? 'A record with those unique details already exists.' : 'Management request failed.' }, { status: error instanceof HttpError ? error.status : conflict ? 409 : 500 }); }
export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) throw new HttpError(401, 'Sign in first.');
    requireStaff(user);
    const data = await staffData(user);
    if (req.nextUrl.searchParams.get('format') === 'csv') {
      const rows = [['Name','Email','Enrolled','Modules completed','Quiz passes','Completion %','Points','Module','Quiz score %','Quiz passed','Approved','Completed','Completion date'], ...data.students.flatMap(s => s.details.map(m => [s.name,s.email,s.isAuthorized ? 'Yes' : 'No',s.completed,s.passed,s.percent,s.points,m.title,m.score,m.quizPassed?'Yes':'No',m.approved?'Yes':'No',m.completed?'Yes':'No',m.completedAt?.toISOString() || '']))];
      return new NextResponse('\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="learning-report.csv"', 'Cache-Control': 'private, no-store' } });
    }
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return errorResponse(error); }
}
export async function POST(req: NextRequest) {
  try { const user = await getUserFromRequest(req); if (!user) throw new HttpError(401, 'Sign in first.'); return NextResponse.json(await staffAction(user, await req.json())); }
  catch (error) { return errorResponse(error); }
}
