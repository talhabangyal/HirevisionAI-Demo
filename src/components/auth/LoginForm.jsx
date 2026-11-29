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
              href="/company/dashboard"
              className="inline-block w-full py-3 rounded-xl bg-[#1646E5] text-white text-xs font-semibold hover:bg-[#1238BE] transition-colors"
            >
              Go to Company Dashboard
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

          {/* Reset Password Footer Link */}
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

        </form>
      )}

    </div>
  );
}
