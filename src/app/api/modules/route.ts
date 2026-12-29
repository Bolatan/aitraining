import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ModuleModel } from '@/models';
import { getUserFromRequest } from '@/lib/auth';
import { moduleView } from '@/lib/module-access';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const user = await getUserFromRequest(req);
    const modules = await ModuleModel.find({ archived: { $ne: true } }).sort({ order: 1 });
    return NextResponse.json({ modules: modules.map(m => moduleView(m, user)) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: unknown) {
    console.error('Fetch modules error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
