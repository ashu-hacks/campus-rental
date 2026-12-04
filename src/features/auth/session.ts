import { cookies } from 'next/headers'; // Next.js ka built-in tool browser cookies padhne/likhne ke liye
import { SignJWT, jwtVerify } from 'jose'; // Token ko encrypt (sign) aur verify karne ki library
import { db } from '@/db'; // Hamara Neon database connection
import { users } from '@/db/schema'; // Users table ka blueprint
import { eq } from 'drizzle-orm'; // SQL "WHERE column = value" condition likhne ke liye

// .env se secret key nikal kar bytes mein convert kar rahe hain (jose library ko Uint8Array chahiye hota hai)
const secretKey = process.env.JWT_SECRET;
if (!secretKey) {
  throw new Error('JWT_SECRET is missing in .env file');
}
const encodedKey = new TextEncoder().encode(secretKey);

// Cookie ka naam aur kitne din tak login rahega (7 days)
const COOKIE_NAME = 'klx_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

// 1. User ID ko ek secure JWT token mein pack karna
export async function encryptSession(userId: string) {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' }) // Standard encryption algorithm
    .setIssuedAt()                        // Token kab bana
    .setExpirationTime('7d')              // 7 din baad token expire ho jayega
    .sign(encodedKey);                    // Secret key se lock laga diya
}

// 2. Cookie ke token ko khol kar andar se userId nikalna
export async function decryptSession(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ['HS256'],
    });
    return payload.userId as string; // Agar token asli hai toh userId wapas milegi
  } catch {
    return null; // Agar token fake hai ya expire ho gaya hai toh null return hoga
  }
}

// 3. Login/Signup ke baad browser mein secure cookie save karna
export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const token = await encryptSession(userId);

  // Next.js 16 mein cookies() async hota hai, isliye await zaroori hai
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // Client-side JavaScript is cookie ko chura nahi sakti (XSS protection)
    secure: process.env.NODE_ENV === 'production', // Live site par sirf HTTPS par chalegi
    sameSite: 'lax', // CSRF attacks se bachata hai
    expires: expiresAt,
    path: '/', // Poori website ke har page par valid rahegi
  });
}

// 4. Logout ke waqt browser se cookie delete karna
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// 5. Kisi bhi page par check karna ki abhi kaun student logged-in hai
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const userId = await decryptSession(token);

  if (!userId) return null; // User logged-in nahi hai

  // Database se user ka poora profile nikalna (passwordHash chhod kar, security ke liye)
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      studentId: users.studentId,
      contactMethod: users.contactMethod,
      contactHandle: users.contactHandle,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user || null;
}