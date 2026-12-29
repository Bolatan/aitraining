import { Certificate } from '@/models/lms';
import { connectToDatabase } from '@/lib/db';
import Link from 'next/link';
import PrintCertificate from './print';
export const dynamic = 'force-dynamic';
export default async function CertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[a-f0-9]{64}$/.test(code)) return <main className="p-12">Invalid certificate reference.</main>;
  await connectToDatabase();
  const certificate = await Certificate.findOne({ code }).lean();
  if (!certificate || certificate.revokedAt) return <main className="p-12">Certificate not found or revoked. <Link href="/">Return to home</Link></main>;
  return <main className="min-h-screen bg-white text-slate-900 p-6 sm:p-12">
    <div className="mx-auto max-w-4xl border-8 border-indigo-900 p-10 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-indigo-700">Tech Trends Learning</p>
      <h1 className="mt-8 text-4xl font-bold">Certificate of Completion</h1>
      <p className="mt-8">Awarded to</p><p className="mt-3 text-3xl font-bold">{certificate.learnerName}</p>
      <p className="mt-8">For completing</p><p className="mt-3 text-xl font-semibold">{certificate.courseTitle}</p>
      <p className="mt-8">Issued {certificate.issuedAt?.toLocaleDateString('en-NG', { timeZone: 'Africa/Lagos' })}</p>
      <p className="mt-4 text-xs break-all">Verification reference: {certificate.code}</p>
      <p className="mt-2 text-sm text-emerald-700 font-semibold">Valid certificate</p>
    </div>
    <div className="mt-6 flex justify-center gap-4 print:hidden"><PrintCertificate/><Link href="/" className="rounded border px-4 py-2">Home</Link></div>
  </main>;
}
