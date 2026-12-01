'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send reset instructions.');
      } else {
        setSubmitted(true);
      }
    } catch {
      setError('Unable to connect to authentication server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-[0_16px_45px_rgba(15,23,42,0.06)] text-slate-900 transition-all">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
          Reset Password
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Enter your email to receive recovery instructions
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {submitted ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#1646E5]">
            <Icon icon="solar:letter-opened-bold" className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Check your inbox</h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
            If an account exists for <strong className="text-slate-900">{email}</strong>, password reset instructions have been queued for delivery.
          </p>
          <div className="pt-4 space-y-2">
            <Link
              href="/auth/login"
              className="inline-block w-full py-3 rounded-xl bg-[#1646E5] text-white text-xs font-semibold hover:bg-[#1238BE] transition-colors"
            >
              Back to Log In
            </Link>
            <button
              onClick={() => setSubmitted(false)}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors cursor-pointer"
            >
              Try another email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
            <label
              htmlFor="reset-email"
              className="block text-[11px] font-medium text-slate-400 select-none leading-none mb-1"
            >
              Work Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>

          <div className="pt-4 text-center">
            <p className="text-xs text-slate-500 font-medium">
              Remember your password?{' '}
              <Link href="/auth/login" className="text-[#1646E5] font-semibold hover:underline">
                Log In
              </Link>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
