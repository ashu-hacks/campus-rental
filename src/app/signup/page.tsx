'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signupAction, type AuthState } from '@/features/auth/actions';

const initialState: AuthState = {};

const CONTACT_OPTIONS = [
  { id: 'WHATSAPP', label: 'WhatsApp', placeholder: 'e.g. 9876543210' },
  { id: 'TELEGRAM', label: 'Telegram', placeholder: 'e.g. @ashutosh_klu' },
  { id: 'TEAMS', label: 'MS Teams', placeholder: 'e.g. 2500030296@kluniversity.in' },
] as const;

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupAction, initialState);
  const [contactMethod, setContactMethod] = useState<'WHATSAPP' | 'TELEGRAM' | 'TEAMS'>('WHATSAPP');

  const activeContact = CONTACT_OPTIONS.find((opt) => opt.id === contactMethod)!;

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface text-zinc-900 p-4">
      <div className="w-full max-w-md bg-surface-card border border-outline rounded-2xl p-6 shadow-sm">
        {/* KLX Campus Header */}
        <div className="mb-6">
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
            Create Campus Account
          </h1>
          <p className="text-sm text-secondary mt-1">
            Verified KL University students only
          </p>
        </div>

        {/* Server Validation Error */}
        {state.error && (
          <div className="mb-4 p-3 rounded-xl bg-primary-tint border border-error/30 text-error text-sm font-medium">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          {/* 1. Full Name */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              Full Name
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="Ashutosh Malviya"
              className="w-full rounded-xl bg-surface-muted border border-outline px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:bg-surface-card transition"
            />
          </div>

          {/* 2. University ID / Roll No. */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              University ID / Roll No.
            </label>
            <input
              name="studentId"
              type="text"
              required
              placeholder="2500030296"
              className="w-full rounded-xl bg-surface-muted border border-outline px-3.5 py-2.5 text-sm font-mono text-zinc-900 placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:bg-surface-card transition"
            />
          </div>

          {/* 3. College Email */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              College Email
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="2500030296@kluniversity.in"
              className="w-full rounded-xl bg-surface-muted border border-outline px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:bg-surface-card transition"
            />
          </div>

          {/* 4. Password */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              Password (min 6 characters)
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              className="w-full rounded-xl bg-surface-muted border border-outline px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:bg-surface-card transition"
            />
          </div>

          {/* 5. Contact Platform Chips (Matching Stitch UI) */}
          <div className="pt-3 border-t border-outline">
            <label className="block text-xs font-semibold text-zinc-800 mb-1">
              Contact Platform
            </label>
            <p className="text-xs text-secondary mb-2.5">
              Hidden until you approve a student&apos;s request.
            </p>
            <input type="hidden" name="contactMethod" value={contactMethod} />
            <div className="grid grid-cols-3 gap-2">
              {CONTACT_OPTIONS.map((option) => {
                const isSelected = contactMethod === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setContactMethod(option.id)}
                    className={`rounded-xl py-2 px-2 text-xs font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-surface-muted text-secondary border-outline hover:text-zinc-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Contact Handle */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              {activeContact.label} Handle / Number
            </label>
            <input
              name="contactHandle"
              type="text"
              required
              placeholder={activeContact.placeholder}
              className="w-full rounded-xl bg-surface-muted border border-outline px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:bg-surface-card transition"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 py-3 text-sm font-semibold text-white transition cursor-pointer mt-2"
          >
            {isPending ? 'Creating Account...' : 'Create Campus Account'}
          </button>
        </form>

        <p className="text-center text-xs text-secondary mt-5">
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}