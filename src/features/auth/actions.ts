'use server'; // Ye batata hai ki is file ke saare functions sirf server par chalenge, browser mein nahi

import bcrypt from 'bcryptjs'; // Password ko hash (encrypt) aur compare karne ke liye
import { redirect } from 'next/navigation'; // Login/Signup ke baad user ko doosre page par bhejne ke liye
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { createSession, deleteSession } from './session';

// Form error messages ka standard type
export type AuthState = {
  error?: string;
};

// ==========================================
// 1. SIGNUP ACTION (Naya Campus Account)
// ==========================================
export async function signupAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  // Form se saari values nikal kar trim (extra spaces hatana) kar rahe hain
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const studentId = String(formData.get('studentId') || '').trim().toUpperCase();
  const password = String(formData.get('password') || '');
  const contactMethod = String(formData.get('contactMethod') || '') as
    | 'WHATSAPP'
    | 'TELEGRAM'
    | 'TEAMS';
  const contactHandle = String(formData.get('contactHandle') || '').trim();

  // Basic validations
  if (!name || !email || !studentId || !password || !contactMethod || !contactHandle) {
    return { error: 'All fields are required.' };
  }

  // Campus email check (sirf KL University students allow karne ke liye)
  if (!email.endsWith('@kluniversity.in')) {
    return { error: 'Only valid @kluniversity.in email addresses are allowed.'};
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters long.' };
  }

  try {
    // Check karo ki is email ya Roll Number se pehle se account toh nahi bana hai
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(or(eq(users.email, email), eq(users.studentId, studentId)))
      .limit(1);

    if (existingUser.length > 0) {
      return { error: 'An account with this Email or Student ID already exists.' };
    }

    // Password ko scramble (hash) kar rahe hain (10 salt rounds = strong + fast)
    const passwordHash = await bcrypt.hash(password, 10);

    // Neon database mein naya student save karna
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        studentId,
        passwordHash,
        contactMethod,
        contactHandle,
      })
      .returning({ id: users.id });

    // Account bante hi session cookie set kar do
    await createSession(newUser.id);
  } catch (err) {
    console.error('Signup error:', err);
    return { error: 'Something went wrong while creating your account. Please try again.' };
  }

  // IMPORTANT: Next.js mein redirect() hamesha try/catch ke BAHAR call hota hai
  redirect('/');
}

// ==========================================
// 2. LOGIN ACTION (Existing Account)
// ==========================================
export async function loginAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: 'Email aur password dono dalo.' };
  }

  try {
    // Email se user ko DB mein dhundhna
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return { error: 'Galat email ya password.' };
    }

    // Entered password ko DB ke hashed password se match karna
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return { error: 'Galat email ya password.' };
    }

    // Password sahi hai -> session cookie bana do
    await createSession(user.id);
  } catch (err) {
    console.error('Login error:', err);
    return { error: 'Login fail ho gaya. Dobara try karo.' };
  }

  redirect('/');
}

// ==========================================
// 3. LOGOUT ACTION
// ==========================================
export async function logoutAction() {
  await deleteSession();
  redirect('/login');
}