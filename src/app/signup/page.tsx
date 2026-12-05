'use client'; // Ye browser par chalne wala component hai (kyunki isme form state aur button clicks hain)

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signupAction, type AuthState } from '@/features/auth/actions';

// Initial state jab form pehli baar khulega (abhi koi error nahi hai)
const initialState: AuthState = {};

export default function SignupPage() {
  // useActionState hamare server function (signupAction) ko form se jodta hai:
  // - state: server se aaya error message (agar koi galti hui toh)
  // - formAction: form submit hone par chalne wala trigger
  // - isPending: jab tak server DB mein save kar raha hai, ye true rahega
  const [state, formAction, isPending] = useActionState(signupAction, initialState);

  // User ne kaunsa contact platform chuna hai, uske hisaab se input box ka hint badalne ke liye
  const [contactMethod, setContactMethod] = useState<'WHATSAPP' | 'TELEGRAM' | 'TEAMS'>('WHATSAPP');

  // Chosen platform ke mutabik placeholder text
  const handlePlaceholder = {
    WHATSAPP: 'e.g. 9876543210',
    TELEGRAM: 'e.g. @ashutosh_klu',
    TEAMS: 'e.g. 2500030296@kluniversity.in',
  }[contactMethod];

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">KLX Campus Signup</h1>
          <p className="text-sm text-slate-400 mt-1">
            Sirf KL University students ke liye verified account
          </p>
        </div>

        {/* Agar server se koi validation/DB error aaya toh yahan red box mein dikhega */}
        {state.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
            {state.error}
          </div>
        )}

        {/* Form submit hote hi data seedha signupAction (server) par jayega */}
        <form action={formAction} className="space-y-4">
          {/* 1. Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Full Name
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="NAME"
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 2. College Roll Number */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              University ID / Roll No.
            </label>
            <input
              name="studentId"
              type="text"
              required
              placeholder="ID number/ Registration number"
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 3. KL University Email */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              College Email
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="registrationnumber@kluniversity.in"
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 4. Password */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Password (min 6 characters)
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 5. Flexible Contact Choice (Approval ke baad hi unlock hoga) */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Preferred Contact Platform
            </label>
            <p className="text-xs text-slate-400 mb-2">
              Ye handle hidden rahega—sirf jab tum kisi ki request Approve karoge tabhi unhe dikhega.
            </p>
            <select
              name="contactMethod"
              value={contactMethod}
              onChange={(e) =>
                setContactMethod(e.target.value as 'WHATSAPP' | 'TELEGRAM' | 'TEAMS')
              }
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="WHATSAPP">WhatsApp</option>
              <option value="TELEGRAM">Telegram (@username)</option>
              <option value="TEAMS">MS Teams / College Email</option>
            </select>
          </div>

          {/* 6. Contact Handle */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Contact Handle / Number
            </label>
            <input
              name="contactHandle"
              type="text"
              required
              placeholder={handlePlaceholder}
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-semibold transition cursor-pointer"
          >
            {isPending ? 'Creating Account...' : 'Create Campus Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-5">
          Pehle se account hai?{' '}
          <Link href="/login" className="text-indigo-400 hover:underline">
            Login karo
          </Link>
        </p>
      </div>
    </main>
  );
}