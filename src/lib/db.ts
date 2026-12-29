import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, ModuleModel } from '@/models';
import { modulesData } from '@/lib/seedData';
import { updateToolReferences } from '@/lib/curriculum-update';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  seeded: boolean;
}

interface MongoMemoryServerLike {
  getUri(): string;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
  var mongoMemoryServer: MongoMemoryServerLike | undefined;
}

const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null, seeded: false };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function seedDefaultData() {
  try {
    const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    if (adminEmail && adminPassword && adminPassword.length >= 12 && !await User.exists({ isAdmin: true })) {
      await User.updateOne({ email: adminEmail }, { $setOnInsert: {
        name: 'Portal Administrator', email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 12),
        isAdmin: true, isAuthorized: true, emailVerifiedAt: new Date(),
      } }, { upsert: true });
    }
    // Only insert missing modules. Never replace existing content or its MongoDB IDs.
    for (const module of modulesData) {
      const existing = await ModuleModel.findOne({ slug: module.slug });
      if (existing) {
        // Requested one-time curriculum revision: retain all document IDs and existing progress.
        if ((existing.curriculumVersion ?? 0) < 2 && (process.env.VERCEL_ENV !== 'preview' || process.env.ALLOW_PREVIEW_MIGRATION === 'true')) {
          await ModuleModel.updateOne({ _id: existing._id, curriculumVersion: { $ne: 2 } }, { $set: {
            priorQuiz: existing.quiz.map(q => ({ questionText: q.questionText, options: q.options, correctAnswerIndex: q.correctAnswerIndex })),
            quiz: module.quiz, curriculumVersion: 2,
            objectives: existing.objectives.map(updateToolReferences),
            lessons: existing.lessons.map(l => ({ tag: updateToolReferences(l.tag), heading: updateToolReferences(l.heading), body: updateToolReferences(l.body) })),
            title: updateToolReferences(existing.title), exercise: updateToolReferences(existing.exercise), tip: updateToolReferences(existing.tip),
          } });
        }
        continue;
      }
      if (await ModuleModel.exists({ order: module.order })) continue;
      await ModuleModel.updateOne({ slug: module.slug }, { $setOnInsert: module }, { upsert: true });
    }
  } catch (err) {
    console.error('Error applying insert-only seed/curriculum update:', err);
    throw err;
  }
}

export async function connectToDatabase() {
  if (cached.conn) {
    if (!cached.seeded) {
      await seedDefaultData();
      cached.seeded = true;
    }
    return cached.conn;
  }

  if (!cached.promise) {
    if (process.env.NODE_ENV === 'production' && !MONGODB_URI) throw new Error('MONGODB_URI must be configured.');
    const uri = MONGODB_URI || 'mongodb://127.0.0.1:27017/elearning';

    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2000,
    };

    cached.promise = (async () => {
      try {
        const m = await mongoose.connect(uri, opts);
        return m;
      } catch (err) {
        if (MONGODB_URI || process.env.NODE_ENV === 'production' || process.env.ALLOW_MEMORY_DB !== 'true') throw err;
      console.warn('Using explicitly enabled local development MongoMemoryServer.');
        let mongod = global.mongoMemoryServer;
        if (!mongod) {
          const { MongoMemoryServer } = await import('mongodb-memory-server');
          mongod = await MongoMemoryServer.create();
          global.mongoMemoryServer = mongod;
        }
        const memUri = mongod.getUri();
        const m = await mongoose.connect(memUri);
        return m;
      }
    })();
  }

  try {
    cached.conn = await cached.promise;
    if (!cached.seeded) {
      await seedDefaultData();
      cached.seeded = true;
    }
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
