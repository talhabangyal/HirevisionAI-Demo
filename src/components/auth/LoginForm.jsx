'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';

export default function LoginForm() {
  const [email, setEmail] = useState('rakib.uiux@gmail.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 800);
  };

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-[0_16px_45px_rgba(15,23,42,0.06)] text-slate-900 transition-all">
      
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
          Welcome Back
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Log in to explore your account
        </p>
      </div>

      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#1646E5]">
            <Icon icon="solar:check-circle-bold" className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Welcome, {email.split('@')[0]}!
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            You are authenticated into HireVision AI. Redirecting to workspace...
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block w-full py-3 rounded-xl bg-[#1646E5] text-white text-xs font-semibold hover:bg-[#1238BE] transition-colors"
            >
              Return to Homepage
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Input Field matching reference styling */}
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

          {/* Password Input Field with Eye Toggle */}
          <div className="relative border border-slate-200 rounded-xl px-4 pt-2.5 pb-2 focus-within:border-[#1646E5] focus-within:ring-2 focus-within:ring-[#1646E5]/15 transition-all bg-white">
            <div className="flex items-center justify-between">
              <label 
                htmlFor="password"
                className="block text-[11px] font-medium text-slate-400 select-none leading-none mb-1"
              >
                Password
              </label>
              <Link 
                href="/auth/forgot-password" 
                className="text-[11px] font-semibold text-[#1646E5] hover:underline"
              >
                Forgot?
              </Link>
            </div>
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
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <Icon 
                  icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-linear'} 
                  className="w-4 h-4" 
                />
              </button>
            </div>
          </div>

          {/* Primary Action Button (Brand Royal Blue) */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>Continue</span>
            )}
          </button>

          {/* Divider "or" matching reference */}
          <div className="relative flex items-center justify-center py-2">
            <div className="w-full border-t border-slate-200" />
            <span className="absolute bg-white px-3 text-[11px] text-slate-400 font-medium">
              or
            </span>
          </div>

          {/* Social Sign-in Buttons */}
          <div className="space-y-2.5">
            {/* Google Sign In */}
            <button
              type="button"
              onClick={() => handleSubmit({ preventDefault: () => {} })}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer shadow-2xs"
            >
              {/* Google colored G icon */}
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Apple Sign In */}
            <button
              type="button"
              onClick={() => handleSubmit({ preventDefault: () => {} })}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-[13px] font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer shadow-2xs"
            >
              {/* Apple icon */}
              <svg className="w-4 h-4 fill-current text-slate-900" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.98.6-2.61 1.34-.55.63-.99 1.66-.86 2.68 1.01.08 2.02-.52 2.55-1.17z" />
              </svg>
              <span>Continue with Apple</span>
            </button>
          </div>

          {/* Sign Up Footer */}
          <div className="pt-4 text-center">
            <p className="text-xs text-slate-500 font-medium">
              Don't have an account?{' '}
              <Link
                href="/auth/forgot-password"
                className="text-[#1646E5] font-semibold hover:underline cursor-pointer"
              >
                Sign Up
              </Link>
            </p>
          </div>

        </form>
      )}

    </div>
  );
}
