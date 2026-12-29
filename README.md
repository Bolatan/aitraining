This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Poppins](https://fonts.google.com/specimen/Poppins).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Learning management expansion

After sign-in, **Learning hub** (/learning) is the student portal, and **Training management** (/manage) is available to administrators and tutors. The Administrator dashboard links to detailed, searchable per-student progress reports (CSV export with module-level scores, approval and completion). Tutors see only their assigned roster and teacher answer keys. The existing dashboard, quizzes, capstone and live sessions remain available.

### Features

- Single-use, random, hashed and expiring access codes with optional email binding; server-side enrolment and quiz guards. Previous authorized students retain access. Old reusable example codes deliberately stop working.
- Paystack hosted checkout (NGN), verified transaction reference, amount and currency, signed webhook and idempotent enrolment. Set the desired course fee in Training management → Course CMS; ₦0 disables online checkout. Payments and enrollment are written to MongoDB.
- Email verification and password reset through one-time expiring links; new students must verify before enrolment. Existing accounts remain usable. Password reset invalidates prior sessions.
- Certificate issuance after completion of all required active modules and capstone submission. A public unguessable verification URL provides a print/save-as-PDF certificate; administrators can revoke it.
- Existing curriculum is now editable in Course CMS. Module IDs and slugs remain unchanged; archives are non-destructive. Eight original sections (including toolkit and capstone) receive exactly ten reviewed questions each, with correct answers available to staff and revealed to students only after submitting all answers. Students may retry after reviewing answers; prior passing scores are preserved.
- Recorded video library accepts authorized HTTPS playback links or links to externally hosted recordings. MongoDB holds the video metadata; video bytes are not uploaded by this feature. Restrict remote video access at the hosting provider if confidentiality is needed.
- Dedicated tutor role and roster assignment; tutor-scoped grading, module approval, scheduling and attendance. Tutor and admin sign in on the same page.
- General assignments with instructions, deadlines, text/secure link submissions, grading and feedback. Existing capstone unchanged.
- Attendance records, in-app upcoming session notices (hub refreshes every minute), and idempotent email reminders for sessions in the next 24 hours. The supplied Vercel daily schedule is compatible with one daily cron; higher-frequency scheduling can be configured externally.
- Individual progress, module-level Excel-compatible CSV, payment records, and corporate progress summaries. No separate XLSX dependency.
- Groq course-grounded AI tutor with a labelled non-AI study-guide fallback; never includes answer keys in the prompt.
- Personalized recommended next module and remedial review based on actual quiz and module progress.
- Course discussion threads, replies, resolved status and admin moderation.
- Corporate companies and verified manager reports, bulk invitation/enrolment of up to 100 emails at a time; pending invites are activated after email ownership is verified.
- Points, badges and opt-in class leaderboard derived from persistent learning progress (no fake scores).

### Configuration (Vercel project environment variables)

Use independent Preview and Production databases. Do not use the production database for functional testing.

| Variable | Purpose |
|---|---|
| MONGODB_URI | Existing persistent MongoDB connection. Required in production; no in-memory fallback for a configured database. |
| JWT_SECRET | Existing strong signing secret; required in production. Rotate an insecure old default and require users to sign in again if necessary. |
| APP_URL | Canonical HTTPS deployed origin, e.g. https://your-training-domain.example |
| PAYSTACK_SECRET_KEY | Paystack test key for staging; live key only for production. Configure webhook URL: /api/payments/webhook. |
| SMTP_HOST | SMTP hostname for Nodemailer (e.g. your mail provider's SMTP server). |
| SMTP_PORT | SMTP port; defaults to 587 (STARTTLS). Use 465 for implicit TLS. |
| SMTP_SECURE | `false` for STARTTLS (587), `true` for implicit TLS (465); defaults according to the port. TLS and certificate validation are mandatory. |
| SMTP_USER | SMTP authentication username. |
| SMTP_PASS | SMTP authentication password or provider-specific app password. `SMTP_PASSWORD` is also accepted. |
| EMAIL_FROM | Provider-authorized sender; e.g. Training <training@example.com>. `SMTP_FROM` is also accepted. |
| GROQ_API_KEY | Optional; enables generative AI tutor. |
| GROQ_MODEL | Optional; defaults to openai/gpt-oss-20b. |
| CRON_SECRET | Long random secret for /api/cron/reminders. Vercel cron sends the bearer secret. |
| SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD | Optional initial admin for a new empty database only. Password must be at least 12 characters. Existing administrator records are not overwritten. |
| ALLOW_MEMORY_DB | Explicit local-only opt-in to an in-memory database when no persistent URI is configured. Never used in production. |
| ALLOW_PREVIEW_MIGRATION | Set true only on a dedicated staging MongoDB if testing the one-time curriculum revision in preview. |

### Email delivery

The application sends verification, password recovery, corporate invitations and mentorship reminders using Nodemailer SMTP. Configure the SMTP variables on Vercel and redeploy. Set `APP_URL` to the canonical HTTPS origin so account links point to the correct environment. Use a mail provider that supports authenticated SMTP over port 587 or 465 from Vercel; confirm provider-specific authentication requirements. No HTTP email API key is needed. Keep credentials in server-side environment variables, never in source or `NEXT_PUBLIC_*` variables. The readiness indicator checks configuration, not server connectivity or inbox delivery. Reminder records maintain the existing database claim/sent safeguards and stable Message-ID for retry tracing; SMTP cannot guarantee deduplication if a delivery is accepted before a transient connection or database failure.

### Data preservation and deployment

Back up the production database before deploying. Existing User, Module, Progress, CapstoneSubmission, Session and Message collections and IDs are retained. The auto-seeder inserts missing curriculum only (does not delete or replace modules). The requested one-time curriculum revision runs in production or explicitly opted-in preview, retains original module IDs and archives each old quiz within its module as a private priorQuiz field. It updates only the known eight original section records once, replacing legacy tool references and the quiz question banks; existing scores/progress are untouched. Existing manually created modules can be edited in Course CMS. Existing users whose email has never been verified can voluntarily verify it; new users must. Use isolated preview/staging to avoid modifying live data.

Run `npm test` (Node 24), `npm run build`, and `npx tsc --noEmit` after Next generates route types. Test Paystack in test mode and Nodemailer via your SMTP provider with an authorized sender; run reminder GET with Authorization: Bearer CRON_SECRET in an isolated environment. Confirm the current production JWT secret, MongoDB URI, and initial admin password are secure before deployment. Rotate any prior demo credentials through password recovery or controlled admin provisioning. Do not run the legacy destructive seed script from older branches.
