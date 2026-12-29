import { Session } from '@/models';
import type { TokenPayload } from './auth';
export async function roomAllowed(user: TokenPayload, roomId?: string | null, sessionId?: string | null) {
  const session = sessionId ? await Session.findById(sessionId) : roomId ? await Session.findOne({ roomId }) : null;
  if (!session || roomId && session.roomId !== roomId || session.status === 'cancelled') return null;
  return user.isAdmin || String(session.studentId) === user.userId || String(session.adminId) === user.userId ? session : null;
}
