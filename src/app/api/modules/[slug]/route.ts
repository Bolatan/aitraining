import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { ModuleModel } from '@/models';
import { getUserFromRequest } from '@/lib/auth';
import { moduleView } from '@/lib/module-access';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    await connectToDatabase();

    const user = await getUserFromRequest(req);
    const moduleDoc = await ModuleModel.findOne({ slug, archived: { $ne: true } });

    if (!moduleDoc) {
      return NextResponse.json({ error: 'Module not found' }, { status: 404 });
    }

    return NextResponse.json({ module: moduleView(moduleDoc, user) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: unknown) {
    console.error('Fetch module error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
