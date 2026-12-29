import { ModuleModel, Progress, Session, User, CapstoneSubmission } from '@/models';
import { Assignment, Submission, Discussion, Reply, AccessGrant, Certificate, Company, CompanyMember, Video, Payment } from '@/models/lms';
import { activeModules, requiredModules, progressSummary } from './lms-core';
import { courseSettings } from './lms-payments';
import type { TokenPayload } from './auth';
import { smtpConfigured } from './smtp-mail';

export async function learnerData(user: TokenPayload) {
  const [settings, payments] = await Promise.all([courseSettings(), Payment.find({ userId: user.userId }).select('reference amount currency status paidAt createdAt').sort({ createdAt: -1 }).limit(30).lean()]);
  const base = { user, settings, payments, configured: { payments: !!process.env.PAYSTACK_SECRET_KEY, email: smtpConfigured() && !!process.env.APP_URL, ai: !!process.env.GROQ_API_KEY } };
  const [companies, personal] = await Promise.all([
    user.emailVerified ? Company.find({ managerEmail: user.email }).lean() : [],
    User.findById(user.userId).select('leaderboardOptIn').lean(),
  ]);
  const corporate = await Promise.all(companies.map(async c => {
    const members = await CompanyMember.find({ companyId: c._id }).lean();
    const records = await Progress.find({ userId: { $in: members.flatMap(m => m.userId ? [m.userId] : []) } }).lean();
    const ids = (await ModuleModel.find(requiredModules).select('_id').lean()).map(m => String(m._id));
    return { name: c.name, members: members.map(m => ({ email: m.email, enrolled: !!m.enrolledAt, ...progressSummary(ids, records.filter(r => String(r.userId) === String(m.userId))) })) };
  }));
  if (!user.isAuthorized && !user.isAdmin) return { ...base, corporate, leaderboardOptIn: !!personal?.leaderboardOptIn };
  const [modules, progress, videos, assignments, submissions, threads, sessions, certificate, capstone, optedIn] = await Promise.all([
    ModuleModel.find(activeModules).select('order slug title isToolkit objectives').sort({ order: 1 }).lean(),
    Progress.find({ userId: user.userId }).lean(),
    Video.find({ published: true }).sort({ createdAt: -1 }).lean(),
    Assignment.find({ archived: { $ne: true }, $or: [{ studentId: null }, { studentId: user.userId }] }).sort({ dueAt: 1 }).lean(),
    Submission.find({ studentId: user.userId }).lean(),
    Discussion.find({ hidden: { $ne: true } }).populate('authorId', 'name').sort({ createdAt: -1 }).limit(100).lean(),
    Session.find({ studentId: user.userId }).sort({ startTime: -1 }).limit(100).lean(),
    Certificate.findOne({ userId: user.userId }).lean(),
    CapstoneSubmission.exists({ userId: user.userId }),
    User.find({ leaderboardOptIn: true, isAdmin: false, role: { $ne: 'tutor' }, isAuthorized: true }).select('name').limit(500).lean(),
  ]);
  const moduleIds = new Set(modules.map(m => String(m._id)));
  const requiredIds = modules.filter(m => !m.isToolkit).map(m => String(m._id));
  const stats = progressSummary(requiredIds, progress);
  const leaderboardRecords = await Progress.find({ userId: { $in: optedIn.map(u => u._id) }, moduleId: { $in: requiredIds } }).lean();
  const leaderboard = optedIn.map(u => ({ name: u.name, points: progressSummary(requiredIds, leaderboardRecords.filter(p => String(p.userId) === String(u._id))).points })).sort((a,b) => b.points-a.points).slice(0,20);
  const next = modules.find(m => !m.isToolkit && !progress.some(p => String(p.moduleId) === String(m._id) && p.completed));
  const review = modules.filter(m => progress.some(p => String(p.moduleId) === String(m._id) && (p.quizScore ?? 0) < 100 && !p.completed));
  const visibleThreads = threads.filter(t => moduleIds.has(String(t.moduleId)));
  const replies = await Reply.find({ discussionId: { $in: visibleThreads.map(t => t._id) }, hidden: { $ne: true } }).populate('authorId', 'name').sort({ createdAt: 1 }).limit(1000).lean();
  return { ...base, corporate, modules, progress, stats, next, review, leaderboard, leaderboardOptIn: !!personal?.leaderboardOptIn,
    videos: videos.filter(v => moduleIds.has(String(v.moduleId))),
    assignments: assignments.filter(a => moduleIds.has(String(a.moduleId))), submissions,
    threads: visibleThreads, replies, sessions, certificate, eligible: stats.percent === 100 && !!capstone };
}
export async function staffData(user: TokenPayload) {
  const students = await User.find({ isAdmin: false, role: { $ne: 'tutor' }, ...(user.isAdmin ? {} : { tutorId: user.userId }) }).select('name email isAuthorized emailVerifiedAt tutorId createdAt').sort({ createdAt: -1 }).lean();
  const studentIds = students.map(s => s._id);
  const [modules, progress, assignments, submissions, sessions, settings] = await Promise.all([
    ModuleModel.find({}).sort({ order: 1 }).lean(),
    Progress.find({ userId: { $in: studentIds } }).lean(),
    Assignment.find(user.isAdmin ? {} : { $or: [{ studentId: { $in: studentIds } }, { studentId: null, archived: { $ne: true } }] }).sort({ createdAt: -1 }).lean(),
    Submission.find({ studentId: { $in: studentIds } }).sort({ submittedAt: -1 }).lean(),
    Session.find(user.isAdmin ? {} : { $or: [{ adminId: user.userId }, { studentId: { $in: studentIds } }] }).sort({ startTime: -1 }).limit(250).lean(),
    courseSettings(),
  ]);
  const ids = modules.filter(m => !m.archived && !m.isToolkit).map(m => String(m._id));
  const report = students.map(s => {
    const records = progress.filter(p => String(p.userId) === String(s._id));
    return { ...s, ...progressSummary(ids, records),
      details: modules.filter(m => !m.archived).map(m => {
        const p = records.find(r => String(r.moduleId) === String(m._id));
        return { title: m.title, completed: !!p?.completed, quizPassed: !!p?.quizPassed, score: p?.quizScore ?? 0, approved: !!p?.adminApproved, completedAt: p?.completedAt };
      })
    };
  });
  const common = { user, students: report, modules: user.isAdmin ? modules : modules.map(m => ({ _id: m._id, title: m.title, slug: m.slug, archived: m.archived, quiz: m.quiz })), assignments, submissions, sessions, settings };
  if (!user.isAdmin) return common;
  const [tokens, tutors, videos, companies, members, payments, threads, replies, certificates] = await Promise.all([
    AccessGrant.find({}).select('-hash').sort({ createdAt: -1 }).limit(250).lean(),
    User.find({ isAdmin: false, role: 'tutor' }).select('name email').lean(),
    Video.find({}).sort({ createdAt: -1 }).lean(),
    Company.find({}).lean(),
    CompanyMember.find({}).lean(),
    Payment.find({}).sort({ createdAt: -1 }).limit(250).lean(),
    Discussion.find({}).populate('authorId', 'name').sort({ createdAt: -1 }).limit(100).lean(),
    Reply.find({}).populate('authorId', 'name').sort({ createdAt: -1 }).limit(250).lean(),
    Certificate.find({}).sort({ issuedAt: -1 }).limit(250).lean(),
  ]);
  return { ...common, tokens, tutors, videos, companies, members, payments, threads, replies, certificates };
}
