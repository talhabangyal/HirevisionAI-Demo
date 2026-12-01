'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import DesktopAppBanner from './DesktopAppBanner';

export default function CandidateLoginForm({
  initialCode = '',
  initialToken = '',
  initialNext = '',
  authRequired = false,
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
        setIsLoading(false);
        return;
      }

      // Build destination interview URL after backend JWT cookie is issued
      let target = '/interview';
      if (initialCode) {
        target = `/interview/${encodeURIComponent(initialCode)}${
          initialToken ? `?token=${encodeURIComponent(initialToken)}` : ''
        }`;
      } else if (initialNext && initialNext.startsWith('/interview') && initialNext !== '/interview/login') {
        target = initialNext;
      }

      router.push(target);
      router.refresh();
    } catch {
      setError('Unable to reach authentication server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col">
      {/* Header */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-8 lg:px-12 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo/hirevision-logo.svg"
            alt="HireVision AI"
            width={150}
            height={34}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1646E5] text-xs font-bold border border-blue-200">
          <Icon icon="solar:shield-keyhole-bold" className="w-4 h-4 text-[#FF5412]" />
          <span>Candidate Interview Authentication</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto px-6 sm:px-8 lg:px-12 py-10 flex flex-col items-center justify-center gap-8">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-[0_16px_45px_rgba(15,23,42,0.06)]">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#1646E5] text-white flex items-center justify-center mx-auto mb-3 shadow-md">
              <Icon icon="solar:videocamera-record-bold" className="w-6 h-6 text-[#FF5412]" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Candidate Interview Sign In
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter the email and password provided in your interview invitation email.
            </p>
            {initialCode && (
              <p className="mt-2 inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 font-mono text-[11px] font-bold text-[#1646E5]">
                Interview ID: {initialCode}
              </p>
            )}
          </div>

          {authRequired && !error && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
              <Icon icon="solar:lock-keyhole-bold" className="w-4 h-4 shrink-0 text-[#FF5412]" />
              <span>Please sign in with your candidate credentials to access your interview.</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Email & Password Only Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
              <label
                htmlFor="candidate-email"
                className="block text-[11px] font-medium text-slate-400 leading-none mb-1"
              >
                Email
              </label>
              <input
                id="candidate-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@email.com"
                className="w-full text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
            </div>

            <div className="border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
              <label
                htmlFor="candidate-password"
                className="block text-[11px] font-medium text-slate-400 leading-none mb-1"
              >
                Password
              </label>
              <div className="flex items-center justify-between gap-2">
                <input
                  id="candidate-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon
                    icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-linear'}
                    className="w-4 h-4"
                  />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Icon icon="solar:play-bold" className="w-4 h-4 text-[#FF5412]" />
                  <span>Authenticate &amp; Enter Interview</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Cross-platform Desktop App Downloads */}
        <div className="w-full">
          <DesktopAppBanner interviewCode={initialCode} accessToken={initialToken} />
        </div>
      </main>
    </div>
  );
}
