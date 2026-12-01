'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';

export default function LoginForm({ initialNext = '', authRequired = false }) {
  const router = useRouter();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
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
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { firstName, lastName, companyName, email, password, role: 'COMPANY' }
          : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
        setIsLoading(false);
        return;
      }

      // Respect requested safe next path if permitted by role
      const role = data.user?.role;
      let target = data.redirectTo || '/company/dashboard';
      if (initialNext) {
        const isCompanyTarget = initialNext === '/company' || initialNext.startsWith('/company/');
        if (!(role === 'CANDIDATE' && isCompanyTarget)) {
          target = initialNext;
        }
      }

      router.push(target);
      router.refresh();
    } catch {
      setError('Unable to reach authentication server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-[0_16px_45px_rgba(15,23,42,0.06)] text-slate-900 transition-all">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
          {mode === 'login' ? 'Welcome Back' : 'Create Company Account'}
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          {mode === 'login'
            ? 'Sign in with your Admin, Company, Reviewer, or Candidate account'
            : 'Provision your organization portal with encrypted credentials'}
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
          }`}
        >
          Register Company
        </button>
      </div>

      {authRequired && !error && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
          <Icon icon="solar:shield-keyhole-bold" className="w-4 h-4 shrink-0 text-[#FF5412]" />
          <span>Authentication required. Sign in with a verified account to access that panel.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] bg-white">
                <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="w-full text-xs font-medium text-slate-900 focus:outline-none bg-transparent"
                />
              </div>
              <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] bg-white">
                <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="w-full text-xs font-medium text-slate-900 focus:outline-none bg-transparent"
                />
              </div>
            </div>

            <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] bg-white">
              <label className="block text-[11px] font-medium text-slate-400 leading-none mb-1">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Enterprise Inc."
                className="w-full text-xs font-medium text-slate-900 focus:outline-none bg-transparent"
              />
            </div>
          </>
        )}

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
              minLength={mode === 'register' ? 8 : 1}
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
            <span>{mode === 'login' ? 'Sign In' : 'Create Enterprise Account'}</span>
          )}
        </button>

        {/* Footer Links */}
        <div className="pt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
          <Link
            href="/auth/forgot-password"
            className="text-[#1646E5] font-semibold hover:underline"
          >
            Reset Password
          </Link>
          <Link
            href="/interview/login"
            className="text-slate-600 hover:text-[#1646E5] font-semibold"
          >
            Candidate Interview Sign In →
          </Link>
        </div>
      </form>
    </div>
  );
}
