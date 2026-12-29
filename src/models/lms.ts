import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const oid = Schema.Types.ObjectId;
const accessSchema = new Schema({
  hash: { type: String, required: true, unique: true, select: false },
  label: { type: String, required: true },
  email: String,
  expiresAt: { type: Date, required: true, index: true },
  createdBy: { type: oid, ref: 'User', required: true },
  redeemedBy: { type: oid, ref: 'User' },
  redeemedAt: Date,
  revokedAt: Date,
}, { timestamps: true });
export const AccessGrant = (mongoose.models.AccessGrant as Model<InferSchemaType<typeof accessSchema>>) || mongoose.model('AccessGrant', accessSchema);

const rateSchema = new Schema({
  _id: String, count: { type: Number, default: 0 }, expiresAt: { type: Date, required: true },
}, { versionKey: false });
rateSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateBucket = (mongoose.models.RateBucket as Model<InferSchemaType<typeof rateSchema>>) || mongoose.model('RateBucket', rateSchema);

const paymentSchema = new Schema({
  reference: { type: String, required: true, unique: true },
  userId: { type: oid, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true }, // integer kobo, locked at initialization
  currency: { type: String, default: 'NGN' },
  status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paidAt: Date,
}, { timestamps: true });
export const Payment = (mongoose.models.Payment as Model<InferSchemaType<typeof paymentSchema>>) || mongoose.model('Payment', paymentSchema);

const videoSchema = new Schema({
  moduleId: { type: oid, ref: 'Module', required: true, index: true },
  title: { type: String, required: true }, url: { type: String, required: true },
  description: String, durationMinutes: Number,
  published: { type: Boolean, default: false },
}, { timestamps: true });
export const Video = (mongoose.models.Video as Model<InferSchemaType<typeof videoSchema>>) || mongoose.model('Video', videoSchema);

const assignmentSchema = new Schema({
  moduleId: { type: oid, ref: 'Module', required: true, index: true },
  title: { type: String, required: true }, instructions: { type: String, required: true },
  dueAt: Date, maxScore: { type: Number, default: 100 },
  studentId: { type: oid, ref: 'User' }, // absent = entire class
  createdBy: { type: oid, ref: 'User', required: true },
  archived: { type: Boolean, default: false },
}, { timestamps: true });
export const Assignment = (mongoose.models.Assignment as Model<InferSchemaType<typeof assignmentSchema>>) || mongoose.model('Assignment', assignmentSchema);

const submissionSchema = new Schema({
  assignmentId: { type: oid, ref: 'Assignment', required: true },
  studentId: { type: oid, ref: 'User', required: true, index: true },
  text: String, url: String, submittedAt: { type: Date, default: Date.now },
  score: Number, feedback: String, gradedBy: { type: oid, ref: 'User' }, gradedAt: Date,
}, { timestamps: true });
submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });
export const Submission = (mongoose.models.Submission as Model<InferSchemaType<typeof submissionSchema>>) || mongoose.model('Submission', submissionSchema);

const discussionSchema = new Schema({
  moduleId: { type: oid, ref: 'Module', required: true, index: true },
  authorId: { type: oid, ref: 'User', required: true },
  title: { type: String, required: true }, body: { type: String, required: true },
  locked: { type: Boolean, default: false }, hidden: { type: Boolean, default: false },
  resolved: { type: Boolean, default: false },
}, { timestamps: true });
export const Discussion = (mongoose.models.Discussion as Model<InferSchemaType<typeof discussionSchema>>) || mongoose.model('Discussion', discussionSchema);
const replySchema = new Schema({
  discussionId: { type: oid, ref: 'Discussion', required: true, index: true },
  authorId: { type: oid, ref: 'User', required: true },
  body: { type: String, required: true }, hidden: { type: Boolean, default: false },
}, { timestamps: true });
export const Reply = (mongoose.models.Reply as Model<InferSchemaType<typeof replySchema>>) || mongoose.model('Reply', replySchema);

const certificateSchema = new Schema({
  code: { type: String, required: true, unique: true },
  userId: { type: oid, ref: 'User', required: true, unique: true },
  learnerName: { type: String, required: true }, courseTitle: { type: String, required: true },
  issuedAt: { type: Date, default: Date.now }, revokedAt: Date,
  completedModuleIds: [{ type: oid, ref: 'Module' }],
});
export const Certificate = (mongoose.models.Certificate as Model<InferSchemaType<typeof certificateSchema>>) || mongoose.model('Certificate', certificateSchema);

const companySchema = new Schema({
  name: { type: String, required: true }, managerEmail: String,
  createdBy: { type: oid, ref: 'User', required: true },
}, { timestamps: true });
export const Company = (mongoose.models.Company as Model<InferSchemaType<typeof companySchema>>) || mongoose.model('Company', companySchema);
const memberSchema = new Schema({
  companyId: { type: oid, ref: 'Company', required: true, index: true },
  email: { type: String, required: true },
  userId: { type: oid, ref: 'User' }, enrolledAt: Date,
}, { timestamps: true });
memberSchema.index({ companyId: 1, email: 1 }, { unique: true });
export const CompanyMember = (mongoose.models.CompanyMember as Model<InferSchemaType<typeof memberSchema>>) || mongoose.model('CompanyMember', memberSchema);

const reminderSchema = new Schema({
  key: { type: String, required: true, unique: true },
  sessionId: { type: oid, ref: 'Session', required: true },
  userId: { type: oid, ref: 'User', required: true },
  sentAt: Date, claimedUntil: Date,
}, { timestamps: true });
export const SessionReminder = (mongoose.models.SessionReminder as Model<InferSchemaType<typeof reminderSchema>>) || mongoose.model('SessionReminder', reminderSchema);

const settingsSchema = new Schema({
  _id: String,
  title: { type: String, required: true }, description: String,
  priceKobo: { type: Number, default: 0 },
});
export const CourseSettings = (mongoose.models.CourseSettings as Model<InferSchemaType<typeof settingsSchema>>) || mongoose.model('CourseSettings', settingsSchema);
