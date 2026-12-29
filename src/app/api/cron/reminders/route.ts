import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Session, User } from '@/models';
import { SessionReminder } from '@/models/lms';
import { appUrl, sendEmail } from '@/lib/lms-security';
import { hashSecret } from '@/lib/lms-core';
import { smtpConfigured } from '@/lib/smtp-mail';
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== 'Bearer ' + process.env.CRON_SECRET) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!smtpConfigured() || !process.env.APP_URL) return NextResponse.json({ error: 'Email delivery is not configured.' }, { status: 503 });
  await connectToDatabase();
  const now = new Date();
  const sessions = await Session.find({ status: 'scheduled', startTime: { $gte: now, $lte: new Date(now.getTime() + 24 * 3600000) } }).sort({ startTime: 1 }).limit(100);
  let sent = 0, failed = 0;
  for (const session of sessions) {
    for (const userId of [session.studentId, session.adminId]) {
      const user = await User.findById(userId).select('email');
      if (!user) continue;
      const key = hashSecret(String(session._id) + ':' + session.startTime.toISOString() + ':' + String(userId));
      try {
        await SessionReminder.updateOne({ key }, { $setOnInsert: { key, sessionId: session._id, userId } }, { upsert: true });
        const claim = await SessionReminder.findOneAndUpdate({ key, sentAt: null, $or: [{ claimedUntil: null }, { claimedUntil: { $lt: now } }] }, { $set: { claimedUntil: new Date(Date.now() + 5 * 60000) } });
        if (!claim) continue;
        await sendEmail(user.email, 'Upcoming mentorship session', session.title + '\nStarts: ' + session.startTime.toLocaleString('en-NG', { timeZone: 'Africa/Lagos' }) + ' WAT\n' + appUrl('/sessions'), key);
        await SessionReminder.updateOne({ key }, { $set: { sentAt: new Date() }, $unset: { claimedUntil: 1 } });
        sent++;
      } catch { failed++; await SessionReminder.updateOne({ key, sentAt: null }, { $unset: { claimedUntil: 1 } }); }
    }
  }
  return NextResponse.json({ sessions: sessions.length, sent, failed });
}
