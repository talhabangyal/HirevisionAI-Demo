'use client';

import SpeechBubble3D from './SpeechBubble3D';

export default function HeroSection({ onOpenDemo, onExplore }) {
  return (
    <section className="relative w-full pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headlines & Call to Actions */}
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            
            {/* Big Headline with highlighted orange word */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-bold text-slate-900 tracking-tight leading-[1.12]">
              AI Video & Voice Interviews made simple and more{' '}
              <span className="relative inline-block text-[#FF5412] whitespace-nowrap">
                profitable
                {/* Custom decorative orange underline curve matching reference */}
                <svg
                  className="absolute -bottom-1 left-0 w-full h-2 text-[#FF5412] overflow-visible"
                  viewBox="0 0 160 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M 2 8 C 45 3, 115 3, 158 9"
                    stroke="#FF5412"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              for Enterprises, Talent Teams
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-sm sm:text-base text-slate-500 max-w-xl leading-relaxed">
              For over 8 years we've been a leading light in autonomous AI talent evaluation. 
              We're three steps ahead because we're nimble.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onOpenDemo('hero-call')}
                className="bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs sm:text-sm font-semibold px-7 py-3 rounded-md shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Book a call
              </button>

              <button
                onClick={onExplore}
                className="bg-white hover:bg-slate-50 text-slate-700 hover:text-[#1646E5] border border-slate-300 text-xs sm:text-sm font-semibold px-7 py-3 rounded-md transition-all active:scale-95 cursor-pointer"
              >
                Learn more
              </button>
            </div>
          </div>

          {/* Right Column: 3D Ribbed Isometric Speech Bubble Visual */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end z-10">
            <SpeechBubble3D />
          </div>

        </div>
      </div>
    </section>
  );
}
