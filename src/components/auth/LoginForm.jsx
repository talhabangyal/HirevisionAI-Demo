'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import { apiFetch } from '@/components/common/apiFetch';
import DesktopPowerExitButton from '@/components/common/DesktopPowerExitButton';

export default function LoginForm({
  initialNext = '',
  initialCode = '',
  initialToken = '',
  authRequired = false,
  isInterviewMode = false,
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('client') === 'desktop') {
        sessionStorage.setItem('hv_desktop_client', '1');
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      skipAuthRedirect: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      setError(res.error || 'Invalid email or password.');
      setIsLoading(false);
      return;
    }

    const data = res.data || {};
    const role = data.user?.role;
    let target = data.redirectTo || (role === 'CANDIDATE' ? '/interview' : '/company/dashboard');

    if (initialCode) {
      target = `/interview/${encodeURIComponent(initialCode)}${
        initialToken ? `?token=${encodeURIComponent(initialToken)}` : ''
      }`;
    } else if (initialNext) {
      const isCompanyTarget = initialNext === '/company' || initialNext.startsWith('/company/');
      if (!(role === 'CANDIDATE' && isCompanyTarget)) {
        target = initialNext;
      }
    }

    router.replace(target);
  };

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-[0_16px_45px_rgba(15,23,42,0.06)] text-slate-900 transition-all">
      {/* Header */}
      <div className="text-center mb-7">
        <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
          {isInterviewMode ? 'Interview Sign In' : 'Welcome Back'}
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          {isInterviewMode
            ? 'Enter your email and password to start your interview'
            : 'Log in to access your authorized HireVision AI workspace'}
        </p>
        {isInterviewMode && initialCode && (
          <p className="mt-2 inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 font-mono text-[11px] font-bold text-[#1646E5]">
            Interview ID: {initialCode}
          </p>
        )}
      </div>

      {authRequired && !error && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
          <Icon icon="solar:shield-keyhole-bold" className="w-4 h-4 shrink-0 text-[#FF5412]" />
          <span>Please sign in with your verified credentials to continue.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Unified Email & Password Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
          <label
            htmlFor="email"
            className="block text-[11px] font-medium text-slate-400 select-none leading-none mb-1"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
        </div>

        {/* Password */}
        <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
          <label
            htmlFor="password"
            className="block text-[11px] font-medium text-slate-400 select-none leading-none mb-1"
          >
            Password
          </label>
          <div className="flex items-center justify-between gap-2">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon
                icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-linear'}
                className="w-4 h-4"
              />
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-4 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          {isLoading ? (
            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <span>{isInterviewMode ? 'Start Interview' : 'Sign In'}</span>
          )}
        </button>

        {/* Company / Portal login shows Forgot Password only (no Register Company, no Candidate Interview link).
            Interview mode shows ONLY Email & Password inputs. */}
        {!isInterviewMode && (
          <div className="pt-4 text-center">
            <p className="text-xs text-slate-500 font-medium">
              Forgot your password?{' '}
              <Link
                href="/auth/forgot-password"
                className="text-[#1646E5] font-semibold hover:underline cursor-pointer"
              >
                Reset Password
              </Link>
            </p>
          </div>
        )}
        {isInterviewMode && (
          <p className="pt-3 text-center text-[11px] font-semibold text-slate-400">
            Secure Interview Environment • Developed by{' '}
            <span className="text-[#1646E5] font-bold">HireVision AI</span>
          </p>
        )}
      </form>
      <DesktopPowerExitButton />
    </div>
  );
}
