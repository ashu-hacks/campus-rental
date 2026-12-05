import { Suspense } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/features/auth/session';
import { logoutAction } from '@/features/auth/actions';

// Ye inner component cookies() aur Neon DB padhega, isliye ise <Suspense> mein rakhenge
async function UserStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mt-6 flex gap-3">
        <Link
          href="/signup"
          className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold"
        >
          Create Account
        </Link>
        <Link
          href="/login"
          className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-sm font-semibold"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
        Logged In (Verified from Neon DB)
      </p>
      <p className="text-lg font-semibold">{user.name}</p>
      <p className="text-sm text-slate-300">Roll No: {user.studentId}</p>
      <p className="text-sm text-slate-300">Email: {user.email}</p>
      <p className="text-sm text-slate-300">
        Contact ({user.contactMethod}): {user.contactHandle}
      </p>

      <form action={logoutAction} className="pt-3">
        <button
          type="submit"
          className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 text-xs font-medium cursor-pointer"
        >
          Logout
        </button>
      </form>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        {/* Static shell: ye bina cookies ke turant render hoga */}
        <h1 className="text-2xl font-bold">KLX — Campus Marketplace</h1>
        <p className="text-sm text-slate-400 mt-1">
          KL University Peer-to-Peer Rent &amp; Sell
        </p>

        {/* Dynamic part: jab tak cookie + Neon DB check ho raha hai, fallback dikhega */}
        <Suspense
          fallback={
            <p className="mt-6 text-sm text-slate-400">Checking session...</p>
          }
        >
          <UserStatus />
        </Suspense>
      </div>
    </main>
  );
}