import { Suspense } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/features/auth/session';
import { logoutAction } from '@/features/auth/actions';

async function UserStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mt-6 flex gap-3">
        <Link
          href="/signup"
          className="rounded-xl bg-primary hover:bg-primary/90 px-4 py-2.5 text-sm font-semibold text-white transition"
        >
          Create Account
        </Link>
        <Link
          href="/login"
          className="rounded-xl bg-surface-muted hover:bg-outline/60 border border-outline px-4 py-2.5 text-sm font-semibold text-zinc-900 transition"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 p-4 rounded-xl bg-verified/10 border border-verified/30 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-verified">
        Verified Campus Session
      </p>
      <p className="text-lg font-bold text-zinc-900">{user.name}</p>
      <p className="text-sm text-secondary">
        Roll No:{' '}
        <span className="font-mono font-semibold text-zinc-900">
          {user.studentId}
        </span>
      </p>
      <p className="text-sm text-secondary">Email: {user.email}</p>
      <p className="text-sm text-secondary">
        Contact ({user.contactMethod}):{' '}
        <span className="font-medium text-zinc-900">{user.contactHandle}</span>
      </p>

      <form action={logoutAction} className="pt-3">
        <button
          type="submit"
          className="rounded-xl bg-surface-card hover:bg-surface-muted border border-outline px-4 py-2 text-xs font-semibold text-zinc-900 transition cursor-pointer"
        >
          Logout
        </button>
      </form>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface text-zinc-900 p-4">
      <div className="w-full max-w-lg bg-surface-card border border-outline rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-white text-xs font-bold">
            K
          </span>
          <span className="text-sm font-bold tracking-tight">KLX</span>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-secondary">
            Campus
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          KLX — Campus Marketplace
        </h1>
        <p className="text-sm text-secondary mt-1">
          KL University Peer-to-Peer Rent &amp; Sell
        </p>

        <Suspense
          fallback={
            <p className="mt-6 text-sm text-secondary">Checking session...</p>
          }
        >
          <UserStatus />
        </Suspense>
      </div>
    </main>
  );
}