'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import AuthIllustration from './AuthIllustration';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#F3F6FB] flex flex-col justify-between relative overflow-x-hidden font-sans">
      
      {/* Top Header with Brand Logo matching landing page */}
      <header className="w-full px-6 sm:px-10 lg:px-14 py-6 z-20">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 group cursor-pointer"
        >
          {/* Logo mark */}
          <div className="w-7 h-7 rounded-lg bg-[#1646E5] flex items-center justify-center text-white shadow-xs">
            <Icon icon="solar:eye-bold" className="w-4 h-4" />
          </div>
          <span className="text-xl font-black tracking-tight text-[#1646E5] uppercase font-sans">
            HIREVISION
          </span>
          <span className="w-2 h-2 rounded-full bg-[#FF5412] -ml-1 mt-1.5 animate-pulse" />
        </Link>
      </header>

      {/* Main Split Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-4 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center z-10">
        
        {/* Left Column: Floating Auth Card Container */}
        <div className="lg:col-span-6 flex justify-center lg:justify-start">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>

        {/* Right Column: Testimonial & Minimalist Line-Art Architectural Vector */}
        <div className="lg:col-span-6 flex flex-col justify-between h-full min-h-[520px] pt-4 lg:pt-0">
          
          {/* Testimonial Block matching reference image */}
          <div className="max-w-lg space-y-4">
            
            {/* Top Double Quote Icon in Brand Blue */}
            <div className="text-[#1646E5]">
              <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.57-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z" />
              </svg>
            </div>

            {/* Testimonial Paragraph */}
            <p className="text-slate-800 text-sm sm:text-[15px] font-medium leading-relaxed">
              Choosing this platform was a great decision for our business. It has simplified candidate interviews, streamlined our engineering evaluations, and improved team collaboration. The intuitive dashboard and powerful features make our daily hiring operations much more efficient.
            </p>

            {/* Author Profile Information */}
            <div className="pt-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
                  alt="Rakib Kowshar"
                  className="w-11 h-11 rounded-full object-cover grayscale contrast-125 border-2 border-white shadow-xs"
                  width={44}
                  height={44}
                />
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    Rakib Kowshar
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Founder & CEO, Delisas.com
                  </p>
                </div>
              </div>

              {/* Bottom Quote Mark in Brand Blue */}
              <div className="text-[#1646E5] opacity-90">
                <svg className="w-6 h-6 fill-current transform rotate-180" viewBox="0 0 24 24">
                  <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.57-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z" />
                </svg>
              </div>
            </div>

          </div>

          {/* Bottom Architectural Illustration matching reference */}
          <div className="mt-8 lg:mt-4 w-full flex justify-end">
            <AuthIllustration />
          </div>

        </div>

      </main>

      {/* Subtle Bottom Credit */}
      <footer className="w-full px-6 sm:px-10 lg:px-14 py-4 text-center sm:text-left z-20">
        <p className="text-[11px] text-slate-400">
          © {new Date().getFullYear()} HireVision AI Inc. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
