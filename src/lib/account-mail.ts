import { User } from '@/models';
import { hashSecret, newSecret } from './lms-core';
import { appUrl, sendEmail } from './lms-security';
export async function issueAccountEmail(userId: string, email: string, kind: 'verify' | 'reset') {
  const token = newSecret();
  const hash = hashSecret(token);
  const expiry = new Date(Date.now() + (kind === 'verify' ? 24 * 60 : 30) * 60_000);
  const link = appUrl('/account?mode=' + kind + '#token=' + token);
  await User.updateOne({ _id: userId }, { $set: { [kind + 'Hash']: hash, [kind + 'Expires']: expiry } });
  await sendEmail(email,
    kind === 'verify' ? 'Verify your training account' : 'Reset your training account password',
    (kind === 'verify' ? 'Verify your email: ' : 'Reset your password: ') + link + '\nIf you did not request this, ignore this message.');
}
