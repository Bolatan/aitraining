import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/db';
import { User } from '@/models';
import { signToken } from '@/lib/auth';
import { validEmail } from '@/lib/lms-core';
import { HttpError, rateLimit } from '@/lib/lms-security';
import { issueAccountEmail } from '@/lib/account-mail';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (typeof name !== 'string' || !name.trim() || name.length > 120 || !validEmail(email) || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    if (password.length < 10) {
      return NextResponse.json({ error: 'Password must be at least 10 characters' }, { status: 400 });
    }

    await connectToDatabase();
    await rateLimit('signup:' + email.toLowerCase().trim(), 12);
    await rateLimit('signup-ip:' + (req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'), 100);

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      isAdmin: false,
      isAuthorized: false,
      verificationRequired: true,
    });

    try { await issueAccountEmail(String(user._id), user.email, 'verify'); } catch { console.warn('Verification email not delivered; user may resend.'); }

    const tokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
      isAuthorized: user.isAuthorized,
      sessionVersion: user.sessionVersion ?? 0,
    };

    const token = signToken(tokenPayload);

    const response = NextResponse.json({
      message: 'Registration successful',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        isAuthorized: user.isAuthorized,
      },
    });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    if (error instanceof HttpError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
